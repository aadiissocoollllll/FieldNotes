import { Router } from "express";
import { ArticleStatus, MemberRole, SourceStatus, SourceType } from "../generated/prisma/client";
import { z } from "zod";
import { database } from "../config/database";
import { decrypt, encrypt } from "../config/encryption";
import { authenticate } from "../middleware/authenticate";
import { asyncHandler, HttpError } from "../middleware/errors";
import { requireInvestigationAccess } from "../services/access";
import { deletePrivateFile } from "../services/storage";

export const investigationRoutes = Router();
investigationRoutes.use(authenticate);

investigationRoutes.get("/:id/members", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const members = await database.investigationMember.findMany({
    where: { investigationId: request.params.id },
    include: { user: { select: { id: true, name: true, username: true, email: true } } },
    orderBy: { createdAt: "asc" }
  });
  response.json({
    members: members.map(({ user, role, createdAt }) => ({ ...user, role, createdAt }))
  });
}));

investigationRoutes.post("/:id/members", asyncHandler(async (request, response) => {
  const investigation = await database.investigation.findUnique({
    where: { id: request.params.id },
    select: { id: true, ownerId: true }
  });
  if (!investigation || investigation.ownerId !== request.userId) {
    throw new HttpError(404, "Investigation not found");
  }
  const input = z.object({
    email: z.string().email().max(254).transform((value) => value.toLowerCase()),
    role: z.enum(["OWNER", "EDITOR", "CONTRIBUTOR", "READER"]).default("CONTRIBUTOR")
  }).parse(request.body);
  if (input.role === "OWNER") throw new HttpError(400, "Investigation ownership cannot be assigned through membership");
  const user = await database.user.findUnique({
    where: { email: input.email },
    select: { id: true, name: true, username: true, email: true, deletedAt: true }
  });
  if (!user || user.deletedAt) throw new HttpError(404, "No active THANATOS account was found");
  try {
    await database.investigationMember.create({
      data: { investigationId: investigation.id, userId: user.id, role: input.role as MemberRole }
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      throw new HttpError(409, "That account is already a member");
    }
    throw error;
  }
  await database.investigationActivity.create({
    data: { investigationId: investigation.id, actorId: request.userId!, action: "MEMBER_ADDED", detail: user.email }
  });
  response.status(201).json({ member: { ...user, role: input.role, createdAt: new Date() } });
}));

investigationRoutes.patch("/:id/members/:memberId", asyncHandler(async (request, response) => {
  const investigation = await database.investigation.findUnique({
    where: { id: request.params.id },
    select: { id: true, ownerId: true }
  });
  if (!investigation || investigation.ownerId !== request.userId) throw new HttpError(404, "Investigation not found");
  const input = z.object({ role: z.enum(["EDITOR", "CONTRIBUTOR", "READER"]) }).parse(request.body);
  const updated = await database.investigationMember.updateMany({
    where: { investigationId: investigation.id, userId: request.params.memberId, role: { not: MemberRole.OWNER } },
    data: { role: input.role as MemberRole }
  });
  if (!updated.count) throw new HttpError(404, "Member not found");
  await database.investigationActivity.create({
    data: { investigationId: investigation.id, actorId: request.userId!, action: "MEMBER_ROLE_CHANGED", detail: input.role }
  });
  response.status(204).end();
}));

investigationRoutes.delete("/:id/members/:memberId", asyncHandler(async (request, response) => {
  const investigation = await database.investigation.findUnique({
    where: { id: request.params.id },
    select: { id: true, ownerId: true }
  });
  if (!investigation || investigation.ownerId !== request.userId) throw new HttpError(404, "Investigation not found");
  if (request.params.memberId === request.userId) throw new HttpError(400, "Transfer or archive the investigation before removing the owner");
  const removed = await database.investigationMember.deleteMany({
    where: { investigationId: investigation.id, userId: request.params.memberId, role: { not: MemberRole.OWNER } }
  });
  if (!removed.count) throw new HttpError(404, "Member not found");
  await database.investigationActivity.create({
    data: { investigationId: investigation.id, actorId: request.userId!, action: "MEMBER_REMOVED", detail: request.params.memberId }
  });
  response.status(204).end();
}));

investigationRoutes.get("/:id/activity", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const activities = await database.investigationActivity.findMany({
    where: { investigationId: request.params.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { actor: { select: { id: true, name: true, username: true } } }
  });
  response.json({ activities });
}));

investigationRoutes.get("/sources", asyncHandler(async (request, response) => {
  const sources = await database.source.findMany({
    where: {
      investigations: {
        some: { investigation: { members: { some: { userId: request.userId } } } }
      }
    },
    orderBy: { updatedAt: "desc" },
    include: {
      investigations: { include: { investigation: { select: { id: true, titleCipher: true } } } },
      files: {
        select: {
          id: true, originalNameCipher: true, mimeType: true, sizeBytes: true, createdAt: true,
          scanState: true, scanDetail: true, extractionStatus: true, extractionError: true
        }
      }
    }
  });
  response.json({
    sources: sources.map(({ titleCipher, originalUrlCipher, publisherCipher, authorNameCipher, descriptionCipher, investigations, files, ...source }) => ({
      ...source,
      title: decrypt(titleCipher),
      originalUrl: decrypt(originalUrlCipher) || null,
      publisher: decrypt(publisherCipher) || null,
      authorName: decrypt(authorNameCipher) || null,
      description: decrypt(descriptionCipher),
      investigations: investigations.map(({ investigation }) => ({ id: investigation.id, title: decrypt(investigation.titleCipher) })),
      files: files.map(({ originalNameCipher, ...file }) => ({ ...file, originalName: decrypt(originalNameCipher) }))
    }))
  });
}));

investigationRoutes.get("/notes", asyncHandler(async (request, response) => {
  const notes = await database.researchNote.findMany({
    where: { investigation: { members: { some: { userId: request.userId } } } },
    orderBy: { updatedAt: "desc" },
    include: { investigation: { select: { id: true, titleCipher: true } }, author: { select: { id: true, name: true } } }
  });
  response.json({
    notes: notes.map(({ titleCipher, contentCipher, investigation, e2eCiphertext, e2eNonce, e2eAlgorithm, ...note }) => ({
      ...note,
      title: decrypt(titleCipher),
      content: e2eCiphertext ? "" : decrypt(contentCipher),
      e2eCiphertext,
      e2eNonce,
      e2eAlgorithm,
      investigation: { id: investigation.id, title: decrypt(investigation.titleCipher) }
    }))
  });
}));

investigationRoutes.get("/timeline", asyncHandler(async (request, response) => {
  const entries = await database.timelineEntry.findMany({
    where: { investigation: { members: { some: { userId: request.userId } } } },
    orderBy: { occurredAt: "desc" },
    include: { investigation: { select: { id: true, titleCipher: true } }, author: { select: { id: true, name: true } } }
  });
  response.json({
    entries: entries.map(({ titleCipher, descriptionCipher, investigation, ...entry }) => ({
      ...entry,
      title: decrypt(titleCipher),
      description: decrypt(descriptionCipher),
      investigation: { id: investigation.id, title: decrypt(investigation.titleCipher) }
    }))
  });
}));

investigationRoutes.get("/", asyncHandler(async (request, response) => {
  const investigations = await database.investigation.findMany({
    where: { members: { some: { userId: request.userId } } },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { sourceLinks: true, notes: true, articles: true } } }
  });
  response.json({
    investigations: investigations.map(({ titleCipher, descriptionCipher, ...item }) => ({
      ...item,
      title: decrypt(titleCipher),
      description: decrypt(descriptionCipher)
    }))
  });
}));

investigationRoutes.post("/", asyncHandler(async (request, response) => {
  const input = z.object({
    title: z.string().trim().min(3).max(180),
    description: z.string().max(5000).default("")
  }).parse(request.body);
  const investigation = await database.investigation.create({
    data: {
      titleCipher: encrypt(input.title),
      descriptionCipher: encrypt(input.description),
      ownerId: request.userId!,
      members: { create: { userId: request.userId!, role: "OWNER" } }
    }
  });
  response.status(201).json({
    investigation: {
      id: investigation.id, title: input.title, description: input.description,
      status: investigation.status, createdAt: investigation.createdAt, updatedAt: investigation.updatedAt
    }
  });
}));

investigationRoutes.get("/:id", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const investigation = await database.investigation.findUnique({
    where: { id: request.params.id },
    include: {
      _count: { select: { sourceLinks: true, notes: true, articles: true } },
      sourceLinks: {
        include: {
          source: {
            include: {
              files: {
                select: {
                  id: true, originalNameCipher: true, mimeType: true, sizeBytes: true,
                  scanState: true, scanDetail: true, extractionStatus: true, extractionError: true
                }
              }
            }
          }
        },
        orderBy: { addedAt: "desc" }
      },
      notes: { orderBy: { updatedAt: "desc" } },
      timeline: { orderBy: { occurredAt: "desc" } },
      activities: { orderBy: { createdAt: "desc" }, take: 50, include: { actor: { select: { id: true, name: true, username: true } } } },
      members: { include: { user: { select: { id: true, name: true, username: true, email: true } } }, orderBy: { createdAt: "asc" } },
      articles: { select: { id: true, title: true, status: true, updatedAt: true }, orderBy: { updatedAt: "desc" } }
    }
  });
  if (!investigation) throw new HttpError(404, "Investigation not found");
  const {
    sourceLinks, notes: storedNotes, timeline: storedTimeline, articles: _articles,
    titleCipher: _titleCipher, descriptionCipher: _descriptionCipher, ...investigationData
  } = investigation;
  response.json({
    investigation: {
      ...investigationData,
      title: decrypt(investigation.titleCipher),
      description: decrypt(investigation.descriptionCipher),
      timeline: storedTimeline.map(({ titleCipher, descriptionCipher, ...entry }) => ({
        ...entry,
        title: decrypt(titleCipher),
        description: decrypt(descriptionCipher)
      }))
    },
    sources: sourceLinks.map(({ source }) => ({
      ...source,
      title: decrypt(source.titleCipher),
      originalUrl: decrypt(source.originalUrlCipher) || null,
      publisher: decrypt(source.publisherCipher) || null,
      authorName: decrypt(source.authorNameCipher) || null,
      description: decrypt(source.descriptionCipher),
      titleCipher: undefined,
      originalUrlCipher: undefined,
      publisherCipher: undefined,
      authorNameCipher: undefined,
      descriptionCipher: undefined,
      files: source.files.map(({ originalNameCipher, ...file }) => ({ ...file, originalName: decrypt(originalNameCipher) }))
    })),
    notes: storedNotes.map(({ titleCipher, contentCipher, e2eCiphertext, e2eNonce, e2eAlgorithm, ...note }) => ({
      ...note,
      title: decrypt(titleCipher),
      content: e2eCiphertext ? "" : decrypt(contentCipher),
      e2eCiphertext,
      e2eNonce,
      e2eAlgorithm
    }))
  });
}));

investigationRoutes.patch("/:id", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const input = z.object({
    title: z.string().trim().min(3).max(180).optional(),
    description: z.string().max(5000).optional(),
    status: z.enum(["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]).optional()
  }).parse(request.body);
  const investigation = await database.investigation.update({
    where: { id: request.params.id },
    data: {
      titleCipher: input.title === undefined ? undefined : encrypt(input.title),
      descriptionCipher: input.description === undefined ? undefined : encrypt(input.description),
      status: input.status
    }
  });
  response.json({
    investigation: {
      ...investigation,
      title: decrypt(investigation.titleCipher),
      description: decrypt(investigation.descriptionCipher),
      titleCipher: undefined,
      descriptionCipher: undefined
    }
  });
}));

investigationRoutes.delete("/:id", asyncHandler(async (request, response) => {
  const investigation = await database.investigation.findUnique({
    where: { id: request.params.id },
    select: { id: true, ownerId: true, sourceLinks: { select: { sourceId: true } } }
  });
  if (!investigation || investigation.ownerId !== request.userId) {
    throw new HttpError(404, "Investigation not found");
  }
  const sourceIds = investigation.sourceLinks.map(({ sourceId }) => sourceId);
  const privateSources = sourceIds.length
    ? await database.source.findMany({
      where: {
        id: { in: sourceIds },
        createdById: request.userId,
        investigations: { every: { investigationId: request.params.id } },
        articleReferences: { none: { article: { status: ArticleStatus.PUBLISHED } } }
      },
      select: { id: true }
    })
    : [];
  const privateSourceIds = privateSources.map(({ id }) => id);
  const files = privateSourceIds.length
    ? await database.sourceFile.findMany({
      where: { sourceId: { in: privateSourceIds } },
      select: { storageKey: true }
    })
    : [];
  for (const file of files) await deletePrivateFile(file.storageKey);
  await database.$transaction(async (transaction) => {
    if (privateSourceIds.length) {
      await transaction.sourceFile.deleteMany({ where: { sourceId: { in: privateSourceIds } } });
      await transaction.source.deleteMany({ where: { id: { in: privateSourceIds } } });
    }
    await transaction.investigation.delete({ where: { id: investigation.id } });
  });
  response.status(204).end();
}));

investigationRoutes.post("/:id/sources", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const input = z.object({
    title: z.string().trim().min(1).max(240),
    type: z.nativeEnum(SourceType).default(SourceType.OTHER),
    status: z.nativeEnum(SourceStatus).default(SourceStatus.UNREVIEWED),
    originalUrl: z.string().url().max(2048).optional().or(z.literal("")),
    publisher: z.string().max(200).optional(),
    authorName: z.string().max(200).optional(),
    description: z.string().max(20_000).default("")
  }).parse(request.body);
  const { title, type, status, originalUrl, publisher, authorName, description } = input;
  const source = await database.source.create({
    data: {
      titleCipher: encrypt(title),
      type,
      status,
      originalUrlCipher: encrypt(originalUrl || ""),
      publisherCipher: encrypt(publisher || ""),
      authorNameCipher: encrypt(authorName || ""),
      createdById: request.userId!,
      descriptionCipher: encrypt(description),
      investigations: { create: { investigationId: request.params.id } }
    }
  });
  await database.investigationActivity.create({
    data: { investigationId: request.params.id, actorId: request.userId!, action: "SOURCE_ADDED", detail: title }
  });
  response.status(201).json({
    source: {
      id: source.id, title, type: source.type, status: source.status,
      originalUrl: originalUrl || null, publisher: publisher || null,
      authorName: authorName || null, description, createdAt: source.createdAt
    }
  });
}));

investigationRoutes.post("/:id/notes", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const input = z.object({
    title: z.string().trim().min(1).max(180),
    content: z.string().max(50_000).optional(),
    e2eCiphertext: z.string().max(200_000).optional(),
    e2eNonce: z.string().max(128).optional(),
    e2eAlgorithm: z.literal("AES-GCM").optional()
  }).parse(request.body);
  if (!input.content && !input.e2eCiphertext) throw new HttpError(400, "Provide note content");
  if (input.e2eCiphertext && (!input.e2eNonce || input.e2eAlgorithm !== "AES-GCM")) {
    throw new HttpError(400, "Encrypted note metadata is incomplete");
  }
  const note = await database.researchNote.create({
    data: {
      investigationId: request.params.id,
      authorId: request.userId!,
      titleCipher: encrypt(input.title),
      contentCipher: encrypt(input.content || ""),
      e2eCiphertext: input.e2eCiphertext || "",
      e2eNonce: input.e2eNonce || "",
      e2eAlgorithm: input.e2eAlgorithm || ""
    }
  });
  await database.investigationActivity.create({
    data: { investigationId: request.params.id, actorId: request.userId!, action: "NOTE_ADDED", detail: input.title }
  });
  response.status(201).json({
    note: {
      id: note.id,
      title: input.title,
      content: input.e2eCiphertext ? "" : input.content,
      e2eCiphertext: note.e2eCiphertext,
      e2eNonce: note.e2eNonce,
      e2eAlgorithm: note.e2eAlgorithm,
      updatedAt: note.updatedAt
    }
  });
}));

investigationRoutes.patch("/:id/notes/:noteId", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const note = await database.researchNote.findFirst({
    where: { id: request.params.noteId, investigationId: request.params.id, authorId: request.userId },
    select: { id: true }
  });
  if (!note) throw new HttpError(404, "Research note not found");
  const input = z.object({
    title: z.string().trim().min(1).max(180).optional(),
    content: z.string().min(1).max(50_000).optional(),
    e2eCiphertext: z.string().max(200_000).optional(),
    e2eNonce: z.string().max(128).optional(),
    e2eAlgorithm: z.literal("AES-GCM").optional()
  }).refine((value) => value.title !== undefined || value.content !== undefined || value.e2eCiphertext !== undefined, "Provide a title or note body").parse(request.body);
  if (input.e2eCiphertext && (!input.e2eNonce || input.e2eAlgorithm !== "AES-GCM")) {
    throw new HttpError(400, "Encrypted note metadata is incomplete");
  }
  const updated = await database.researchNote.update({
    where: { id: note.id },
    data: {
      titleCipher: input.title === undefined ? undefined : encrypt(input.title),
      contentCipher: input.e2eCiphertext ? "" : (input.content === undefined ? undefined : encrypt(input.content)),
      e2eCiphertext: input.e2eCiphertext,
      e2eNonce: input.e2eNonce,
      e2eAlgorithm: input.e2eAlgorithm
    }
  });
  response.json({
    note: {
      id: updated.id,
      title: decrypt(updated.titleCipher),
      content: updated.e2eCiphertext ? "" : decrypt(updated.contentCipher),
      e2eCiphertext: updated.e2eCiphertext,
      e2eNonce: updated.e2eNonce,
      e2eAlgorithm: updated.e2eAlgorithm,
      updatedAt: updated.updatedAt
    }
  });
}));

investigationRoutes.delete("/:id/notes/:noteId", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const removed = await database.researchNote.deleteMany({
    where: { id: request.params.noteId, investigationId: request.params.id, authorId: request.userId }
  });
  if (removed.count !== 1) throw new HttpError(404, "Research note not found");
  response.status(204).end();
}));

investigationRoutes.post("/:id/timeline", asyncHandler(async (request, response) => {
  await requireInvestigationAccess(request.userId!, request.params.id);
  const input = z.object({
    title: z.string().trim().min(1).max(180),
    description: z.string().max(5000).default(""),
    occurredAt: z.coerce.date(),
    datePrecision: z.enum(["DAY", "MONTH", "YEAR", "APPROXIMATE"]).default("DAY")
  }).parse(request.body);
  const entry = await database.timelineEntry.create({
    data: {
      titleCipher: encrypt(input.title),
      descriptionCipher: encrypt(input.description),
      occurredAt: input.occurredAt,
      datePrecision: input.datePrecision,
      investigationId: request.params.id,
      authorId: request.userId!
    }
  });
  await database.investigationActivity.create({
    data: { investigationId: request.params.id, actorId: request.userId!, action: "TIMELINE_EVENT_ADDED", detail: input.title }
  });
  response.status(201).json({
    entry: {
      id: entry.id, title: input.title, description: input.description,
      occurredAt: entry.occurredAt, datePrecision: entry.datePrecision
    }
  });
}));
