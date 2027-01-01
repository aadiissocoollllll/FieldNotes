import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env";

type EmailTemplate = { subject: string; text: string; html: string };

let transporter: Transporter | undefined;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]!);
}

function actionUrl(path: string, token: string): string {
  const url = new URL(path, env.WEB_ORIGIN);
  url.searchParams.set("token", token);
  return url.toString();
}

function emailLayout(title: string, body: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>@media(max-width:600px){.container{padding:24px!important}.button{display:block!important}}</style></head><body style="margin:0;background:#f3f3f0;color:#171717;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:48px 16px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" class="container" style="width:100%;max-width:600px;margin:auto;background:#ffffff;border:1px solid #e7e7e4;padding:40px"><tr><td><div style="font-size:12px;font-weight:700;letter-spacing:.12em;color:#263e52">THANATOS</div><h1 style="margin:28px 0 18px;font-family:Georgia,serif;font-size:34px;line-height:1.05">${escapeHtml(title)}</h1><div style="font-size:15px;line-height:1.65">${body}</div><hr style="border:0;border-top:1px solid #e7e7e4;margin:32px 0 18px"><p style="font-size:11px;color:#666666">Research privately. Publish transparently.</p></td></tr></table></td></tr></table><style>.button{display:inline-block;margin:8px 0;padding:12px 18px;background:#263e52;color:#ffffff!important;text-decoration:none}</style></body></html>`;
}

function createTransport(): Transporter {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.SMTP_FROM) {
    throw new Error("SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM must be configured");
  }
  return nodemailer.createTransport({
    pool: true,
    maxConnections: 2,
    maxMessages: 100,
    rateDelta: 1000,
    rateLimit: 5,
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    requireTLS: env.SMTP_PORT === 587,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    tls: { minVersion: "TLSv1.2" }
  });
}

function getTransport(): Transporter {
  transporter ??= createTransport();
  return transporter;
}

export function verificationEmailTemplate(name: string, url: string): EmailTemplate {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  return {
    subject: "Verify your THANATOS email",
    text: `Hello ${name},\n\nVerify your email address to finish creating your THANATOS account:\n${url}\n\nThis link expires in 30 minutes and can only be used once. If you did not create this account, you can ignore this email.`,
    html: emailLayout("Verify your THANATOS email", `<p>Hello ${safeName},</p><p>Verify your email address to finish creating your THANATOS account.</p><p><a class="button" href="${safeUrl}">Verify email address</a></p><p>This link expires in 30 minutes and can only be used once. If you did not create this account, you can ignore this email.</p>`)
  };
}

export function passwordResetEmailTemplate(name: string, url: string): EmailTemplate {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  return {
    subject: "Reset your THANATOS password",
    text: `Hello ${name},\n\nUse this link to reset your THANATOS password:\n${url}\n\nThis link expires in 30 minutes and can only be used once. If you did not request a reset, you can ignore this email.`,
    html: emailLayout("Reset your THANATOS password", `<p>Hello ${safeName},</p><p>Use the link below to reset your THANATOS password.</p><p><a class="button" href="${safeUrl}">Reset password</a></p><p>This link expires in 30 minutes and can only be used once. If you did not request a reset, you can ignore this email.</p>`)
  };
}

async function send(to: string, template: EmailTemplate): Promise<void> {
  if (env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json"
      },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        from: (env.SMTP_FROM.trim() && !/@(gmail|googlemail)\.com$/i.test(env.SMTP_FROM.trim())) ? `${env.EMAIL_FROM_NAME} <${env.SMTP_FROM.trim()}>` : `${env.EMAIL_FROM_NAME} <onboarding@resend.dev>`,
        to: [to],
        subject: template.subject,
        text: template.text,
        html: template.html
      })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Resend delivery failed (${response.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`);
    }
    return;
  }
  await getTransport().sendMail({
    from: `${env.EMAIL_FROM_NAME} <${env.SMTP_FROM}>`,
    to,
    subject: template.subject,
    text: template.text,
    html: template.html
  });
}

export async function sendSmtpSmokeEmail(): Promise<void> {
  if (!env.RESEND_API_KEY) await getTransport().verify();
  await send(env.SMTP_FROM, {
    subject: "THANATOS SMTP delivery test",
    text: "This is a delivery test for the THANATOS transactional email configuration.",
    html: "<p>This is a delivery test for the THANATOS transactional email configuration.</p>"
  });
}

export async function sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
  await send(email, verificationEmailTemplate(name, actionUrl("/verify-email", token)));
}

export async function sendEmailChangeEmail(email: string, name: string, token: string): Promise<void> {
  const url = actionUrl("/verify-email", token);
  await send(email, {
    subject: "Confirm your new THANATOS email",
    text: `Hello ${name},\n\nConfirm this email address to change the address associated with your THANATOS account:\n${url}\n\nThis link expires in 30 minutes and can only be used once. If you did not request this change, ignore this email.`,
    html: emailLayout("Confirm your new THANATOS email", `<p>Hello ${escapeHtml(name)},</p><p>Confirm this email address to change the address associated with your THANATOS account.</p><p><a class="button" href="${escapeHtml(url)}">Confirm email address</a></p><p>This link expires in 30 minutes and can only be used once.</p>`)
  });
}

export async function sendPasswordResetEmail(email: string, name: string, token: string): Promise<void> {
  await send(email, passwordResetEmailTemplate(name, actionUrl("/reset-password", token)));
}

export function passwordChangedEmailTemplate(name: string): EmailTemplate {
  const safeName = escapeHtml(name);
  return {
    subject: "Your THANATOS password changed",
    text: `Hello ${name},\n\nThe password for your THANATOS account was changed. If you did not make this change, use the account recovery flow immediately.`,
    html: emailLayout("Password changed", `<p>Hello ${safeName},</p><p>The password for your THANATOS account was changed.</p><p>If you did not make this change, use the account recovery flow immediately.</p>`)
  };
}

export async function sendPasswordChangedEmail(email: string, name: string): Promise<void> {
  await send(email, passwordChangedEmailTemplate(name));
}

export async function sendEditorialEmail(email: string, subject: string, message: string, url: string): Promise<void> {
  const safeMessage = escapeHtml(message);
  const safeUrl = escapeHtml(url);
  await send(email, {
    subject,
    text: `${message}\n\nOpen THANATOS: ${url}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;color:#171717"><p>${safeMessage}</p><p><a href="${safeUrl}">Open THANATOS</a></p></div>`
  });
}

export type SupportEmailKind =
  | "REQUESTER_TICKET_RECEIVED"
  | "SUPPORT_TICKET_RECEIVED"
  | "REQUESTER_REPLIED"
  | "SUPPORT_REPLIED"
  | "REQUESTER_STATUS_CHANGED";

export type SupportTicketEmailDetails = {
  kind: SupportEmailKind;
  reference: string;
  category: string;
  subject: string;
  requesterName: string;
  requesterEmail: string;
  message: string;
  actorName: string;
  status: string;
  ticketUrl: string;
};

export function isEmailDeliveryConfigured(): boolean {
  if (env.RESEND_API_KEY) return true;
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD && env.SMTP_FROM);
}

export function supportTicketEmailTemplate(details: SupportTicketEmailDetails): EmailTemplate {
  const normalizedSubject = details.subject.replace(/[\r\n]+/g, " ").trim();
  const subject = `[${details.reference}] ${normalizedSubject}`;
  const isInternal = details.kind === "SUPPORT_TICKET_RECEIVED" || details.kind === "REQUESTER_REPLIED";
  const title = details.kind === "REQUESTER_TICKET_RECEIVED"
    ? "We received your support request"
    : details.kind === "SUPPORT_TICKET_RECEIVED"
      ? "A support request needs attention"
      : details.kind === "REQUESTER_REPLIED"
        ? "A requester replied"
        : details.kind === "SUPPORT_REPLIED"
          ? "Support replied to your request"
          : "Your support request was updated";
  const messageText = details.message.trim();
  const safeMessage = escapeHtml(messageText).replace(/\r?\n/g, "<br>");
  const safeSubject = escapeHtml(normalizedSubject);
  const safeReference = escapeHtml(details.reference);
  const safeCategory = escapeHtml(details.category.replaceAll("_", " ").toLowerCase());
  const safeStatus = escapeHtml(details.status.replaceAll("_", " ").toLowerCase());
  const safeActor = escapeHtml(details.actorName);
  const safeRequester = escapeHtml(details.requesterName);
  const safeRequesterEmail = escapeHtml(details.requesterEmail);
  const safeUrl = escapeHtml(details.ticketUrl);
  const internalDetails = isInternal
    ? `<p><strong>Requester:</strong> ${safeRequester} &lt;${safeRequesterEmail}&gt;</p>`
    : "";
  const messageBlock = messageText
    ? `<h2 style="font-size:16px">Latest message</h2><p>${safeMessage}</p>`
    : "";
  const text = [
    title,
    `Ticket: ${details.reference}`,
    `Subject: ${normalizedSubject}`,
    `Category: ${details.category.replaceAll("_", " ").toLowerCase()}`,
    `Status: ${details.status.replaceAll("_", " ").toLowerCase()}`,
    isInternal ? `Requester: ${details.requesterName} <${details.requesterEmail}>` : "",
    details.actorName ? `Update from: ${details.actorName}` : "",
    messageText ? `\n${messageText}` : "",
    `\nOpen ticket: ${details.ticketUrl}`
  ].filter(Boolean).join("\n");

  return {
    subject: `${title} · ${subject}`,
    text,
    html: emailLayout(title, `<p>Ticket <strong>${safeReference}</strong> · ${safeCategory} · ${safeStatus}</p><p><strong>${safeSubject}</strong></p>${internalDetails}<p>Update from ${safeActor || "THANATOS"}.</p>${messageBlock}<p><a class="button" href="${safeUrl}">Open support ticket</a></p>`)
  };
}

export async function sendSupportTicketEmail(
  email: string,
  details: SupportTicketEmailDetails
): Promise<void> {
  await send(email, supportTicketEmailTemplate(details));
}
