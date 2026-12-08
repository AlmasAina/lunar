import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import {
  S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export type Visibility = "public" | "private";

export function storageDriver(): "local" | "s3" {
  return process.env.STORAGE_DRIVER === "s3" ? "s3" : "local";
}

export function buildKey(visibility: Visibility, folder: string, base: string, ext: string): string {
  const d = new Date();
  const ym = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${visibility}/${folder}/${ym}/${base}-${randomUUID().slice(0, 8)}.${ext}`;
}

export function publicUrlForKey(key: string): string {
  if (storageDriver() === "s3") {
    const base = (process.env.S3_PUBLIC_URL || `https://${process.env.S3_BUCKET}.s3.amazonaws.com`).replace(/\/$/, "");
    return `${base}/${key}`;
  }
  return `/media/${key.replace(/^public\//, "")}`;
}

// ---------- local ----------
function localRoot() {
  return path.resolve(process.env.LOCAL_STORAGE_DIR || "./storage");
}
export function localPath(key: string): string {
  const root = localRoot();
  const full = path.resolve(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("Invalid storage key");
  return full;
}

// ---------- s3 ----------
let _s3: S3Client | null = null;
function s3(): S3Client {
  if (_s3) return _s3;
  const creds =
    process.env.APP_AWS_ACCESS_KEY_ID && process.env.APP_AWS_SECRET_ACCESS_KEY
      ? { accessKeyId: process.env.APP_AWS_ACCESS_KEY_ID, secretAccessKey: process.env.APP_AWS_SECRET_ACCESS_KEY }
      : undefined; // default chain: Amplify compute role / instance role
  _s3 = new S3Client({ region: process.env.APP_AWS_REGION || "us-east-1", credentials: creds });
  return _s3;
}
function bucket(): string {
  const b = process.env.S3_BUCKET;
  if (!b) throw new Error("S3_BUCKET is not configured");
  return b;
}

export async function putObject(key: string, body: Buffer, contentType: string): Promise<void> {
  if (storageDriver() === "s3") {
    await s3().send(
      new PutObjectCommand({
        Bucket: bucket(), Key: key, Body: body, ContentType: contentType,
        CacheControl: key.startsWith("public/") ? "public, max-age=31536000, immutable" : "private, no-store",
      }),
    );
    return;
  }
  const p = localPath(key);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, body);
}

export async function readObject(key: string): Promise<Buffer | null> {
  if (storageDriver() === "s3") {
    try {
      const res = await s3().send(new GetObjectCommand({ Bucket: bucket(), Key: key }));
      const bytes = await res.Body?.transformToByteArray();
      return bytes ? Buffer.from(bytes) : null;
    } catch {
      return null;
    }
  }
  try {
    return await fs.readFile(localPath(key));
  } catch {
    return null;
  }
}

/** Read only the first bytes (magic-number sniffing of direct-to-S3 uploads). */
export async function readObjectHead(key: string, bytes = 512): Promise<{ head: Buffer; size: number } | null> {
  if (storageDriver() === "s3") {
    try {
      const meta = await s3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
      const res = await s3().send(new GetObjectCommand({ Bucket: bucket(), Key: key, Range: `bytes=0-${bytes - 1}` }));
      const arr = await res.Body?.transformToByteArray();
      return { head: Buffer.from(arr || []), size: Number(meta.ContentLength || 0) };
    } catch {
      return null;
    }
  }
  try {
    const p = localPath(key);
    const stat = await fs.stat(p);
    const fh = await fs.open(p, "r");
    const buf = Buffer.alloc(Math.min(bytes, stat.size));
    await fh.read(buf, 0, buf.length, 0);
    await fh.close();
    return { head: buf, size: stat.size };
  } catch {
    return null;
  }
}

export async function deleteObject(key: string): Promise<void> {
  try {
    if (storageDriver() === "s3") await s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
    else await fs.unlink(localPath(key));
  } catch (e) {
    console.warn("[storage] delete failed", key, e);
  }
}

/** Presigned POST for direct browser → S3 uploads (bypasses the serverless body-size limit). */
export async function presignUpload(key: string, contentType: string, maxBytes: number) {
  return createPresignedPost(s3(), {
    Bucket: bucket(),
    Key: key,
    Conditions: [
      ["content-length-range", 1, maxBytes],
      ["eq", "$Content-Type", contentType],
    ],
    Fields: { "Content-Type": contentType },
    Expires: 600,
  });
}

/** Short-lived download link for private files (admin only). */
export async function privateDownloadUrl(key: string, filename: string): Promise<string> {
  return getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: bucket(),
      Key: key,
      ResponseContentDisposition: `attachment; filename="${filename.replace(/"/g, "")}"`,
    }),
    { expiresIn: 300 },
  );
}

export function newUploadId() {
  return randomUUID();
}
