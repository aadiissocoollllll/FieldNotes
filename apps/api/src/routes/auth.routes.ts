import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { Router, type RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { ArticleStatus, MediaPurpose } from "../generated/prisma/client";
import { z } from "zod";
import { database } from "../config/database";
import { env } from "../config/env";
import { getAccountLifecycleQueue } from "../config/queue";
import { authRateLimit, consumeAuthRateLimit } from "../config/auth-rate-limit";
import { authenticate, clearOAuthState, clearSession, issueSession, revokeCurrentSession, setOAuthStateCookie } from "../middleware/authenticate";
import { asyncHandler, HttpError } from "../middleware/errors";
import { sendPasswordResetEmail, sendPasswordChangedEmail, sendVerificationEmail, sendEmailChangeEmail } from "../services/auth-email";
import { createAuthToken, hashAuthToken } from "../services/auth-tokens";
import { resolveGoogleAccount } from "../services/google-identity";
import { verifiedPrimaryGitHubEmail, type GitHubEmail } from "../services/github-identity";
import { deletePrivateFile, readPrivateFile, storePrivateFile } from "../services/storage";
import { isPasswordSignupAllowed, isPublicSignupAllowed } from "../services/signup-policy";
import { slugify } from "../services/slug";
import { decrypt, encrypt } from "../config/encryption";
import jwt from "jsonwebtoken";

export type AuthRouteDependencies = {
  database: typeof database;
  rateLimit: typeof authRateLimit;
  consumeRateLimit: typeof consumeAuthRateLimit;
  authenticate: typeof authenticate;
  sendVerificationEmail: typeof sendVerificationEmail;
  sendPasswordResetEmail: typeof sendPasswordResetEmail;
  sendEmailChangeEmail: typeof sendEmailChangeEmail;
};

export function createAuthRoutes(overrides: Partial<AuthRouteDependencies> = {}) {
  const {
    database: db,
    rateLimit,
    consumeRateLimit,
    authenticate: authenticateMiddleware,
    sendVerificationEmail: sendVerification,
    sendPasswordResetEmail: sendPasswordReset,
    sendEmailChangeEmail: sendEmailChange
  } = {
    database,
    rateLimit: authRateLimit,
    consumeRateLimit: consumeAuthRateLimit,
    authenticate,
    sendVerificationEmail,
    sendPasswordResetEmail,
    sendEmailChangeEmail,
    ...overrides
  };

  const routes = Router();
  const authenticateAccountDeletion: RequestHandler = (request, response, next) => {
    if (request.get("x-thanatos-job-secret") === env.JWT_SECRET) {
      const userId = z.string().uuid().safeParse(request.body?.userId);
      if (!userId.success) {
        next(new HttpError(400, "A valid account ID is required for this job"));
        return;
      }
      request.userId = userId.data;
      next();
      return;
    }
    return authenticateMiddleware(request, response, next);
  };
  const normalizeEmail = (value: string) => value.trim().toLowerCase();
  const registration = z.object({
    email: z.string().trim().email().max(254).transform(normalizeEmail),
    name: z.string().trim().min(2).max(100),
    username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/).optional(),
    password: z.string().min(12).max(128),
    acceptedTerms: z.literal(true)
  });
  const login = z.object({ email: z.string().trim().email().max(254).transform(normalizeEmail), password: z.string().min(1).max(128) });
  const emailInput = z.object({ email: z.string().trim().email().max(254).transform(normalizeEmail) });
  const resetInput = z.object({ token: z.string().min(32).max(128), password: z.string().min(12).max(128) });
  const addPasswordInput = z.object({
    password: z.string().min(12, "Password must be at least 12 characters").max(128, "Password must be no more than 128 characters"),
    confirmation: z.string().min(12).max(128)
  }).refine((value) => value.password === value.confirmation, {
    message: "Passwords do not match",
    path: ["confirmation"]
  });
  const changePasswordInput = z.object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(12).max(128)
  }).refine((value) => value.currentPassword !== value.newPassword, "Choose a different password");
  const genericVerificationMessage = "Request received. If this address is eligible and email delivery succeeds, follow the verification instructions sent to it. If no email arrives, contact support.";
  const genericResetMessage = "Request received. If this address is eligible and email delivery succeeds, follow the password-reset instructions sent to it. If no email arrives, contact support.";
  type OAuthProvider = "google" | "github" | "ieee";

  function safeErrorCode(error: unknown): string {
    if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
      return error.code;
    }
    return error instanceof Error ? error.name : "UnknownError";
  }

  function createOAuthState(provider: OAuthProvider, mode: "login" | "link" = "login"): string {
    return jwt.sign(
      { nonce: randomBytes(24).toString("hex"), provider, mode },
      env.JWT_SECRET,
      { expiresIn: "10m" }
    );
  }

  function verifyOAuthState(state: unknown, provider: OAuthProvider): { linking: boolean } {
    if (typeof state !== "string" || !state) {
      throw new HttpError(400, "OAuth state validation failed");
    }
    try {
      const payload = jwt.verify(state, env.JWT_SECRET, { algorithms: ["HS256"] }) as { nonce?: string; provider?: string; mode?: string };
      if (payload.provider !== provider || !payload.nonce || (payload.mode !== "login" && payload.mode !== "link")) {
        throw new HttpError(400, "OAuth state validation failed");
      }
      return { linking: payload.mode === "link" };
    } catch {
      throw new HttpError(400, "OAuth state validation failed");
    }
  }

  function authenticateOAuthLink(provider: OAuthProvider) {
    return (request: Parameters<typeof authenticateMiddleware>[0], response: Parameters<typeof authenticateMiddleware>[1], next: Parameters<typeof authenticateMiddleware>[2]): void => {
      let state: { linking: boolean };
      try {
        state = verifyOAuthState(request.query.state, provider);
        if (request.cookies?.[`fieldnotes_oauth_state_${provider}`] !== request.query.state) {
          throw new HttpError(400, "OAuth state validation failed");
        }
      } catch (error) {
        clearOAuthState(response, provider);
        next(error);
        return;
      }
      clearOAuthState(response, provider);
      if (state.linking) authenticateMiddleware(request, response, next);
      else next();
    };
  }

  async function createVerificationToken(userId: string): Promise<string> {
    const token = createAuthToken();
    await db.$transaction(async (transaction) => {
      await transaction.verificationToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() }
      });
      await transaction.verificationToken.create({
        data: { userId, tokenHash: token.tokenHash, expiresAt: token.expiresAt }
      });
    });
    return token.token;
  }

  async function createPasswordResetToken(userId: string): Promise<string> {
    const token = createAuthToken();
    await db.$transaction(async (transaction) => {
      await transaction.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() }
      });
      await transaction.passwordResetToken.create({
        data: { userId, tokenHash: token.tokenHash, expiresAt: token.expiresAt }
      });
    });
    return token.token;
  }

  routes.post(
    "/register",
    rateLimit("register", 5, 60 * 60, ["ip", "email"]),
    asyncHandler(async (request, response) => {
      if (!isPasswordSignupAllowed(env.NODE_ENV, env.ALLOW_PUBLIC_SIGNUP, env.ALLOW_PASSWORD_SIGNUP)) {
        throw new HttpError(403, "Password registration is disabled");
      }
      const input = registration.parse(request.body);
      const existing = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
      if (existing) {
        response.status(202).json({ message: genericVerificationMessage });
        return;
      }

      const baseUsername = slugify(input.username ?? input.email.split("@")[0]).replace(/-/g, "_").slice(0, 25) || "journalist";
      let username = baseUsername.length >= 3 ? baseUsername : `user_${baseUsername}`;
      for (let suffix = 1; await db.user.findUnique({ where: { username }, select: { id: true } }); suffix += 1) {
        username = `${baseUsername.slice(0, 25 - String(suffix).length)}${suffix}`;
      }

      const verification = createAuthToken();
      const passwordHash = await bcrypt.hash(input.password, 12);
      let user: { id: string; email: string; name: string };
      try {
        user = await db.$transaction(async (transaction) => {
          const created = await transaction.user.create({
            data: {
              email: input.email,
              name: input.name,
              username,
              passwordHash,
              emailVerified: false
            },
            select: { id: true, email: true, name: true }
          });
          await transaction.verificationToken.create({
            data: { userId: created.id, tokenHash: verification.tokenHash, expiresAt: verification.expiresAt }
          });
          return created;
        });
      } catch (error) {
        const duplicate = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
        if (duplicate) {
          response.status(202).json({ message: genericVerificationMessage });
          return;
        }
        throw error;
      }
      try {
        await sendVerification(user.email, user.name, verification.token);
      } catch (error) {
        request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Verification email could not be sent");
        throw new HttpError(503, "Your account was created, but the verification email could not be sent. Try resending it or contact support.");
      }
      response.status(202).json({ message: genericVerificationMessage });
    })
  );

  routes.post(
    "/login",
    rateLimit("login", 10, 15 * 60, ["ip", "email"]),
    asyncHandler(async (request, response) => {
      const input = login.parse(request.body);
      const user = await db.user.findUnique({ where: { email: input.email } });
      if (!user?.passwordHash || !(await bcrypt.compare(input.password, user.passwordHash))) {
        throw new HttpError(401, "Email or password is incorrect");
      }
      if (!user.emailVerified) throw new HttpError(403, "Please verify your email address before signing in.");
      await issueSession(user.id, response, user.sessionVersion, db);
      response.json({ user: { id: user.id, email: user.email, name: user.name, username: user.username, avatarUrl: user.avatarUrl } });
    })
  );

  routes.get("/verify-email", asyncHandler(async (request, response) => {
    if (typeof request.query.token !== "string" || request.query.token.length < 32 || request.query.token.length > 128) {
      throw new HttpError(400, "Verification link is invalid or expired.");
    }
    const now = new Date();
    const token = await db.verificationToken.findUnique({
      where: { tokenHash: hashAuthToken(request.query.token) },
      select: { id: true, userId: true, expiresAt: true, usedAt: true, targetEmail: true, user: { select: { email: true } } }
    });
    if (!token || token.usedAt || token.expiresAt <= now) throw new HttpError(400, "Verification link is invalid or expired.");
    await consumeRateLimit("verify-email", "email", token.user.email, 10, 15 * 60);
    if (token.targetEmail) {
      const existing = await db.user.findUnique({ where: { email: token.targetEmail }, select: { id: true } });
      if (existing) throw new HttpError(409, "That email address is no longer available");
      await db.$transaction(async (transaction) => {
        const consumed = await transaction.verificationToken.updateMany({
          where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
          data: { usedAt: now }
        });
        if (consumed.count !== 1) throw new HttpError(400, "Verification link is invalid or expired.");
        await transaction.user.update({
          where: { id: token.userId },
          data: { email: token.targetEmail!, emailVerified: true, sessionVersion: { increment: 1 } }
        });
        await transaction.userSession.updateMany({ where: { userId: token.userId, revokedAt: null }, data: { revokedAt: now } });
      });
      response.json({ message: "Email address changed. Sign in again with the new address." });
      return;
    }
    await db.$transaction(async (transaction) => {
      const consumed = await transaction.verificationToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now }
      });
      if (consumed.count !== 1) throw new HttpError(400, "Verification link is invalid or expired.");
      await transaction.user.update({ where: { id: token.userId }, data: { emailVerified: true } });
      await transaction.verificationToken.updateMany({
        where: { userId: token.userId, usedAt: null },
        data: { usedAt: now }
      });
    });
    response.json({ message: "Email verified. You can now sign in." });
  }));

  routes.post(
    "/resend-verification",
    rateLimit("resend-verification", 5, 60 * 60, ["ip", "email"]),
    asyncHandler(async (request, response) => {
      const { email } = emailInput.parse(request.body);
      const user = await db.user.findUnique({
        where: { email },
        select: { id: true, email: true, name: true, emailVerified: true }
      });
      if (user && !user.emailVerified) {
        const token = await createVerificationToken(user.id);
        try {
          await sendVerification(user.email, user.name, token);
        } catch (error) {
          request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Verification email could not be sent");
        }
      }
      response.json({ message: genericVerificationMessage });
    })
  );

  routes.post(
    "/request-password-reset",
    rateLimit("request-password-reset", 10, 60 * 60, ["ip", "email"]),
    asyncHandler(async (request, response) => {
      const { email } = emailInput.parse(request.body);
      const user = await db.user.findUnique({
        where: { email },
        select: { id: true, email: true, name: true, passwordHash: true }
      });
      if (user?.passwordHash) {
        const token = await createPasswordResetToken(user.id);
        try {
          await sendPasswordReset(user.email, user.name, token);
        } catch (error) {
          request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Password reset email could not be sent");
        }
      }
      response.json({ message: genericResetMessage });
    })
  );

  routes.post(
    "/resend-password-reset",
    rateLimit("resend-password-reset", 10, 60 * 60, ["ip", "email"]),
    asyncHandler(async (request, response) => {
      const { email } = emailInput.parse(request.body);
      const user = await db.user.findUnique({
        where: { email },
        select: { id: true, email: true, name: true, passwordHash: true }
      });
      if (user?.passwordHash) {
        const token = await createPasswordResetToken(user.id);
        try {
          await sendPasswordReset(user.email, user.name, token);
        } catch (error) {
          request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Password reset resend email could not be sent");
        }
      }
      response.json({ message: genericResetMessage });
    })
  );

  routes.post(
    "/reset-password",
    rateLimit("reset-password", 10, 15 * 60, ["ip"]),
    asyncHandler(async (request, response) => {
      const input = resetInput.parse(request.body);
      const now = new Date();
      const token = await db.passwordResetToken.findUnique({
        where: { tokenHash: hashAuthToken(input.token) },
        include: { user: { select: { email: true, name: true } } }
      });
      if (!token || token.usedAt || token.expiresAt <= now) throw new HttpError(400, "Password reset link is invalid or expired.");
      await consumeRateLimit("reset-password", "email", token.user.email, 5, 15 * 60);
      const passwordHash = await bcrypt.hash(input.password, 12);
      await db.$transaction(async (transaction) => {
        const consumed = await transaction.passwordResetToken.updateMany({
          where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
          data: { usedAt: now }
        });
        if (consumed.count !== 1) throw new HttpError(400, "Password reset link is invalid or expired.");
        await transaction.user.update({
          where: { id: token.userId },
          data: { passwordHash, sessionVersion: { increment: 1 } }
        });
        await transaction.userSession.updateMany({
          where: { userId: token.userId, revokedAt: null },
          data: { revokedAt: now }
        });
        await transaction.passwordResetToken.updateMany({
          where: { userId: token.userId, usedAt: null },
          data: { usedAt: now }
        });
        await transaction.verificationToken.updateMany({
          where: { userId: token.userId, usedAt: null },
          data: { usedAt: now }
        });
      });
      try {
        await sendPasswordChangedEmail(token.user.email, token.user.name);
      } catch (error) {
        request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Password-change confirmation email could not be sent");
      }
      response.json({ message: "Password updated. Please sign in with your new password." });
    })
  );

  routes.post(
    "/change-password",
    rateLimit("change-password", 10, 15 * 60, ["ip"]),
    authenticateMiddleware,
    asyncHandler(async (request, response) => {
      const input = changePasswordInput.parse(request.body);
      const user = await db.user.findUnique({
        where: { id: request.userId },
        select: { email: true, name: true, passwordHash: true }
      });
      if (!user?.passwordHash || !(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
        throw new HttpError(401, "Current password is incorrect");
      }
      const passwordHash = await bcrypt.hash(input.newPassword, 12);
      await db.$transaction([
        db.user.update({
          where: { id: request.userId },
          data: { passwordHash, sessionVersion: { increment: 1 } }
        }),
        db.userSession.updateMany({
          where: { userId: request.userId, revokedAt: null },
          data: { revokedAt: new Date() }
        }),
        db.passwordResetToken.updateMany({
          where: { userId: request.userId, usedAt: null },
          data: { usedAt: new Date() }
        })
      ]);
      clearSession(response);
      try {
        await sendPasswordChangedEmail(user.email, user.name);
      } catch (error) {
        request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Password-change confirmation email could not be sent");
      }
      response.json({ message: "Password changed. Sign in again to continue." });
    })
  );

  routes.post(
    "/add-password",
    rateLimit("add-password", 5, 15 * 60, ["ip"]),
    authenticateMiddleware,
    asyncHandler(async (request, response) => {
      const input = addPasswordInput.parse(request.body);
      const now = new Date();
      const recentSession = request.sessionId
        ? await db.userSession.findFirst({
          where: {
            id: request.sessionId,
            userId: request.userId,
            revokedAt: null,
            expiresAt: { gt: now },
            createdAt: { gt: new Date(now.getTime() - 10 * 60 * 1000) }
          },
          select: { id: true }
        })
        : null;
      if (!recentSession) throw new HttpError(401, "Sign in again before adding a password.");

      const passwordHash = await bcrypt.hash(input.password, 12);
      const updated = await db.user.updateMany({
        where: { id: request.userId, passwordHash: null },
        data: { passwordHash }
      });
      if (updated.count !== 1) throw new HttpError(409, "A password is already set for this account. Use Change password instead.");
      response.json({ message: "Password added. You can now sign in with your email and password." });
    })
  );

  routes.post("/logout", asyncHandler(async (request, response) => {
    await revokeCurrentSession(request, response, db);
    response.status(204).end();
  }));

  routes.get("/me", authenticateMiddleware, asyncHandler(async (request, response) => {
    const user = await db.user.findUnique({
      where: { id: request.userId },
      select: {
        id: true, email: true, name: true, username: true, avatarUrl: true, coverUrl: true, bio: true,
        passwordHash: true, googleSubject: true, githubSubject: true, ieeeSubject: true, profileVisibility: true, showEmail: true,
        location: true, website: true, socialLinks: true, emailNotifications: true,
        inAppNotifications: true, securityNotifications: true, searchIndexing: true,
        publicAuthorAttribution: true, createdAt: true
      }
    });
    if (!user) throw new HttpError(401, "Account no longer exists");
    response.json({
      user: {
        id: user.id, email: user.email, name: user.name, username: user.username,
        avatarUrl: user.avatarUrl, coverUrl: user.coverUrl, bio: user.bio,
        profileVisibility: user.profileVisibility, showEmail: user.showEmail, location: user.location,
        website: user.website, socialLinks: user.socialLinks, emailNotifications: user.emailNotifications,
        inAppNotifications: user.inAppNotifications, securityNotifications: user.securityNotifications,
        searchIndexing: user.searchIndexing, publicAuthorAttribution: user.publicAuthorAttribution,
        createdAt: user.createdAt,
        linkedAccounts: { google: Boolean(user.googleSubject), github: Boolean(user.githubSubject), ieee: Boolean(user.ieeeSubject), password: Boolean(user.passwordHash) }
      }
    });
  }));

  routes.patch("/me", authenticateMiddleware, asyncHandler(async (request, response) => {
    const uploadedMediaPath = /^\/api\/v1\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/content$/i;
    const remoteImageUrl = (message: string) => z.string().url().max(2048).refine((value) => {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    }, message);
    const input = z.object({
      name: z.string().trim().min(2).max(100).optional(),
      bio: z.string().trim().max(500).optional(),
      avatarUrl: z.union([
        z.literal(""),
        z.string().regex(uploadedMediaPath, "Avatar must be uploaded to this account"),
        remoteImageUrl("Avatar URLs must use HTTPS and contain no credentials")
      ]).optional(),
      coverUrl: z.union([
        z.literal(""),
        z.string().regex(uploadedMediaPath, "Cover must be uploaded to this account"),
        remoteImageUrl("Cover URLs must use HTTPS and contain no credentials")
      ]).optional(),
      profileVisibility: z.enum(["PUBLIC", "PRIVATE", "UNLISTED"]).optional(),
      showEmail: z.boolean().optional(),
      location: z.string().trim().max(120).optional(),
      website: z.union([z.literal(""), z.string().url().max(2048)]).optional(),
      socialLinks: z.record(z.string(), z.string().url().max(2048)).optional(),
      emailNotifications: z.boolean().optional(),
      inAppNotifications: z.boolean().optional(),
      securityNotifications: z.boolean().optional(),
      searchIndexing: z.boolean().optional(),
      publicAuthorAttribution: z.boolean().optional()
    }).parse(request.body);
    for (const [value, purpose, label] of [
      [input.avatarUrl, MediaPurpose.PROFILE_AVATAR, "Avatar"],
      [input.coverUrl, MediaPurpose.PROFILE_COVER, "Cover"]
    ] as const) {
      if (typeof value !== "string") continue;
      const match = uploadedMediaPath.exec(value);
      if (!match) continue;
      const media = await db.mediaAsset.findFirst({
        where: { id: match[1], ownerId: request.userId, purpose, scanState: "CLEARED" },
        select: { id: true }
      });
      if (!media) throw new HttpError(400, `${label} image is not available to this account.`);
    }
    const user = await db.user.update({
      where: { id: request.userId },
      data: {
        name: input.name,
        bio: input.bio,
        avatarUrl: input.avatarUrl === undefined ? undefined : input.avatarUrl || null,
        coverUrl: input.coverUrl === undefined ? undefined : input.coverUrl || null,
        profileVisibility: input.profileVisibility,
        showEmail: input.showEmail,
        location: input.location,
        website: input.website,
        socialLinks: input.socialLinks,
        emailNotifications: input.emailNotifications,
        inAppNotifications: input.inAppNotifications,
        securityNotifications: input.securityNotifications,
        searchIndexing: input.searchIndexing,
        publicAuthorAttribution: input.publicAuthorAttribution
      },
      select: {
        id: true, email: true, name: true, username: true, avatarUrl: true, bio: true,
        passwordHash: true, googleSubject: true, githubSubject: true, ieeeSubject: true
      }
    });
    response.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        linkedAccounts: {
          google: Boolean(user.googleSubject),
          github: Boolean(user.githubSubject),
          ieee: Boolean(user.ieeeSubject),
          password: Boolean(user.passwordHash)
        }
      }
    });
  }));

  routes.get("/sessions", authenticateMiddleware, asyncHandler(async (request, response) => {
    const sessions = await db.userSession.findMany({
      where: { userId: request.userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastUsedAt: "desc" },
      select: { id: true, createdAt: true, lastUsedAt: true, expiresAt: true }
    });
    response.json({
      sessions: sessions.map((session) => ({
        ...session,
        current: session.id === request.sessionId
      }))
    });
  }));

  routes.delete("/sessions/:id", authenticateMiddleware, asyncHandler(async (request, response) => {
    const result = await db.userSession.updateMany({
      where: { id: request.params.id, userId: request.userId, revokedAt: null, expiresAt: { gt: new Date() } },
      data: { revokedAt: new Date() }
    });
    if (result.count !== 1) throw new HttpError(404, "Session not found");
    if (request.params.id === request.sessionId) clearSession(response);
    response.status(204).end();
  }));

  routes.post("/logout-all", authenticateMiddleware, asyncHandler(async (request, response) => {
    const now = new Date();
    await db.$transaction([
      db.user.update({ where: { id: request.userId }, data: { sessionVersion: { increment: 1 } } }),
      db.userSession.updateMany({ where: { userId: request.userId, revokedAt: null }, data: { revokedAt: now } })
    ]);
    clearSession(response);
    clearOAuthState(response);
    response.status(204).end();
  }));

  routes.delete("/linked-accounts/:provider", authenticateMiddleware, asyncHandler(async (request, response) => {
    const provider = request.params.provider;
    if (!["google", "github", "ieee"].includes(provider)) throw new HttpError(400, "Unsupported identity provider");
    const user = await db.user.findUnique({ where: { id: request.userId }, select: { passwordHash: true, googleSubject: true, githubSubject: true, ieeeSubject: true } });
    if (!user) throw new HttpError(404, "Account not found");
    const field = provider === "google" ? "googleSubject" : provider === "github" ? "githubSubject" : "ieeeSubject";
    const connectedCount = [user.googleSubject, user.githubSubject, user.ieeeSubject].filter(Boolean).length;
    if (connectedCount <= 1 && !user.passwordHash) throw new HttpError(409, "Keep at least one sign-in method");
    await db.user.update({ where: { id: request.userId }, data: { [field]: null } });
    response.status(204).end();
  }));

  routes.post("/email-change", authenticateMiddleware, asyncHandler(async (request, response) => {
    const input = z.object({ email: z.string().trim().email().max(254).transform(normalizeEmail), password: z.string().min(1).max(128) }).parse(request.body);
    const user = await db.user.findUnique({ where: { id: request.userId }, select: { passwordHash: true, email: true } });
    if (!user?.passwordHash || !(await bcrypt.compare(input.password, user.passwordHash))) throw new HttpError(401, "Reauthentication failed");
    if (input.email === user.email) throw new HttpError(409, "Choose a different email address");
    const existing = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
    if (existing) throw new HttpError(409, "That email address is already associated with an account");
    const token = createAuthToken();
    await db.verificationToken.create({
      data: { userId: request.userId!, tokenHash: token.tokenHash, expiresAt: token.expiresAt, targetEmail: input.email }
    });
    try {
      await sendEmailChange(input.email, "THANATOS user", token.token);
    } catch (error) {
      request.log.error({ errorCode: safeErrorCode(error), detail: error instanceof Error ? error.message : String(error), hasResendKey: Boolean(process.env.RESEND_API_KEY), smtpFrom: process.env.SMTP_FROM }, "Email-change verification could not be sent");
    }
    response.status(202).json({ message: "Verification sent to the requested email address." });
  }));

  routes.get("/email-change/verify", asyncHandler(async (request, response) => {
    const tokenValue = typeof request.query.token === "string" ? request.query.token : "";
    if (tokenValue.length < 32) throw new HttpError(400, "Invalid verification link");
    const token = await db.verificationToken.findUnique({
      where: { tokenHash: hashAuthToken(tokenValue) },
      select: { id: true, userId: true, targetEmail: true, expiresAt: true, usedAt: true }
    });
    if (!token?.targetEmail || token.usedAt || token.expiresAt <= new Date()) throw new HttpError(400, "Invalid or expired verification link");
    const existing = await db.user.findUnique({ where: { email: token.targetEmail }, select: { id: true } });
    if (existing) throw new HttpError(409, "That email address is no longer available");
    await db.$transaction(async (transaction) => {
      await transaction.verificationToken.update({ where: { id: token.id }, data: { usedAt: new Date() } });
      await transaction.user.update({ where: { id: token.userId }, data: { email: token.targetEmail!, emailVerified: true, sessionVersion: { increment: 1 } } });
      await transaction.userSession.updateMany({ where: { userId: token.userId, revokedAt: null }, data: { revokedAt: new Date() } });
    });
    response.json({ message: "Email address changed. Sign in again with the new address." });
  }));

  routes.get("/account/export", authenticateMiddleware, asyncHandler(async (request, response) => {
    const expired = await db.dataExport.findMany({
      where: { userId: request.userId, status: "READY", expiresAt: { lte: new Date() } },
      select: { id: true, storageKey: true }
    });
    for (const item of expired) {
      if (item.storageKey && /^[0-9a-f-]{36}$/i.test(item.storageKey)) {
        try {
          await deletePrivateFile(item.storageKey);
          await db.dataExport.update({ where: { id: item.id }, data: { status: "EXPIRED", storageKey: "" } });
        } catch (error) {
          request.log.error({ error, exportId: item.id }, "Expired export file could not be removed");
        }
      } else {
        await db.dataExport.update({ where: { id: item.id }, data: { status: "EXPIRED" } });
      }
    }
    const exports = await db.dataExport.findMany({
      where: { userId: request.userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, format: true, status: true, checksum: true, fileCount: true, expiresAt: true, completedAt: true, createdAt: true, storageKey: true }
    });
    response.json({
      exports: exports.map(({ storageKey, ...item }) => ({
        ...item,
        downloadAvailable: item.status === "READY" && Boolean(storageKey && /^[0-9a-f-]{36}$/i.test(storageKey)) && Boolean(item.expiresAt && item.expiresAt.getTime() > Date.now())
      }))
    });
  }));

  routes.post("/account/export", authenticateMiddleware, asyncHandler(async (request, response) => {
    const input = z.object({ format: z.enum(["json", "markdown", "csv", "html", "zip"]).default("json") }).parse(request.body);
    const user = await db.user.findUnique({
      where: { id: request.userId },
      select: {
        id: true, email: true, name: true, username: true, bio: true, avatarUrl: true,
        location: true, website: true, socialLinks: true, profileVisibility: true,
        emailNotifications: true, inAppNotifications: true, securityNotifications: true,
        searchIndexing: true, publicAuthorAttribution: true, showEmail: true, createdAt: true
      }
    });
    if (!user) throw new HttpError(404, "Account not found");
    const [articles, investigations, notes, sources, submissions, comments, bookmarks, follows, projects, bibliography] = await Promise.all([
      db.article.findMany({
        where: { authorId: request.userId },
        include: {
          topics: { include: { topic: true } },
          references: true,
          referenceLinks: { include: { reference: true } },
          versions: true
        }
      }),
      db.investigation.findMany({
        where: { ownerId: request.userId },
        include: {
          members: true,
          sourceLinks: true,
          notes: { where: { authorId: request.userId } },
          timeline: { where: { authorId: request.userId } }
        }
      }),
      db.researchNote.findMany({ where: { authorId: request.userId } }),
      db.source.findMany({ where: { createdById: request.userId } }),
      db.submission.findMany({ where: { submittedById: request.userId }, include: { article: { select: { id: true, title: true, contentType: true } }, publication: { select: { id: true, name: true, slug: true } } } }),
      db.reviewComment.findMany({ where: { authorId: request.userId }, include: { submission: { select: { id: true, articleId: true } } } }),
      db.articleBookmark.findMany({ where: { userId: request.userId }, include: { article: { select: { id: true, title: true, slug: true, contentType: true } } } }),
      Promise.all([
        db.authorFollow.findMany({ where: { followerId: request.userId }, include: { author: { select: { id: true, username: true, name: true } } } }),
        db.publicationFollow.findMany({ where: { userId: request.userId }, include: { publication: { select: { id: true, name: true, slug: true } } } }),
        db.topicFollow.findMany({ where: { userId: request.userId }, include: { topic: true } })
      ]),
      db.researchProject.findMany({ where: { ownerId: request.userId } }),
      db.reference.findMany({ where: { ownerId: request.userId } })
    ]);
    const ownedSourceIds = sources.map(({ id }) => id);
    const sourceFiles = await db.sourceFile.findMany({
        where: {
          OR: [
            { sourceId: { in: ownedSourceIds } },
            {
              uploaderId: request.userId,
              source: {
                investigations: {
                  some: { investigation: { members: { some: { userId: request.userId } } } }
                }
              }
            }
          ]
        },
        select: {
          id: true, sourceId: true, storageKey: true, originalNameCipher: true, mimeType: true,
          sizeBytes: true, scanState: true, extractionStatus: true, extractionError: true, extractedTextCipher: true
        }
      })
    const exportedArticles = articles.map(({ bodyCipher, versions, referenceLinks, ...article }) => ({
      ...article,
      body: decrypt(bodyCipher),
      versions: versions.map(({ bodyCipher: versionCipher, ...version }) => ({ ...version, body: decrypt(versionCipher) })),
      bibliography: referenceLinks.map(({ reference, ...link }) => ({ ...link, reference }))
    }));
    const exportedInvestigations = investigations.map(({ titleCipher, descriptionCipher, members, notes: investigationNotes, timeline, ...investigation }) => ({
      ...investigation,
      title: decrypt(titleCipher),
      description: decrypt(descriptionCipher),
      members: members.filter(({ userId }) => userId === request.userId).map(({ role, createdAt }) => ({ role, createdAt })),
      notes: investigationNotes.map(({ titleCipher: noteTitle, contentCipher, ...note }) => ({
        ...note, title: decrypt(noteTitle), content: decrypt(contentCipher)
      })),
      timeline: timeline.map(({ titleCipher: entryTitle, descriptionCipher: entryDescription, ...entry }) => ({
        ...entry, title: decrypt(entryTitle), description: decrypt(entryDescription)
      }))
    }));
    const exportedNotes = notes.map(({ titleCipher, contentCipher, ...note }) => ({
      ...note, title: decrypt(titleCipher), content: decrypt(contentCipher)
    }));
    const exportedSources = sources.map(({ titleCipher, originalUrlCipher, publisherCipher, authorNameCipher, descriptionCipher, ...source }) => ({
      ...source,
      title: decrypt(titleCipher),
      originalUrl: decrypt(originalUrlCipher),
      publisher: decrypt(publisherCipher),
      authorName: decrypt(authorNameCipher),
      description: decrypt(descriptionCipher)
    }));
    const exportedFiles = sourceFiles.map(({ originalNameCipher, extractedTextCipher, storageKey: _storageKey, ...file }) => ({
      ...file,
      originalName: decrypt(originalNameCipher),
      extractedText: extractedTextCipher ? decrypt(extractedTextCipher) : ""
    }));
    const archive = {
      manifest: { thanatosExportVersion: "1.0", generatedAt: new Date().toISOString(), format: input.format, accountId: user.id },
      account: { profile: user, preferences: { emailNotifications: user.emailNotifications, inAppNotifications: user.inAppNotifications, securityNotifications: user.securityNotifications, searchIndexing: user.searchIndexing, publicAuthorAttribution: user.publicAuthorAttribution } },
      editorial: exportedArticles,
      research: { projects, references: bibliography, investigations: exportedInvestigations, notes: exportedNotes, sources: exportedSources, sourceFiles: exportedFiles },
      collaborations: { submissions, comments, bookmarks },
      follows: { authors: follows[0], publications: follows[1], topics: follows[2] }
    };
    const markdownDocuments = [
      ...exportedArticles.map((article) => `### ${article.title}\n\n${article.excerpt}\n\n${article.body}`),
      ...exportedNotes.map((note) => `### ${note.title}\n\n${note.content}`)
    ];
    const payload = input.format === "json"
      ? JSON.stringify(archive, null, 2)
      : input.format === "markdown"
        ? `# THANATOS data export\n\nGenerated ${archive.manifest.generatedAt}\n\n## Profile\n\n- ${user.name} (@${user.username})\n- ${user.email}\n\n## Editorial and research\n\n${markdownDocuments.join("\n\n")}\n`
        : input.format === "csv"
          ? [
            ["recordType", "id", "title", "status", "content", "updatedAt"],
            ...exportedArticles.map((article) => ["article", article.id, article.title, article.status, article.body, article.updatedAt.toISOString()]),
            ...exportedNotes.map((note) => ["research_note", note.id, note.title, note.visibility, note.content, note.updatedAt.toISOString()])
          ].map((row) => row.map((value) => `"${String(value ?? "").replaceAll("\"", "\"\"")}"`).join(",")).join("\n")
          : `<!doctype html><html><head><meta charset="utf-8"><title>THANATOS data export</title></head><body><h1>THANATOS data export</h1><pre>${JSON.stringify(archive, null, 2).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</pre></body></html>`;
    let exportPayload: Buffer | string = payload;
    let fileCount = 1;
    if (input.format === "zip") {
      const yazl = require("yazl") as { ZipFile: new () => { addBuffer(buffer: Buffer, name: string): void; end(): void; outputStream: NodeJS.ReadableStream } };
      const zip = new yazl.ZipFile();
      const chunks: Buffer[] = [];
      zip.outputStream.on("data", (chunk: Buffer) => chunks.push(chunk));
      const completed = new Promise<void>((resolve, reject) => {
        zip.outputStream.on("end", resolve);
        zip.outputStream.on("error", reject);
      });
      zip.addBuffer(Buffer.from(JSON.stringify(archive.manifest, null, 2)), "thanatos-export/manifest.json");
      zip.addBuffer(Buffer.from(JSON.stringify(archive.account, null, 2)), "thanatos-export/account/profile.json");
      zip.addBuffer(Buffer.from(JSON.stringify(exportedArticles, null, 2)), "thanatos-export/editorial/content.json");
      zip.addBuffer(Buffer.from(JSON.stringify(archive.research, null, 2)), "thanatos-export/research/content.json");
      zip.addBuffer(Buffer.from(JSON.stringify({ submissions, comments, bookmarks }, null, 2)), "thanatos-export/collaboration/activity.json");
      zip.addBuffer(Buffer.from(JSON.stringify(archive.follows, null, 2)), "thanatos-export/reading/follows.json");
      zip.addBuffer(Buffer.from("THANATOS archive. This export contains data owned by the requesting account and cleared source files from sources they created."), "thanatos-export/README.txt");
      let attachmentCount = 0;
      for (const file of sourceFiles) {
        if (file.scanState !== "CLEARED") continue;
        const encoded = decrypt((await readPrivateFile(file.storageKey)).toString("utf8"));
        const name = decrypt(file.originalNameCipher).replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-120) || file.id;
        zip.addBuffer(Buffer.from(encoded, "base64"), `thanatos-export/research/files/${file.sourceId}/${file.id}-${name}`);
        attachmentCount += 1;
      }
      zip.end();
      await completed;
      exportPayload = Buffer.concat(chunks);
      fileCount = 7 + attachmentCount;
    }
    const checksum = createHash("sha256").update(exportPayload).digest("hex");
    const exportBuffer = Buffer.isBuffer(exportPayload) ? exportPayload : Buffer.from(exportPayload, "utf8");
    const storageKey = await storePrivateFile(Buffer.from(encrypt(exportBuffer.toString("base64")), "utf8"));
    let record;
    try {
      record = await db.dataExport.create({
        data: {
          userId: request.userId!,
          format: input.format,
          status: "READY",
          storageKey,
          checksum,
          fileCount,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          completedAt: new Date()
        }
      });
    } catch (error) {
      try {
        await deletePrivateFile(storageKey);
      } catch (cleanupError) {
        request.log.error({ cleanupError, userId: request.userId }, "Failed to remove an orphaned account export");
      }
      throw error;
    }
    response.setHeader("Content-Type", input.format === "json" ? "application/json" : input.format === "html" ? "text/html" : input.format === "csv" ? "text/csv" : input.format === "zip" ? "application/zip" : "text/markdown");
    response.setHeader("Content-Disposition", `attachment; filename="thanatos-export-${record.id}.${input.format === "markdown" ? "md" : input.format}"`);
    response.setHeader("X-Export-Id", record.id);
    response.setHeader("X-Export-Checksum-Sha256", checksum);
    response.send(exportPayload);
  }));

  routes.get("/account/export/:id", authenticateMiddleware, asyncHandler(async (request, response) => {
    const record = await db.dataExport.findFirst({
      where: { id: request.params.id, userId: request.userId, status: "READY" },
      select: { id: true, format: true, storageKey: true, checksum: true, expiresAt: true }
    });
    if (!record) throw new HttpError(404, "Export not found");
    if (!record.expiresAt || record.expiresAt.getTime() <= Date.now()) {
      await db.dataExport.update({ where: { id: record.id }, data: { status: "EXPIRED" } });
      if (record.storageKey) {
        try {
          await deletePrivateFile(record.storageKey);
        } catch (error) {
          request.log.error({ error, exportId: record.id }, "Expired export file could not be removed");
        }
      }
      throw new HttpError(410, "This export has expired. Generate a new one.");
    }
    if (!/^[0-9a-f-]{36}$/i.test(record.storageKey)) throw new HttpError(410, "This export is no longer available. Generate a new one.");
    const encoded = decrypt((await readPrivateFile(record.storageKey)).toString("utf8"));
    const content = Buffer.from(encoded, "base64");
    response.setHeader("Content-Type", record.format === "json" ? "application/json" : record.format === "html" ? "text/html" : record.format === "csv" ? "text/csv" : record.format === "zip" ? "application/zip" : "text/markdown");
    response.setHeader("Content-Disposition", `attachment; filename="thanatos-export-${record.id}.${record.format === "markdown" ? "md" : record.format}"`);
    response.setHeader("X-Export-Checksum-Sha256", record.checksum);
    response.setHeader("Cache-Control", "private, no-store");
    response.send(content);
  }));

  routes.post("/account/deletion-request", authenticateMiddleware, asyncHandler(async (request, response) => {
    const input = z.object({ password: z.string().min(1).max(128), confirmation: z.literal("DELETE MY ACCOUNT"), reason: z.string().max(1000).default("") }).parse(request.body);
    const user = await db.user.findUnique({ where: { id: request.userId }, select: { passwordHash: true } });
    if (!user?.passwordHash || !(await bcrypt.compare(input.password, user.passwordHash))) throw new HttpError(401, "Reauthentication failed");
    const ownedPublications = await db.publication.findMany({ where: { createdById: request.userId }, select: { id: true, name: true } });
    if (ownedPublications.length) throw new HttpError(409, "Transfer ownership of all publications before requesting deletion.");
    const existing = await db.accountDeletionRequest.findFirst({
      where: { userId: request.userId, state: { in: ["DELETION_REQUESTED", "GRACE_PERIOD", "DELETION_PROCESSING"] } },
      select: { id: true }
    });
    if (existing) throw new HttpError(409, "An account deletion request is already active.");
    const graceEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const requestRecord = await db.$transaction(async (transaction) => {
      const updated = await transaction.user.updateMany({
        where: { id: request.userId, deletionState: "ACTIVE", deletedAt: null },
        data: { deletionRequestedAt: new Date(), deletionState: "GRACE_PERIOD" }
      });
      if (updated.count !== 1) throw new HttpError(409, "An account deletion request is already active.");
      return transaction.accountDeletionRequest.create({
        data: { userId: request.userId!, state: "GRACE_PERIOD", reason: input.reason, graceEndsAt }
      });
    });
    try {
      await getAccountLifecycleQueue().add("delete-account", {
        userId: request.userId,
        deletionRequestId: requestRecord.id
      }, {
        jobId: requestRecord.id,
        delay: Math.max(0, graceEndsAt.getTime() - Date.now())
      });
    } catch (error) {
      request.log.error({ error, deletionRequestId: requestRecord.id }, "Failed to schedule account deletion");
      await db.$transaction([
        db.accountDeletionRequest.delete({ where: { id: requestRecord.id } }),
        db.user.update({ where: { id: request.userId }, data: { deletionRequestedAt: null, deletionState: "ACTIVE" } })
      ]);
      throw new HttpError(503, "Account deletion could not be scheduled. Your account remains active.");
    }
    response.status(202).json({ request: requestRecord });
  }));

  routes.get("/account/deletion-request", authenticateMiddleware, asyncHandler(async (request, response) => {
    const active = await db.accountDeletionRequest.findFirst({
      where: { userId: request.userId, state: { in: ["DELETION_REQUESTED", "GRACE_PERIOD", "DELETION_PROCESSING"] } },
      orderBy: { createdAt: "desc" }
    });
    response.json({ request: active });
  }));

  routes.post("/account/deletion-request/cancel", authenticateMiddleware, asyncHandler(async (request, response) => {
    const active = await db.accountDeletionRequest.findFirst({ where: { userId: request.userId, state: "GRACE_PERIOD", cancelledAt: null }, orderBy: { createdAt: "desc" } });
    if (!active) throw new HttpError(404, "No cancellable deletion request was found");
    await db.$transaction(async (transaction) => {
      const cancelled = await transaction.accountDeletionRequest.updateMany({
        where: { id: active.id, userId: request.userId, state: "GRACE_PERIOD", cancelledAt: null },
        data: { state: "ACTIVE", cancelledAt: new Date() }
      });
      if (cancelled.count !== 1) throw new HttpError(409, "Account deletion has already started.");
      await transaction.user.update({
        where: { id: request.userId },
        data: { deletionRequestedAt: null, deletionState: "ACTIVE" }
      });
    });
    response.json({ cancelled: true });
  }));

  routes.delete(
    "/account",
    rateLimit("account-delete", 3, 60 * 60, ["ip"]),
    authenticateAccountDeletion,
    asyncHandler(async (request, response) => {
      const userId = request.userId!;
      const isInternalJob = request.get("x-thanatos-job-secret") === env.JWT_SECRET;
      const deletionRequestId = isInternalJob ? z.string().uuid().parse(request.body?.deletionRequestId) : null;
      if (deletionRequestId) {
        const deletionRequest = await db.accountDeletionRequest.findFirst({
          where: {
            id: deletionRequestId,
            userId,
            state: { in: ["GRACE_PERIOD", "DELETION_PROCESSING"] },
            cancelledAt: null
          }
        });
        if (!deletionRequest) {
          response.status(200).json({ skipped: true });
          return;
        }
        if (deletionRequest.graceEndsAt.getTime() > Date.now()) {
          throw new HttpError(409, "The account deletion grace period has not ended.");
        }
      }
      const ownedPublications = await db.publication.findMany({
        where: { createdById: userId },
        select: { name: true }
      });
      if (ownedPublications.length) {
        if (deletionRequestId) {
          const blocked = await db.$transaction(async (transaction) => {
            const failed = await transaction.accountDeletionRequest.updateMany({
              where: {
                id: deletionRequestId,
                userId,
                state: { in: ["GRACE_PERIOD", "DELETION_PROCESSING"] },
                cancelledAt: null,
                graceEndsAt: { lte: new Date() }
              },
              data: {
                state: "FAILED",
                errorCode: "PUBLICATION_TRANSFER_REQUIRED",
                errorDetail: "Transfer ownership of your publications before deleting your account."
              }
            });
            if (failed.count !== 1) return false;
            await transaction.user.update({
              where: { id: userId },
              data: { deletionRequestedAt: null, deletionState: "ACTIVE" }
            });
            await transaction.notification.create({
              data: {
                userId,
                type: "ACCOUNT_DELETION_BLOCKED",
                title: "Account deletion was not completed",
                body: "Transfer ownership of your publications, then request deletion again.",
                href: "/settings"
              }
            });
            return true;
          });
          if (!blocked) {
            response.status(200).json({ skipped: true });
            return;
          }
          response.status(200).json({ skipped: true, reason: "PUBLICATION_TRANSFER_REQUIRED" });
          return;
        }
        throw new HttpError(409, "Transfer ownership of your publications before deleting your account.");
      }
      if (deletionRequestId) {
        const claimed = await db.accountDeletionRequest.updateMany({
          where: {
            id: deletionRequestId,
            userId,
            state: { in: ["GRACE_PERIOD", "DELETION_PROCESSING"] },
            cancelledAt: null,
            graceEndsAt: { lte: new Date() }
          },
          data: { state: "DELETION_PROCESSING" }
        });
        if (claimed.count !== 1) {
          response.status(200).json({ skipped: true });
          return;
        }
      }

      const investigationIds = await db.investigation.findMany({
        where: { ownerId: userId },
        select: { id: true }
      });
      const sourceIds = await db.source.findMany({
        where: { createdById: userId },
        select: { id: true }
      });
      const sourcesFromInvestigations = investigationIds.length
        ? await db.investigationSource.findMany({
          where: { investigationId: { in: investigationIds.map(({ id }) => id) } },
          select: { sourceId: true }
        })
        : [];
      const privateSourceIds = [...new Set([
        ...sourceIds.map(({ id }) => id),
        ...sourcesFromInvestigations.map(({ sourceId }) => sourceId)
      ])];
      const files = await db.sourceFile.findMany({
        where: {
          OR: [
            { uploaderId: userId },
            ...(privateSourceIds.length ? [{ sourceId: { in: privateSourceIds } }] : [])
          ]
        },
        select: { storageKey: true }
      });
      for (const file of files) await deletePrivateFile(file.storageKey);
      const exports = await db.dataExport.findMany({ where: { userId }, select: { storageKey: true } });
      for (const item of exports) {
        if (item.storageKey && /^[0-9a-f-]{36}$/i.test(item.storageKey)) await deletePrivateFile(item.storageKey);
      }
      const mediaAssets = await db.mediaAsset.findMany({
        where: {
          ownerId: userId,
          OR: [
            { purpose: { in: [MediaPurpose.PROFILE_AVATAR, MediaPurpose.PROFILE_COVER] } },
            { purpose: MediaPurpose.ARTICLE_IMAGE, article: { is: { status: { not: ArticleStatus.PUBLISHED } } } }
          ]
        },
        select: { id: true, storageKey: true }
      });
      for (const media of mediaAssets) await deletePrivateFile(media.storageKey);

      const publiclyReferencedSources = privateSourceIds.length
        ? await db.articleSource.findMany({
          where: {
            sourceId: { in: privateSourceIds },
            article: { status: ArticleStatus.PUBLISHED }
          },
          select: { sourceId: true }
        })
        : [];
      const retainedSourceIds = new Set(publiclyReferencedSources.map(({ sourceId }) => sourceId));
      const removedSourceIds = privateSourceIds.filter((id) => !retainedSourceIds.has(id));
      const deletedEmail = `deleted-${userId}@deleted.thanatos.invalid`;

      await db.$transaction(async (transaction) => {
        await transaction.userSession.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() }
        });
        await transaction.userSession.deleteMany({ where: { userId } });
        await transaction.sourceFile.deleteMany({
          where: {
            OR: [
              { uploaderId: userId },
              ...(privateSourceIds.length ? [{ sourceId: { in: privateSourceIds } }] : [])
            ]
          }
        });
        if (mediaAssets.length) {
          await transaction.mediaAsset.deleteMany({ where: { id: { in: mediaAssets.map(({ id }) => id) } } });
        }
        if (removedSourceIds.length) {
          await transaction.source.deleteMany({ where: { id: { in: removedSourceIds } } });
        }
        if (retainedSourceIds.size) {
          await transaction.source.updateMany({
            where: { id: { in: [...retainedSourceIds] } },
            data: {
              titleCipher: "",
              originalUrlCipher: "",
              publisherCipher: "",
              authorNameCipher: "",
              descriptionCipher: ""
            }
          });
        }
        await transaction.investigation.deleteMany({ where: { ownerId: userId } });
        await transaction.investigationMember.deleteMany({ where: { userId } });
        await transaction.researchNote.deleteMany({ where: { authorId: userId } });
        await transaction.timelineEntry.deleteMany({ where: { authorId: userId } });
        await transaction.article.deleteMany({
          where: { authorId: userId, status: { not: ArticleStatus.PUBLISHED } }
        });
        await transaction.articleVersion.deleteMany({ where: { authorId: userId } });
        await transaction.reviewComment.deleteMany({ where: { authorId: userId } });
        await transaction.verificationToken.deleteMany({ where: { userId } });
        await transaction.passwordResetToken.deleteMany({ where: { userId } });
        await transaction.publicationMember.deleteMany({ where: { userId } });
        await transaction.user.update({
          where: { id: userId },
          data: {
            email: deletedEmail,
            name: "Former THANATOS contributor",
            bio: "",
            avatarUrl: null,
            coverUrl: null,
            passwordHash: null,
            googleSubject: null,
            githubSubject: null,
            ieeeSubject: null,
            emailVerified: false,
            deletedAt: new Date(),
            sessionVersion: { increment: 1 }
          }
        });
        if (deletionRequestId) {
          await transaction.accountDeletionRequest.update({
            where: { id: deletionRequestId },
            data: { state: "COMPLETED", completedAt: new Date(), progress: 100 }
          });
        }
      });
      clearSession(response);
      clearOAuthState(response);
      response.status(204).end();
    })
  );

  routes.get("/providers", (_request, response) => {
    response.json({
      google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
      github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
      ieee: Boolean(
        env.IEEE_CLIENT_ID &&
        env.IEEE_CLIENT_SECRET &&
        env.IEEE_AUTHORIZATION_URL &&
        env.IEEE_TOKEN_URL &&
        env.IEEE_USERINFO_URL
      )
    });
  });

  routes.get("/google", rateLimit("oauth-login", 20, 15 * 60), (_request, response) => {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) throw new HttpError(503, "Google sign-in is not configured");
    const state = createOAuthState("google", "login");
    setOAuthStateCookie(response, "google", state);
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.search = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: env.GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account"
    }).toString();
    response.redirect(url.toString());
  });

  routes.get("/google/link", rateLimit("oauth-link", 20, 15 * 60), authenticateMiddleware, (_request, response) => {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) throw new HttpError(503, "Google sign-in is not configured");
    const state = createOAuthState("google", "link");
    setOAuthStateCookie(response, "google", state);
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.search = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: env.GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account"
    }).toString();
    response.redirect(url.toString());
  });

  routes.get("/github", rateLimit("oauth-login", 20, 15 * 60), (_request, response) => {
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) throw new HttpError(503, "GitHub sign-in is not configured");
    const state = createOAuthState("github", "login");
    setOAuthStateCookie(response, "github", state);
    const url = new URL("https://github.com/login/oauth/authorize");
    url.search = new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID,
      redirect_uri: env.GITHUB_REDIRECT_URI,
      scope: "read:user user:email",
      state
    }).toString();
    response.redirect(url.toString());
  });

  routes.get("/github/link", rateLimit("oauth-link", 20, 15 * 60), authenticateMiddleware, (_request, response) => {
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) throw new HttpError(503, "GitHub sign-in is not configured");
    const state = createOAuthState("github", "link");
    setOAuthStateCookie(response, "github", state);
    const url = new URL("https://github.com/login/oauth/authorize");
    url.search = new URLSearchParams({
      client_id: env.GITHUB_CLIENT_ID,
      redirect_uri: env.GITHUB_REDIRECT_URI,
      scope: "read:user user:email",
      state
    }).toString();
    response.redirect(url.toString());
  });

  routes.get("/github/callback", authenticateOAuthLink("github"), asyncHandler(async (request, response) => {
    let isLinking = false;
    try {
      isLinking = verifyOAuthState(request.query.state, "github").linking;
      if (request.query.error === "access_denied") {
        throw new HttpError(401, "GitHub authorization was cancelled");
      }
      if (typeof request.query.code !== "string") throw new HttpError(400, "GitHub did not return an authorization code");
      const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code: request.query.code,
          redirect_uri: env.GITHUB_REDIRECT_URI
        })
      });
      if (!tokenResponse.ok) throw new HttpError(401, "GitHub sign-in could not be completed");
      const tokenBody = await tokenResponse.json() as { access_token?: string };
      if (!tokenBody.access_token) throw new HttpError(401, "GitHub did not issue an access token");
      const headers = { authorization: `Bearer ${tokenBody.access_token}`, accept: "application/vnd.github+json", "user-agent": "THANATOS" };
      const profileResponse = await fetch("https://api.github.com/user", { headers });
      if (!profileResponse.ok) throw new HttpError(401, "GitHub profile could not be retrieved");
      const profile = await profileResponse.json() as { id?: number; name?: string; login?: string; avatar_url?: string };
      if (!profile.id) throw new HttpError(401, "GitHub profile did not include an identity");
      const emailResponse = await fetch("https://api.github.com/user/emails", { headers });
      if (!emailResponse.ok) throw new HttpError(401, "GitHub did not authorize access to your email addresses");
      const emails = await emailResponse.json() as GitHubEmail[];
      const githubEmail = verifiedPrimaryGitHubEmail(emails);
      if (!githubEmail) throw new HttpError(401, "A verified primary GitHub email is required");
      const email = normalizeEmail(githubEmail);
      const subject = String(profile.id);
      if (isLinking) {
        if (!request.userId) throw new HttpError(401, "Authentication required");
        const current = await db.user.findUnique({ where: { id: request.userId }, select: { githubSubject: true } });
        if (!current) throw new HttpError(404, "Account not found");
        if (current.githubSubject && current.githubSubject !== subject) {
          throw new HttpError(409, "Disconnect the existing GitHub account before connecting another one");
        }
        const inUse = await db.user.findFirst({ where: { githubSubject: subject, id: { not: request.userId } }, select: { id: true } });
        if (inUse) throw new HttpError(409, "This GitHub account is already linked to another THANATOS account");
        const linked = await db.user.updateMany({
          where: { id: request.userId, OR: [{ githubSubject: null }, { githubSubject: subject }] },
          data: { githubSubject: subject }
        });
        if (linked.count !== 1) throw new HttpError(409, "This GitHub account could not be linked. Refresh account settings and try again.");
        response.redirect(new URL("/settings", env.WEB_ORIGIN).toString());
        return;
      }
      let user = await db.user.findUnique({ where: { githubSubject: subject } });
      if (!user) {
        const accountByEmail = await db.user.findUnique({ where: { email } });
        if (accountByEmail) {
          throw new HttpError(409, "An account already uses this email. Sign in and link GitHub from account settings.");
        } else {
          if (!isPublicSignupAllowed(env.NODE_ENV, env.ALLOW_PUBLIC_SIGNUP)) throw new HttpError(403, "New account registration is disabled");
          const base = slugify(profile.login || email.split("@")[0]).replace(/-/g, "_").slice(0, 25) || "journalist";
          let username = base;
          for (let suffix = 1; await db.user.findUnique({ where: { username }, select: { id: true } }); suffix += 1) {
            username = `${base.slice(0, 25 - String(suffix).length)}${suffix}`;
          }
          user = await db.user.create({
            data: {
              email,
              name: profile.name || profile.login || email.split("@")[0],
              username,
              githubSubject: subject,
              avatarUrl: profile.avatar_url,
              emailVerified: true
            }
          });
        }
      }
      await issueSession(user.id, response);
      response.redirect(new URL("/studio", env.WEB_ORIGIN).toString());
    } catch (error) {
      if (error instanceof HttpError && error.status >= 400 && error.status < 500) {
        const errorCode = error.message.includes("primary GitHub email") || error.message.includes("authorize access")
          ? "github_email"
          : error.status === 409
            ? "github_conflict"
            : error.status === 403
              ? "github_signup_disabled"
              : error.message.includes("cancelled")
                ? "github_cancelled"
                : "github_failed";
        const destination = new URL(isLinking ? "/settings" : "/signin", env.WEB_ORIGIN);
        destination.searchParams.set("oauthError", errorCode);
        response.redirect(destination.toString());
        return;
      }
      throw error;
    }
  }));

  routes.get("/ieee", rateLimit("oauth-login", 20, 15 * 60), (_request, response) => {
    if (!env.IEEE_CLIENT_ID || !env.IEEE_CLIENT_SECRET || !env.IEEE_AUTHORIZATION_URL || !env.IEEE_TOKEN_URL || !env.IEEE_USERINFO_URL) {
      throw new HttpError(503, "IEEE sign-in is not configured");
    }
    const state = createOAuthState("ieee", "login");
    setOAuthStateCookie(response, "ieee", state);
    const url = new URL(env.IEEE_AUTHORIZATION_URL);
    url.search = new URLSearchParams({
      client_id: env.IEEE_CLIENT_ID,
      redirect_uri: env.IEEE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state
    }).toString();
    response.redirect(url.toString());
  });

  routes.get("/ieee/link", rateLimit("oauth-link", 20, 15 * 60), authenticateMiddleware, (_request, response) => {
    if (!env.IEEE_CLIENT_ID || !env.IEEE_CLIENT_SECRET || !env.IEEE_AUTHORIZATION_URL) throw new HttpError(503, "IEEE sign-in is not configured");
    const state = createOAuthState("ieee", "link");
    setOAuthStateCookie(response, "ieee", state);
    const url = new URL(env.IEEE_AUTHORIZATION_URL);
    url.search = new URLSearchParams({
      client_id: env.IEEE_CLIENT_ID,
      redirect_uri: env.IEEE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state
    }).toString();
    response.redirect(url.toString());
  });

  routes.get("/ieee/callback", authenticateOAuthLink("ieee"), asyncHandler(async (request, response) => {
    const { linking: isLinking } = verifyOAuthState(request.query.state, "ieee");
    if (typeof request.query.code !== "string") throw new HttpError(400, "IEEE did not return an authorization code");
    const tokenResponse = await fetch(env.IEEE_TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: request.query.code,
        client_id: env.IEEE_CLIENT_ID,
        client_secret: env.IEEE_CLIENT_SECRET,
        redirect_uri: env.IEEE_REDIRECT_URI,
        grant_type: "authorization_code"
      })
    });
    if (!tokenResponse.ok) throw new HttpError(401, "IEEE sign-in could not be completed");
    const tokenBody = await tokenResponse.json() as { access_token?: string };
    if (!tokenBody.access_token) throw new HttpError(401, "IEEE did not issue an access token");
    const profileResponse = await fetch(env.IEEE_USERINFO_URL, { headers: { authorization: `Bearer ${tokenBody.access_token}` } });
    if (!profileResponse.ok) throw new HttpError(401, "IEEE profile could not be retrieved");
    const profile = await profileResponse.json() as { sub?: string; id?: string; email?: string; name?: string; preferred_username?: string; picture?: string; email_verified?: boolean };
    const subject = profile.sub || profile.id;
    if (!subject || !profile.email || profile.email_verified === false) throw new HttpError(401, "A verified IEEE email is required");
    const email = normalizeEmail(profile.email);
    if (isLinking) {
      if (!request.userId) throw new HttpError(401, "Authentication required");
      const inUse = await db.user.findFirst({ where: { ieeeSubject: subject, id: { not: request.userId } }, select: { id: true } });
      if (inUse) throw new HttpError(409, "This IEEE account is already linked to another THANATOS account");
      await db.user.update({ where: { id: request.userId }, data: { ieeeSubject: subject } });
      response.redirect(new URL("/settings", env.WEB_ORIGIN).toString());
      return;
    }
    let user = await db.user.findUnique({ where: { ieeeSubject: subject } });
    if (!user) {
      const accountByEmail = await db.user.findUnique({ where: { email } });
      if (accountByEmail) {
        throw new HttpError(409, "An account already uses this email. Sign in and link IEEE from account settings.");
      } else {
        if (!isPublicSignupAllowed(env.NODE_ENV, env.ALLOW_PUBLIC_SIGNUP)) throw new HttpError(403, "New account registration is disabled");
        const base = slugify(profile.preferred_username || profile.email.split("@")[0]).replace(/-/g, "_").slice(0, 25) || "journalist";
        let username = base;
        for (let suffix = 1; await db.user.findUnique({ where: { username }, select: { id: true } }); suffix += 1) {
          username = `${base.slice(0, 25 - String(suffix).length)}${suffix}`;
        }
        user = await db.user.create({
          data: {
            email,
            name: profile.name || profile.preferred_username || profile.email.split("@")[0],
            username,
            ieeeSubject: subject,
            avatarUrl: profile.picture,
            emailVerified: true
          }
        });
      }
    }
    await issueSession(user.id, response);
    response.redirect(new URL("/studio", env.WEB_ORIGIN).toString());
  }));

  routes.get("/google/callback", authenticateOAuthLink("google"), asyncHandler(async (request, response) => {
    const { linking: isLinking } = verifyOAuthState(request.query.state, "google");
    if (typeof request.query.code !== "string") throw new HttpError(400, "Google did not return an authorization code");

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: request.query.code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code"
      })
    });
    if (!tokenResponse.ok) throw new HttpError(401, "Google sign-in could not be completed");
    const tokenBody = await tokenResponse.json() as { access_token?: string };
    if (!tokenBody.access_token) throw new HttpError(401, "Google did not issue an access token");
    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { authorization: `Bearer ${tokenBody.access_token}` }
    });
    if (!profileResponse.ok) throw new HttpError(401, "Google profile could not be retrieved");
    const profile = await profileResponse.json() as { sub?: string; email?: string; name?: string; picture?: string; email_verified?: boolean };
    if (!profile.sub || !profile.email || !profile.email_verified) throw new HttpError(401, "A verified Google email is required");
    const email = normalizeEmail(profile.email);
    if (isLinking) {
      if (!request.userId) throw new HttpError(401, "Authentication required");
      const current = await db.user.findUnique({ where: { id: request.userId }, select: { googleSubject: true } });
      if (!current) throw new HttpError(404, "Account not found");
      if (current.googleSubject && current.googleSubject !== profile.sub) {
        throw new HttpError(409, "Disconnect the existing Google account before connecting another one");
      }
      const inUse = await db.user.findFirst({ where: { googleSubject: profile.sub, id: { not: request.userId } }, select: { id: true } });
      if (inUse) throw new HttpError(409, "This Google account is already linked to another THANATOS account");
      const linked = await db.user.updateMany({
        where: { id: request.userId, OR: [{ googleSubject: null }, { googleSubject: profile.sub }] },
        data: { googleSubject: profile.sub }
      });
      if (linked.count !== 1) throw new HttpError(409, "This Google account could not be linked. Refresh account settings and try again.");
      response.redirect(new URL("/settings", env.WEB_ORIGIN).toString());
      return;
    }

    const accountBySubject = await db.user.findUnique({ where: { googleSubject: profile.sub } });
    const accountByEmail = accountBySubject
      ? null
      : await db.user.findUnique({ where: { email } });
    let user = resolveGoogleAccount(accountBySubject, accountByEmail);
    if (!user) {
      if (!isPublicSignupAllowed(env.NODE_ENV, env.ALLOW_PUBLIC_SIGNUP)) {
        throw new HttpError(403, "New account registration is disabled");
      }
      const base = slugify(email.split("@")[0]).replace(/-/g, "_").slice(0, 25) || "journalist";
      let username = base;
      for (let suffix = 1; await db.user.findUnique({ where: { username }, select: { id: true } }); suffix += 1) {
        username = `${base.slice(0, 25 - String(suffix).length)}${suffix}`;
      }
      user = await db.user.create({
        data: {
          email,
          name: profile.name || email.split("@")[0],
          username,
          googleSubject: profile.sub,
          avatarUrl: profile.picture,
          emailVerified: true
        }
      });
    }

    await issueSession(user.id, response);
    response.redirect(new URL("/studio", env.WEB_ORIGIN).toString());
  }));

  return routes;
}

export const authRoutes = createAuthRoutes();