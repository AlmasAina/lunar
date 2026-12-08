import "server-only";
import { prisma } from "@/lib/db";
import { HttpError } from "../auth/guard";
import { signToken, verifyToken } from "../auth/session";
import { ALLOWED_CLIENT_MIME, PURPOSE_RULES, detectFileType, maxImageBytes, safeBaseName, type UploadPurpose } from "./files";
import { buildKey, deleteObject, presignUpload, publicUrlForKey, putObject, readObjectHead, storageDriver } from "./index";

export type UploadTicket = { key: string; purpose: UploadPurpose; name: string; mime: string; size: number };

const AUD = "upload-ticket";

export type InitResult =
  | { mode: "direct"; uploadUrl: string; ticket: string }
  | { mode: "s3"; uploadUrl: string; fields: Record<string, string>; ticket: string };

/** Step 1: validate metadata and issue a signed, short-lived upload ticket. */
export async function initUpload(purpose: UploadPurpose, input: { name: string; type: string; size: number }): Promise<InitResult> {
  const rules = PURPOSE_RULES[purpose];
  const type = (input.type || "").toLowerCase();
  if (!ALLOWED_CLIENT_MIME[purpose].includes(type)) throw new HttpError(415, "This file type is not allowed");
  const max = type.startsWith("image/") && purpose === "media" ? maxImageBytes() : rules.maxBytes();
  if (!Number.isFinite(input.size) || input.size <= 0) throw new HttpError(400, "Empty file");
  if (input.size > max) throw new HttpError(413, `File is too large (max ${Math.round(max / 1024 / 1024)} MB)`);
  const ext = (input.name.match(/\.([a-z0-9]{1,5})$/i)?.[1] || "bin").toLowerCase();
  const visibility = purpose === "artwork" ? "private" : "public";
  const folder = purpose === "artwork" ? "artwork" : type.startsWith("video/") ? "videos" : "images";
  const key = buildKey(visibility, folder, safeBaseName(input.name), ext);
  const claims: UploadTicket = { key, purpose, name: input.name.slice(0, 200), mime: type || "application/octet-stream", size: input.size };
  const ticket = await signToken(claims, 60 * 30, AUD);
  if (storageDriver() === "s3") {
    const post = await presignUpload(key, claims.mime, max);
    return { mode: "s3", uploadUrl: post.url, fields: post.fields, ticket };
  }
  return { mode: "direct", uploadUrl: "/api/uploads/direct", ticket };
}

export async function readTicket(ticket: string): Promise<UploadTicket> {
  const t = await verifyToken<UploadTicket>(ticket, AUD);
  if (!t?.key) throw new HttpError(400, "Upload ticket is invalid or expired. Please upload the file again.");
  return t;
}

/** Local driver: receive the file bytes through the app server. */
export async function receiveDirectUpload(ticket: UploadTicket, body: Buffer) {
  if (body.length > ticket.size) throw new HttpError(413, "File larger than declared");
  const rules = PURPOSE_RULES[ticket.purpose];
  if (body.length > rules.maxBytes()) throw new HttpError(413, "File is too large");
  const detected = detectFileType(body.subarray(0, 512), ticket.name);
  if (!detected || !rules.kinds.includes(detected.kind)) throw new HttpError(415, "File content does not match an allowed type");
  await putObject(ticket.key, body, detected.mime);
}

/** Step 3: confirm the uploaded object exists and its real content type is allowed. */
export async function finalizeUpload(ticket: UploadTicket) {
  const head = await readObjectHead(ticket.key);
  if (!head) throw new HttpError(400, "Uploaded file not found. Please try again.");
  const rules = PURPOSE_RULES[ticket.purpose];
  const detected = detectFileType(head.head, ticket.name);
  if (!detected || !rules.kinds.includes(detected.kind)) {
    await deleteObject(ticket.key);
    throw new HttpError(415, "File content does not match an allowed type");
  }
  if (head.size > rules.maxBytes()) {
    await deleteObject(ticket.key);
    throw new HttpError(413, "File is too large");
  }
  return { key: ticket.key, mime: detected.mime, kind: detected.kind, size: head.size, name: ticket.name };
}

/** Admin media library registration. */
export async function registerMedia(ticketStr: string, alt = "") {
  const ticket = await readTicket(ticketStr);
  if (ticket.purpose !== "media") throw new HttpError(400, "Wrong upload purpose");
  const existing = await prisma.media.findUnique({ where: { key: ticket.key } });
  if (existing) return existing;
  const f = await finalizeUpload(ticket);
  return prisma.media.create({
    data: { key: f.key, url: publicUrlForKey(f.key), filename: f.name, mimeType: f.mime, size: f.size, alt },
  });
}
