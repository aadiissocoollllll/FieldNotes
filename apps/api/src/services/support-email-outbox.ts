import { SupportTicketEmailKind, SupportTicketEmailStatus } from "../generated/prisma/client";
import { database } from "../config/database";
import { decrypt } from "../config/encryption";
import { env } from "../config/env";
import { isEmailDeliveryConfigured, sendSupportTicketEmail } from "./auth-email";

function isSupportMailboxEmail(kind: SupportTicketEmailKind): boolean {
  return kind === SupportTicketEmailKind.SUPPORT_TICKET_RECEIVED ||
    kind === SupportTicketEmailKind.REQUESTER_REPLIED;
}

function canDeliver(kind: SupportTicketEmailKind): boolean {
  return isEmailDeliveryConfigured() && (!isSupportMailboxEmail(kind) || Boolean(env.SUPPORT_EMAIL));
}

export async function processSupportEmailOutbox(limit = 10): Promise<{
  processed: number;
  sent: number;
  retrying: number;
  failed: number;
  failures: { notificationId: string; errorName: string }[];
}> {
  await database.supportTicketEmail.updateMany({
    where: {
      status: SupportTicketEmailStatus.PROCESSING,
      processingStartedAt: { lt: new Date(Date.now() - 10 * 60_000) }
    },
    data: {
      status: SupportTicketEmailStatus.PENDING,
      processingStartedAt: null,
      nextAttemptAt: new Date(),
      lastError: "Delivery worker stopped before recording an outcome."
    }
  });

  if (isEmailDeliveryConfigured()) {
    await database.supportTicketEmail.updateMany({
      where: {
        status: SupportTicketEmailStatus.BLOCKED,
        ...(env.SUPPORT_EMAIL
          ? {}
          : {
              kind: {
                notIn: [
                  SupportTicketEmailKind.SUPPORT_TICKET_RECEIVED,
                  SupportTicketEmailKind.REQUESTER_REPLIED
                ]
              }
            })
      },
      data: {
        status: SupportTicketEmailStatus.PENDING,
        processingStartedAt: null,
        lastError: "",
        nextAttemptAt: new Date()
      }
    });
  }

  const notifications = await database.supportTicketEmail.findMany({
    where: {
      status: SupportTicketEmailStatus.PENDING,
      nextAttemptAt: { lte: new Date() }
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: Math.max(1, Math.min(limit, 50)),
    include: {
      ticket: {
        include: {
          requester: { select: { name: true, email: true } }
        }
      },
      message: { include: { author: { select: { name: true } } } }
    }
  });

  let sent = 0;
  let retrying = 0;
  let failed = 0;
  const failures: { notificationId: string; errorName: string }[] = [];

  for (const notification of notifications) {
    if (!canDeliver(notification.kind)) {
      await database.supportTicketEmail.updateMany({
        where: { id: notification.id, status: SupportTicketEmailStatus.PENDING },
        data: {
          status: SupportTicketEmailStatus.BLOCKED,
          processingStartedAt: null,
          lastError: isEmailDeliveryConfigured()
            ? "SUPPORT_EMAIL is not configured."
            : "Transactional email delivery is not configured."
        }
      });
      continue;
    }

    const claimed = await database.supportTicketEmail.updateMany({
      where: { id: notification.id, status: SupportTicketEmailStatus.PENDING },
      data: { status: SupportTicketEmailStatus.PROCESSING, processingStartedAt: new Date() }
    });
    if (claimed.count === 0) continue;

    try {
      const message = notification.message;
      const requesterMessage = notification.kind === SupportTicketEmailKind.SUPPORT_TICKET_RECEIVED ||
        notification.kind === SupportTicketEmailKind.REQUESTER_REPLIED;
      const recipient = requesterMessage ? env.SUPPORT_EMAIL : notification.ticket.requester.email;
      const details = {
        kind: notification.kind,
        reference: notification.ticket.reference,
        category: notification.ticket.category,
        subject: decrypt(notification.ticket.subjectCipher),
        requesterName: notification.ticket.requester.name,
        requesterEmail: notification.ticket.requester.email,
        message: message ? decrypt(message.bodyCipher) : "",
        actorName: message?.author.name || "THANATOS Support",
        status: notification.ticketStatus ?? notification.ticket.status,
        ticketUrl: new URL(
          `/support/tickets/${notification.ticket.id}`,
          env.WEB_ORIGIN || "http://localhost:3000"
        ).toString()
      } as const;

      await sendSupportTicketEmail(recipient, details);
      await database.supportTicketEmail.update({
        where: { id: notification.id },
        data: {
          status: SupportTicketEmailStatus.SENT,
          attempts: { increment: 1 },
          processingStartedAt: null,
          sentAt: new Date(),
          lastError: ""
        }
      });
      sent += 1;
    } catch (error) {
      const attempts = notification.attempts + 1;
      const terminal = attempts >= 5;
      const errorName = error instanceof Error ? error.name : "UnknownError";
      await database.supportTicketEmail.update({
        where: { id: notification.id },
        data: {
          status: terminal ? SupportTicketEmailStatus.FAILED : SupportTicketEmailStatus.PENDING,
          attempts,
          processingStartedAt: null,
          nextAttemptAt: new Date(Date.now() + Math.min(15 * 60_000, 30_000 * 2 ** (attempts - 1))),
          lastError: `Email delivery failed (${errorName}).`
        }
      });
      failures.push({ notificationId: notification.id, errorName });
      if (terminal) failed += 1;
      else retrying += 1;
    }
  }

  return { processed: sent + retrying + failed, sent, retrying, failed, failures };
}
