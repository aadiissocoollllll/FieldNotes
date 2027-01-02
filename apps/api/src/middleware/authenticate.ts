import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { database } from "../config/database";
import { env } from "../config/env";

const secret = env.SESSION_SECRET || env.JWT_SECRET;
const cookieName = "fieldnotes_session";
const legacyOAuthStateCookieName = "fieldnotes_oauth_state";
const oauthProviders = ["google", "github", "ieee"] as const;
const sessionLifetimeMs = 2 * 60 * 60 * 1000;


declare global {
  namespace Express {
    interface Request {
      userId?: string;
      sessionId?: string;
    }
  }
}

const configuredHost = (() => { try { return new URL(env.WEB_ORIGIN).hostname; } catch { return ""; } })();
const cookieDomain = env.NODE_ENV === "production" && configuredHost && configuredHost !== "localhost" && configuredHost !== "127.0.0.1"
  ? "." + configuredHost.replace(/^www\./, "")
  : undefined;
const oauthStateCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  ...(cookieDomain ? { domain: cookieDomain } : {}),
  path: "/api/v1/auth"
};


export async function issueSession(
  userId: string,
  response: Response,
  sessionVersion?: number,
  databaseClient: typeof database = database
): Promise<void> {
  let version = sessionVersion;
  if (version === undefined) {
    const user = await databaseClient.user.findUnique({ where: { id: userId }, select: { sessionVersion: true } });
    if (!user) throw new Error("Cannot create a session for an unknown user");
    version = user.sessionVersion;
  }
  const tokenId = randomUUID();
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);
  await databaseClient.userSession.create({ data: { tokenId, userId, expiresAt } });
  const token = jwt.sign({ sv: version }, secret, {
    subject: userId,
    expiresIn: "2h",
    algorithm: "HS256",
    jwtid: tokenId
  });

  response.cookie(cookieName, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    ...(cookieDomain ? { domain: cookieDomain } : {}),
    maxAge: 2 * 60 * 60 * 1000,
    path: "/"
  });
}

export function clearSession(response: Response): void {
  response.clearCookie(cookieName, { httpOnly: true, secure: env.NODE_ENV === "production", sameSite: "lax", ...(cookieDomain ? { domain: cookieDomain } : {}), path: "/" });
}

export function setOAuthStateCookie(response: Response, provider: typeof oauthProviders[number], state: string): void {
  response.cookie(`fieldnotes_oauth_state_${provider}`, state, {
    ...oauthStateCookieOptions,
    maxAge: 10 * 60 * 1000
  });
}

export function clearOAuthState(response: Response, provider?: typeof oauthProviders[number]): void {
  const providers = provider ? [provider] : oauthProviders;
  for (const currentProvider of providers) {
    response.clearCookie(`fieldnotes_oauth_state_${currentProvider}`, oauthStateCookieOptions);
  }
  response.clearCookie(legacyOAuthStateCookieName, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });
}

export async function revokeCurrentSession(
  request: Request,
  response: Response,
  databaseClient: typeof database = database
): Promise<void> {
  const token = request.cookies?.[cookieName];
  if (token) {
    let payload: string | jwt.JwtPayload | undefined;
    try {
      payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    } catch {
      payload = undefined;
    }
    if (payload && typeof payload !== "string" && typeof payload.jti === "string") {
      await databaseClient.userSession.updateMany({
        where: { tokenId: payload.jti, revokedAt: null },
        data: { revokedAt: new Date() }
      });
    }
  }
  clearSession(response);
  clearOAuthState(response);
}

export function createAuthenticate(databaseClient: typeof database) {
return async function authenticate(request: Request, response: Response, next: NextFunction): Promise<void> {
  const token = request.cookies?.[cookieName];
  if (!token) {
    response.status(401).json({ error: "Authentication required" });
    return;
  }

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    clearSession(response);
    response.status(401).json({ error: "Session expired; please sign in again" });
    return;
  }
  if (typeof payload === "string" || typeof payload.sub !== "string") {
    clearSession(response);
    response.status(401).json({ error: "Invalid session" });
    return;
  }
  try {
    const sessionId = typeof payload.jti === "string" ? payload.jti : undefined;
    if (sessionId) {
      const session = await databaseClient.userSession.findUnique({
        where: { tokenId: sessionId },
        select: { id: true, revokedAt: true, expiresAt: true, lastUsedAt: true }
      });
      if (!session || session.revokedAt || session.expiresAt <= new Date()) {
        clearSession(response);
        response.status(401).json({ error: "Session expired; please sign in again" });
        return;
      }
      if (session.lastUsedAt.getTime() < Date.now() - 5 * 60 * 1000) {
        await databaseClient.userSession.updateMany({
          where: { id: session.id, revokedAt: null },
          data: { lastUsedAt: new Date() }
        });
      }
      request.sessionId = session.id;
    }
    const user = await databaseClient.user.findUnique({
      where: { id: payload.sub },
      select: { sessionVersion: true }
    });
    const tokenVersion = typeof payload.sv === "number" ? payload.sv : 0;
    if (!user || tokenVersion !== user.sessionVersion) {
      clearSession(response);
      response.status(401).json({ error: "Session expired; please sign in again" });
      return;
    }
    request.userId = payload.sub;
    next();
  } catch (error) {
    next(error);
  }
};
}

export const authenticate = createAuthenticate(database);
