import "server-only";
import nodemailer from "nodemailer";

export function escapeHtml(s: string): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

let transporter: nodemailer.Transporter | null = null;

function getTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    });
  }
  return transporter;
}

export async function sendMail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<boolean> {
  const t = getTransport();
  if (!t) {
    console.info(`[email] SMTP not configured — would send to ${opts.to}: ${opts.subject}`);
    return false;
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM || "no-reply@janlunarindustries.com", ...opts });
    return true;
  } catch (e) {
    console.error("[email] send failed", e);
    return false;
  }
}

export function inquiryEmail(rows: [string, string | null | undefined][], title: string, adminUrl: string) {
  const htmlRows = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#666;vertical-align:top">${escapeHtml(k)}</td><td style="padding:6px 12px;white-space:pre-wrap">${escapeHtml(String(v))}</td></tr>`)
    .join("");
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px">
    <div style="background:#0e0f12;padding:16px 20px"><span style="color:#f26b1d;font-weight:700;font-size:18px">JANLUNAR</span><span style="color:#fff;font-size:18px"> INDUSTRIES</span></div>
    <h2 style="color:#0e0f12">${escapeHtml(title)}</h2>
    <table style="border-collapse:collapse;font-size:14px">${htmlRows}</table>
    <p><a href="${escapeHtml(adminUrl)}" style="background:#f26b1d;color:#fff;padding:10px 16px;text-decoration:none;border-radius:6px;display:inline-block">Open in admin</a></p></div>`;
  const text = `${title}\n\n${rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${adminUrl}`;
  return { html, text };
}
