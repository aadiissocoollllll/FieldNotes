import { randomBytes } from "node:crypto";
import {
  SupportMessageAuthorRole,
  SupportTicketCategory,
  SupportTicketEmailKind,
  SupportTicketEmailStatus,
  SupportTicketStatus,
  type Prisma
} from "../generated/prisma/client";
import { Router } from "express";
import { z } from "zod";
import { database } from "../config/database";
import { decrypt, encrypt } from "../config/encryption";
import { env } from "../config/env";
import { authRateLimit } from "../config/auth-rate-limit";
import { authenticate } from "../middleware/authenticate";
import { asyncHandler, HttpError } from "../middleware/errors";
import { processSupportEmailOutbox } from "../services/support-email-outbox";

export const supportRoutes = Router();

const ticketIdSchema = z.string().uuid();
const supportStaffEmails = new Set(
  env.SUPPORT_STAFF_EMAILS.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean)
);

function isSupportMailboxEmail(kind: SupportTicketEmailKind): boolean {
  return kind === SupportTicketEmailKind.SUPPORT_TICKET_RECEIVED ||
    kind === SupportTicketEmailKind.REQUESTER_REPLIED;
}

function emailState(kind: SupportTicketEmailKind): {
  status: SupportTicketEmailStatus;
  lastError: string;
} {
  if (isSupportMailboxEmail(kind) && !env.SUPPORT_EMAIL) {
    return { status: SupportTicketEmailStatus.BLOCKED, lastError: "SUPPORT_EMAIL is not configured." };
  }
  if (env.RESEND_API_KEY ? !env.SMTP_FROM : !(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD && env.SMTP_FROM)) {
    return { status: SupportTicketEmailStatus.BLOCKED, lastError: "Transactional email delivery is not configured." };
  }
  return { status: SupportTicketEmailStatus.PENDING, lastError: "" };
}

async function addEmailNotifications(
  transaction: Prisma.TransactionClient,
  ticketId: string,
  messageId: string | null,
  kinds: SupportTicketEmailKind[],
  ticketStatus: SupportTicketStatus
): Promise<void> {
  await transaction.supportTicketEmail.createMany({
    data: kinds.map((kind) => ({
      ticketId,
      messageId,
      kind,
      ticketStatus,
      ...emailState(kind)
    }))
  });
}

async function getCurrentUser(userId: string) {
  const user = await database.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, username: true, emailVerified: true }
  });
  if (!user) throw new HttpError(401, "Authentication required");
  return user;
}

function isSupportAgent(email: string): boolean {
  return supportStaffEmails.has(email.trim().toLowerCase());
}

function makeReference(): string {
  return `TH-${randomBytes(6).toString("hex").toUpperCase()}`;
}

function serializeTicket(ticket: {
  id: string;
  reference: string;
  category: string;
  subjectCipher: string;
  status: SupportTicketStatus;
  createdAt: Date;
  updatedAt: Date;
  closedAt: Date | null;
  requester: { id: string; name: string; username: string; email: string };
  messages?: {
    id: string;
    authorId: string;
    authorRole: SupportMessageAuthorRole;
    bodyCipher: string;
    createdAt: Date;
    author: { name: string };
  }[];
  emailNotifications?: {
    id: string;
    kind: SupportTicketEmailKind;
    status: SupportTicketEmailStatus;
    sentAt: Date | null;
    lastError: string;
    createdAt: Date;
  }[];
}, supportAgent: boolean) {
  return {
    id: ticket.id,
    reference: ticket.reference,
    category: ticket.category,
    subject: decrypt(ticket.subjectCipher),
    status: ticket.status,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    closedAt: ticket.closedAt,
    requester: {
      id: ticket.requester.id,
      name: ticket.requester.name,
      username: ticket.requester.username,
      ...(supportAgent ? { email: ticket.requester.email } : {})
    },
    ...(ticket.messages ? {
      messages: ticket.messages.map((message) => ({
        id: message.id,
        authorId: message.authorId,
        authorRole: message.authorRole,
        authorName: message.author.name,
        body: decrypt(message.bodyCipher),
        createdAt: message.createdAt
      }))
    } : {}),
    emailNotifications: (ticket.emailNotifications ?? []).map((notification) => ({
      id: notification.id,
      kind: notification.kind,
      status: notification.status,
      sentAt: notification.sentAt,
      lastError: notification.lastError,
      createdAt: notification.createdAt
    }))
  };
}

supportRoutes.post("/internal/email-outbox/process", asyncHandler(async (request, response) => {
  const secret = request.get("x-thanatos-job-secret");
  if (!secret || secret !== env.JWT_SECRET) throw new HttpError(403, "Invalid job secret");
  const result = await processSupportEmailOutbox();
  for (const failure of result.failures) {
    request.log.error({
      notificationId: failure.notificationId,
      errorName: failure.errorName
    }, "Support ticket email delivery failed");
  }
  response.json({
    processed: result.processed,
    sent: result.sent,
    retrying: result.retrying,
    failed: result.failed
  });
}));

supportRoutes.get("/tickets", authenticate, asyncHandler(async (request, response) => {
  const user = await getCurrentUser(request.userId!);
  const agent = isSupportAgent(user.email);
  const input = z.object({
    status: z.nativeEnum(SupportTicketStatus).optional(),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20)
  }).parse(request.query);
  const where = {
    ...(agent ? {} : { requesterId: user.id }),
    ...(input.status ? { status: input.status } : {})
  };
  const [tickets, total] = await Promise.all([
    database.supportTicket.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      include: {
        requester: { select: { id: true, name: true, username: true, email: true } },
        emailNotifications: {
          orderBy: { createdAt: "desc" },
          take: 4,
          select: { id: true, kind: true, status: true, sentAt: true, lastError: true, createdAt: true }
        },
        _count: { select: { messages: true } }
      }
    }),
    database.supportTicket.count({ where })
  ]);
  response.json({
    tickets: tickets.map((ticket) => ({
      ...serializeTicket(ticket, agent),
      messageCount: ticket._count.messages
    })),
    supportAgent: agent,
    supportAvailable: supportStaffEmails.size > 0,
    pagination: {
      page: input.page,
      pageSize: input.pageSize,
      total,
      totalPages: Math.ceil(total / input.pageSize)
    }
  });
}));

supportRoutes.post(
  "/tickets",
  authenticate,
  authRateLimit("support-ticket-create", 5, 60 * 60),
  asyncHandler(async (request, response) => {
    const input = z.object({
      category: z.nativeEnum(SupportTicketCategory),
      subject: z.string().trim().min(5).max(160),
      message: z.string().trim().min(10).max(5_000)
    }).parse(request.body);
    const user = await getCurrentUser(request.userId!);
    if (!user.emailVerified) throw new HttpError(403, "Verify your email before opening a support ticket");

    const { ticket, notifications } = await database.$transaction(async (transaction) => {
      const ticket = await transaction.supportTicket.create({
        data: {
          reference: makeReference(),
          requesterId: user.id,
          category: input.category,
          subjectCipher: encrypt(input.subject)
        }
      });
      const message = await transaction.supportTicketMessage.create({
        data: {
          ticketId: ticket.id,
          authorId: user.id,
          authorRole: SupportMessageAuthorRole.REQUESTER,
          bodyCipher: encrypt(input.message)
        }
      });
      const kinds = [
        SupportTicketEmailKind.REQUESTER_TICKET_RECEIVED,
        SupportTicketEmailKind.SUPPORT_TICKET_RECEIVED
      ];
      await addEmailNotifications(transaction, ticket.id, message.id, kinds, SupportTicketStatus.OPEN);
      const notifications = await transaction.supportTicketEmail.findMany({
        where: { ticketId: ticket.id },
        orderBy: { createdAt: "asc" },
        select: { id: true, kind: true, status: true, sentAt: true, lastError: true, createdAt: true }
      });
      return { ticket, notifications };
    });
    response.status(201).json({
      ticket: serializeTicket({
        ...ticket,
        requester: { id: user.id, name: user.name, username: user.username, email: user.email },
        emailNotifications: notifications
      }, false),
      supportAgent: false,
      supportAvailable: supportStaffEmails.size > 0
    });
  })
);

supportRoutes.get("/tickets/:ticketId", authenticate, asyncHandler(async (request, response) => {
  const id = ticketIdSchema.parse(request.params.ticketId);
  const user = await getCurrentUser(request.userId!);
  const agent = isSupportAgent(user.email);
  const ticket = await database.supportTicket.findFirst({
    where: { id, ...(agent ? {} : { requesterId: user.id }) },
    include: {
      requester: { select: { id: true, name: true, username: true, email: true } },
      messages: {
        include: { author: { select: { name: true } } },
        orderBy: { createdAt: "asc" }
      },
      emailNotifications: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, kind: true, status: true, sentAt: true, lastError: true, createdAt: true }
      }
    }
  });
  if (!ticket) throw new HttpError(404, "Support ticket not found");
  response.json({
    ticket: serializeTicket(ticket, agent),
    supportAgent: agent,
    supportAvailable: supportStaffEmails.size > 0
  });
}));

supportRoutes.post(
  "/tickets/:ticketId/messages",
  authenticate,
  authRateLimit("support-ticket-reply", 20, 60 * 60),
  asyncHandler(async (request, response) => {
    const id = ticketIdSchema.parse(request.params.ticketId);
    const input = z.object({ message: z.string().trim().min(1).max(5_000) }).parse(request.body);
    const user = await getCurrentUser(request.userId!);
    const agent = isSupportAgent(user.email);

    const result = await database.$transaction(async (transaction) => {
      const ticket = await transaction.supportTicket.findFirst({
        where: { id, ...(agent ? {} : { requesterId: user.id }) },
        select: { id: true, status: true }
      });
      if (!ticket) throw new HttpError(404, "Support ticket not found");
      if (ticket.status === SupportTicketStatus.CLOSED) {
        throw new HttpError(409, "This ticket is closed. Open a new ticket to continue.");
      }
      const message = await transaction.supportTicketMessage.create({
        data: {
          ticketId: ticket.id,
          authorId: user.id,
          authorRole: agent ? SupportMessageAuthorRole.SUPPORT : SupportMessageAuthorRole.REQUESTER,
          bodyCipher: encrypt(input.message)
        }
      });
      const status = agent ? SupportTicketStatus.WAITING_ON_USER : SupportTicketStatus.OPEN;
      await transaction.supportTicket.update({
        where: { id: ticket.id },
        data: { status, closedAt: null }
      });
      const kind = agent
        ? SupportTicketEmailKind.SUPPORT_REPLIED
        : SupportTicketEmailKind.REQUESTER_REPLIED;
      await addEmailNotifications(transaction, ticket.id, message.id, [kind], status);
      return { ticketId: ticket.id, status };
    });
    response.status(201).json({
      ticketId: result.ticketId,
      status: result.status,
      message: "Reply added."
    });
  })
);

supportRoutes.patch("/tickets/:ticketId/status", authenticate, asyncHandler(async (request, response) => {
  const id = ticketIdSchema.parse(request.params.ticketId);
  const user = await getCurrentUser(request.userId!);
  if (!isSupportAgent(user.email)) throw new HttpError(404, "Support ticket not found");
  const input = z.object({ status: z.nativeEnum(SupportTicketStatus) }).parse(request.body);

  const ticket = await database.$transaction(async (transaction) => {
    const existing = await transaction.supportTicket.findUnique({
      where: { id },
      select: { id: true, status: true }
    });
    if (!existing) throw new HttpError(404, "Support ticket not found");
    if (existing.status === input.status) throw new HttpError(409, "Ticket already has that status");
    const updated = await transaction.supportTicket.update({
      where: { id },
      data: {
        status: input.status,
        closedAt: input.status === SupportTicketStatus.CLOSED ? new Date() : null
      },
      include: {
        requester: { select: { id: true, name: true, username: true, email: true } }
      }
    });
    await addEmailNotifications(
      transaction,
      id,
      null,
      [SupportTicketEmailKind.REQUESTER_STATUS_CHANGED],
      updated.status
    );
    return updated;
  });
  response.json({
    ticket: serializeTicket(ticket, true),
    supportAgent: true,
    supportAvailable: supportStaffEmails.size > 0
  });
}));
