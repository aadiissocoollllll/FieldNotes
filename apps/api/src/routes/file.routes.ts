import { Router, type Request } from "express";
import { randomUUID } from "node:crypto";
import multer from "multer";
import { z } from "zod";
import { database } from "../config/database";
import { decrypt, encrypt } from "../config/encryption";
import { env } from "../config/env";
import { getDocumentExtractionQueue } from "../config/queue";
import { authenticate } from "../middleware/authenticate";
import { asyncHandler, HttpError } from "../middleware/errors";
import { matchesFileSignature } from "../services/file-signatures";
import { documentSearchTokens } from "../services/document-search";
import { deletePrivateFile, readPrivateFile, storePrivateFile } from "../services/storage";
import { scanPrivateFile } from "../services/malware-scanning";

export const fileRoutes = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.UPLOAD_MAX_BYTES, files: 1 }
});
const acceptedMimeTypes = new Set([
  "application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain",
  "text/csv", "text/markdown", "text/html", "application/rtf", "text/rtf",
  "application/epub+zip",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.oasis.opendocument.text",
  "application/vnd.oasis.opendocument.presentation",
  "application/vnd.oasis.opendocument.spreadsheet"
]);
const extractableMimeTypes = new Set([...acceptedMimeTypes].filter((mimeType) => !mimeType.startsWith("image/")));

async function queueDocumentExtraction(fileId: string, request: Request): Promise<void> {
  try {
    await database.sourceFile.update({
      where: { id: fileId },
      data: { extractionStatus: "QUEUED", extractionError: "" }
    });
    await getDocumentExtractionQueue().add("extract-document", { fileId }, { jobId: `${fileId}-${randomUUID()}` });
  } catch (error) {
    request.log.error({ error, fileId }, "Failed to queue source document extraction");
    await database.sourceFile.update({
      where: { id: fileId },
      data: { extractionStatus: "FAILED", extractionError: "The document could not be queued for text extraction. Retry the security scan to try again." }
    });
  }
}

fileRoutes.post("/internal/:fileId/extraction-input", asyncHandler(async (request, response) => {
  const secret = request.get("x-thanatos-job-secret");
  if (!secret || secret !== env.JWT_SECRET) throw new HttpError(403, "Invalid job secret");
  const file = await database.sourceFile.findUnique({
    where: { id: request.params.fileId },
    select: { id: true, storageKey: true, mimeType: true, scanState: true, extractionStatus: true }
  });
  if (!file) throw new HttpError(404, "File not found");
  if (file.scanState !== "CLEARED") throw new HttpError(409, "File has not cleared security scanning");
  if (!extractableMimeTypes.has(file.mimeType)) throw new HttpError(415, "File type does not support text extraction");
  if (["READY", "PARTIAL", "NO_TEXT", "NOT_APPLICABLE"].includes(file.extractionStatus)) {
    response.status(204).end();
    return;
  }
  await database.sourceFile.update({
    where: { id: file.id },
    data: { extractionStatus: "PROCESSING", extractionError: "" }
  });
  const encryptedBase64 = decrypt((await readPrivateFile(file.storageKey)).toString("utf8"));
  response.setHeader("Content-Type", "application/octet-stream");
  response.setHeader("X-File-Mime-Type", file.mimeType);
  response.setHeader("Cache-Control", "no-store");
  response.send(Buffer.from(encryptedBase64, "base64"));
}));

fileRoutes.post("/internal/:fileId/extraction-result", asyncHandler(async (request, response) => {
  const secret = request.get("x-thanatos-job-secret");
  if (!secret || secret !== env.JWT_SECRET) throw new HttpError(403, "Invalid job secret");
  const input = z.object({
    status: z.enum(["READY", "PARTIAL", "NO_TEXT", "FAILED"]),
    text: z.string().max(100_000).default(""),
    error: z.string().max(300).default("")
  }).parse(request.body);
  const file = await database.sourceFile.findUnique({
    where: { id: request.params.fileId },
    select: { id: true, scanState: true }
  });
  if (!file) throw new HttpError(404, "File not found");
  if (file.scanState !== "CLEARED") throw new HttpError(409, "File has not cleared security scanning");
  await database.sourceFile.update({
    where: { id: file.id },
    data: {
      extractionStatus: input.status,
      extractionError: input.error,
      extractedTextCipher: input.status === "READY" || input.status === "PARTIAL" ? encrypt(input.text) : "",
      searchTokens: input.status === "READY" || input.status === "PARTIAL" ? documentSearchTokens(input.text) : []
    }
  });
  response.status(204).end();
}));

fileRoutes.use(authenticate);

fileRoutes.post("/:sourceId", upload.single("file"), asyncHandler(async (request, response) => {
  const file = request.file;
  if (!file) throw new HttpError(400, "Choose a file to upload");
  if (!acceptedMimeTypes.has(file.mimetype)) throw new HttpError(415, "File type is not supported");
  if (!matchesFileSignature(file.mimetype, file.buffer)) throw new HttpError(415, "File contents do not match a supported file type");
  const source = await database.source.findFirst({
    where: {
      id: request.params.sourceId,
      OR: [
        { createdById: request.userId },
        { investigations: { some: { investigation: { members: { some: { userId: request.userId } } } } } }
      ]
    },
    select: { id: true }
  });
  if (!source) throw new HttpError(404, "Source not found");

  const storageKey = await storePrivateFile(Buffer.from(encrypt(file.buffer.toString("base64")), "utf8"));
  const scan = await scanPrivateFile(file.originalname, file.mimetype, file.buffer);
  let record;
  try {
    record = await database.sourceFile.create({
      data: {
        sourceId: source.id,
        uploaderId: request.userId!,
        storageKey,
        originalNameCipher: encrypt(file.originalname.replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 255)),
        mimeType: file.mimetype,
        sizeBytes: file.size,
        scanState: scan.state,
        scanDetail: scan.detail,
        scannedAt: scan.state === "UNAVAILABLE" ? null : new Date(),
        extractionStatus: !extractableMimeTypes.has(file.mimetype)
          ? "NOT_APPLICABLE"
          : scan.state === "CLEARED"
            ? "QUEUED"
            : scan.state === "REJECTED"
              ? "NOT_APPLICABLE"
              : "WAITING_FOR_SCAN"
      },
      select: {
        id: true, originalNameCipher: true, mimeType: true, sizeBytes: true, createdAt: true,
        scanState: true, scanDetail: true, extractionStatus: true, extractionError: true
      }
    });
  } catch (error) {
    try {
      await deletePrivateFile(storageKey);
    } catch (cleanupError) {
      request.log.error({ cleanupError, sourceId: source.id }, "Failed to remove an orphaned private upload");
    }
    throw error;
  }
  if (record.extractionStatus === "QUEUED") await queueDocumentExtraction(record.id, request);
  const current = await database.sourceFile.findUniqueOrThrow({
    where: { id: record.id },
    select: { extractionStatus: true, extractionError: true }
  });
  response.status(201).json({
    file: {
      id: record.id, originalName: decrypt(record.originalNameCipher),
      mimeType: record.mimeType, sizeBytes: record.sizeBytes, createdAt: record.createdAt,
      scanState: record.scanState, scanDetail: record.scanDetail,
      extractionStatus: current.extractionStatus, extractionError: current.extractionError
    }
  });
}));

fileRoutes.get("/:fileId/extracted-text", asyncHandler(async (request, response) => {
  const file = await database.sourceFile.findUnique({
    where: { id: request.params.fileId },
    include: { source: { select: { id: true, createdById: true, investigations: { select: { investigationId: true } } } } }
  });
  if (!file) throw new HttpError(404, "File not found");
  if (file.source.createdById !== request.userId) {
    const membership = await database.investigationMember.findFirst({
      where: {
        userId: request.userId!,
        investigationId: { in: file.source.investigations.map(({ investigationId }) => investigationId) }
      },
      select: { investigationId: true }
    });
    if (!membership) throw new HttpError(404, "File not found");
  }
  if (file.scanState !== "CLEARED") throw new HttpError(423, "Document text is unavailable until security scanning clears the file");
  response.setHeader("Cache-Control", "private, no-store");
  response.json({
    status: file.extractionStatus,
    error: file.extractionError,
    text: file.extractedTextCipher ? decrypt(file.extractedTextCipher) : ""
  });
}));

fileRoutes.get("/:fileId/content", asyncHandler(async (request, response) => {
  const file = await database.sourceFile.findUnique({
    where: { id: request.params.fileId },
    include: { source: { select: { id: true, createdById: true, investigations: { select: { investigationId: true } } } } }
  });
  if (!file) throw new HttpError(404, "File not found");
  if (file.source.createdById !== request.userId) {
    const membership = await database.investigationMember.findFirst({
      where: {
        userId: request.userId!,
        investigationId: { in: file.source.investigations.map(({ investigationId }) => investigationId) }
      },
      select: { investigationId: true }
    });
    if (!membership) throw new HttpError(404, "File not found");
  }

  if (file.scanState !== "CLEARED") {
    throw new HttpError(423, file.scanState === "REJECTED"
      ? "This file was rejected by malware scanning."
      : file.scanState === "FAILED"
        ? "Malware scanning failed. The file is not available until it can be verified."
        : "Malware scanning is unavailable or pending. The file is not downloadable yet.");
  }

  const plaintext = decrypt((await readPrivateFile(file.storageKey)).toString("utf8"));
  const content = Buffer.from(plaintext, "base64");
  response.setHeader("Content-Type", file.mimeType);
  response.setHeader("Content-Length", content.byteLength);
  const originalName = decrypt(file.originalNameCipher).replace(/["\r\n]/g, "_");
  response.setHeader("Content-Disposition", `attachment; filename="${originalName}"`);
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "private, no-store");
  response.send(content);
}));

fileRoutes.delete("/:fileId", asyncHandler(async (request, response) => {
  const file = await database.sourceFile.findUnique({
    where: { id: request.params.fileId },
    include: { source: { select: { createdById: true, investigations: { select: { investigationId: true } } } } }
  });
  if (!file) throw new HttpError(404, "File not found");
  if (file.source.createdById !== request.userId) {
    const membership = await database.investigationMember.findFirst({
      where: {
        userId: request.userId!,
        investigationId: { in: file.source.investigations.map(({ investigationId }) => investigationId) }
      },
      select: { investigationId: true }
    });
    if (!membership) throw new HttpError(404, "File not found");
  }
  await deletePrivateFile(file.storageKey);
  await database.sourceFile.delete({ where: { id: file.id } });
  response.status(204).end();
}));

fileRoutes.post("/:fileId/rescan", asyncHandler(async (request, response) => {
  const file = await database.sourceFile.findUnique({
    where: { id: request.params.fileId },
    include: { source: { select: { createdById: true, investigations: { select: { investigationId: true } } } } }
  });
  if (!file) throw new HttpError(404, "File not found");
  if (file.source.createdById !== request.userId) {
    const membership = await database.investigationMember.findFirst({
      where: {
        userId: request.userId!,
        investigationId: { in: file.source.investigations.map(({ investigationId }) => investigationId) }
      },
      select: { investigationId: true }
    });
    if (!membership) throw new HttpError(404, "File not found");
  }
  const originalName = decrypt(file.originalNameCipher);
  const plaintext = decrypt((await readPrivateFile(file.storageKey)).toString("utf8"));
  const buffer = Buffer.from(plaintext, "base64");
  const scan = await scanPrivateFile(originalName, file.mimeType, buffer);
  await database.sourceFile.update({
    where: { id: file.id },
    data: {
      scanState: scan.state,
      scanDetail: scan.detail,
      scannedAt: scan.state === "UNAVAILABLE" ? null : new Date(),
      extractionStatus: !extractableMimeTypes.has(file.mimeType)
        ? "NOT_APPLICABLE"
        : scan.state === "CLEARED"
          ? "QUEUED"
          : scan.state === "REJECTED"
            ? "NOT_APPLICABLE"
            : "WAITING_FOR_SCAN",
      extractionError: ""
    }
  });
  if (scan.state === "CLEARED" && extractableMimeTypes.has(file.mimeType)) {
    await queueDocumentExtraction(file.id, request);
  }
  response.json({ scanState: scan.state, scanDetail: scan.detail });
}));
