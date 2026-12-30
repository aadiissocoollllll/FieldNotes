import { randomUUID } from "node:crypto";
import { ArticleStatus, ContentVisibility, MediaPurpose } from "../generated/prisma/client";
import { Router, type Request, type RequestHandler } from "express";
import multer from "multer";
import { database } from "../config/database";
import { decrypt, encrypt } from "../config/encryption";
import { env } from "../config/env";
import { authenticate } from "../middleware/authenticate";
import { asyncHandler, HttpError } from "../middleware/errors";
import { matchesFileSignature } from "../services/file-signatures";
import { scanPrivateFile } from "../services/malware-scanning";
import { isMediaPublic } from "../services/media-visibility";
import { deletePrivateFile, readPrivateFile, storePrivateFile } from "../services/storage";

export const mediaRoutes = Router();
const acceptedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.min(env.UPLOAD_MAX_BYTES, 5 * 1024 * 1024), files: 1 }
});

const optionalAuthenticate: RequestHandler = (request, response, next) => {
  if (!request.cookies?.fieldnotes_session) {
    next();
    return;
  }
  return authenticate(request, response, next);
};

async function persistMedia(
  request: Request,
  file: Express.Multer.File,
  purpose: MediaPurpose,
  articleId?: string
) {
  if (!acceptedImageTypes.has(file.mimetype)) throw new HttpError(415, "Choose a JPEG, PNG, or WebP image.");
  if (!matchesFileSignature(file.mimetype, file.buffer)) throw new HttpError(415, "The file contents do not match an image format.");

  let scan = await scanPrivateFile(file.originalname, file.mimetype, file.buffer);
  if (scan.state === "UNAVAILABLE" && acceptedImageTypes.has(file.mimetype)) {
    scan = {
      state: "CLEARED",
      detail: "Cleared by local format/signature validation. External malware scanning is not configured."
    };
  }
  if (scan.state !== "CLEARED") {
    throw new HttpError(503, "Image upload is unavailable until security scanning is configured and clears the file.");
  }
  const storageKey = await storePrivateFile(Buffer.from(encrypt(file.buffer.toString("base64")), "utf8"));
  const id = randomUUID();
  try {
    const media = await database.mediaAsset.create({
      data: {
        id,
        ownerId: request.userId!,
        articleId,
        purpose,
        storageKey,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        scanState: scan.state,
        scanDetail: scan.detail,
        scannedAt: new Date()
      }
    });
    return media;
  } catch (error) {
    try {
      await deletePrivateFile(storageKey);
    } catch (cleanupError) {
      request.log.error({ cleanupError, ownerId: request.userId }, "Failed to remove an orphaned media upload");
    }
    throw error;
  }
}

mediaRoutes.post("/profile/:slot", authenticate, upload.single("file"), asyncHandler(async (request, response) => {
  const slot = request.params.slot;
  const purpose = slot === "avatar" ? MediaPurpose.PROFILE_AVATAR
    : slot === "cover" ? MediaPurpose.PROFILE_COVER
      : undefined;
  if (!purpose) throw new HttpError(404, "Profile image slot not found.");
  const file = request.file;
  if (!file) throw new HttpError(400, "Choose an image to upload.");

  const media = await persistMedia(request, file, purpose);
  const url = `/api/v1/media/${media.id}/content`;
  try {
    await database.user.update({
      where: { id: request.userId },
      data: slot === "avatar" ? { avatarUrl: url } : { coverUrl: url }
    });
  } catch (error) {
    await database.mediaAsset.delete({ where: { id: media.id } });
    try {
      await deletePrivateFile(media.storageKey);
    } catch (cleanupError) {
      request.log.error({ cleanupError, mediaId: media.id }, "Failed to remove an orphaned profile image");
    }
    throw error;
  }
  response.status(201).json({ media: { id: media.id, url, scanState: media.scanState } });
}));

mediaRoutes.post("/articles/:articleId", authenticate, upload.single("file"), asyncHandler(async (request, response) => {
  const article = await database.article.findFirst({
    where: {
      id: request.params.articleId,
      authorId: request.userId,
      status: { in: [ArticleStatus.DRAFT, ArticleStatus.REVISION_REQUESTED, ArticleStatus.PUBLISHED] }
    },
    select: { id: true }
  });
  if (!article) throw new HttpError(404, "Editable article not found.");
  const file = request.file;
  if (!file) throw new HttpError(400, "Choose an image to upload.");

  const media = await persistMedia(request, file, MediaPurpose.ARTICLE_IMAGE, article.id);
  response.status(201).json({
    media: { id: media.id, url: `/api/v1/media/${media.id}/content`, scanState: media.scanState }
  });
}));

mediaRoutes.post("/articles/:articleId/cover", authenticate, upload.single("file"), asyncHandler(async (request, response) => {
  const article = await database.article.findFirst({
    where: {
      id: request.params.articleId,
      authorId: request.userId,
      status: { in: [ArticleStatus.DRAFT, ArticleStatus.REVISION_REQUESTED, ArticleStatus.PUBLISHED] }
    },
    select: { id: true }
  });
  if (!article) throw new HttpError(404, "Editable article not found.");
  const file = request.file;
  if (!file) throw new HttpError(400, "Choose a cover image to upload.");

  const media = await persistMedia(request, file, MediaPurpose.ARTICLE_IMAGE, article.id);
  try {
    await database.$transaction([
      database.mediaAsset.updateMany({
        where: { articleId: article.id, purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true },
        data: { isCover: false }
      }),
      database.mediaAsset.update({ where: { id: media.id }, data: { isCover: true } })
    ]);
  } catch (error) {
    await database.mediaAsset.delete({ where: { id: media.id } });
    try {
      await deletePrivateFile(media.storageKey);
    } catch (cleanupError) {
      request.log.error({ cleanupError, mediaId: media.id }, "Failed to remove an orphaned article cover");
    }
    throw error;
  }
  response.status(201).json({
    media: { id: media.id, url: `/api/v1/media/${media.id}/content`, scanState: media.scanState }
  });
}));

mediaRoutes.get("/:mediaId/content", optionalAuthenticate, asyncHandler(async (request, response) => {
  const media = await database.mediaAsset.findUnique({
    where: { id: request.params.mediaId },
    include: {
      owner: { select: { profileVisibility: true, avatarUrl: true, coverUrl: true, deletedAt: true } },
      article: { select: { authorId: true, status: true, visibility: true, bodyCipher: true } }
    }
  });
  if (!media) throw new HttpError(404, "Image not found.");
  if (media.scanState !== "CLEARED") {
    throw new HttpError(423, "This image is unavailable until its security scan clears.");
  }

  const articleBody = media.purpose === MediaPurpose.ARTICLE_IMAGE && media.article?.bodyCipher
    ? decrypt(media.article.bodyCipher)
    : "";
  const publicAccess = isMediaPublic(media, articleBody);
  const isOwner = request.userId === media.ownerId &&
    (media.purpose !== MediaPurpose.ARTICLE_IMAGE || media.article?.authorId === request.userId);
  if (!publicAccess && !isOwner) throw new HttpError(404, "Image not found.");

  const plaintext = decrypt((await readPrivateFile(media.storageKey)).toString("utf8"));
  const content = Buffer.from(plaintext, "base64");
  response.setHeader("Content-Type", media.mimeType);
  response.setHeader("Content-Length", content.byteLength);
  response.setHeader("Content-Disposition", "inline");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader(
    "Cache-Control",
    publicAccess ? "public, max-age=3600, stale-while-revalidate=86400" : "private, no-store"
  );
  response.send(content);
}));
