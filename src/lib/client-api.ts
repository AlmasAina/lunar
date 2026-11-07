"use client";

export type ApiError = { error: string; fields?: Record<string, string>; status: number };

export async function api<T>(url: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: opts.method || (opts.body ? "POST" : "GET"),
      headers: opts.body ? { "Content-Type": "application/json" } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw { error: "Network error — please check your connection and try again.", status: 0 } as ApiError;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { error: data.error || `Request failed (${res.status})`, fields: data.fields, status: res.status } as ApiError;
  return data as T;
}

export type UploadInit =
  | { mode: "direct"; uploadUrl: string; ticket: string }
  | { mode: "s3"; uploadUrl: string; fields: Record<string, string>; ticket: string };

/** Upload a file via a signed ticket: through the app (local storage) or straight to S3 (production). */
export async function uploadFile(file: File, purpose: "media" | "artwork", onProgress?: (pct: number) => void): Promise<string> {
  const init = await api<UploadInit>("/api/uploads/init", { body: { purpose, name: file.name, type: file.type, size: file.size } });
  const form = new FormData();
  if (init.mode === "s3") {
    Object.entries(init.fields).forEach(([k, v]) => form.append(k, v));
    form.append("file", file);
  } else {
    form.append("ticket", init.ticket);
    form.append("file", file);
  }
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", init.uploadUrl);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let msg = "Upload failed";
      try { msg = JSON.parse(xhr.responseText).error || msg; } catch {}
      reject({ error: msg, status: xhr.status } as ApiError);
    };
    xhr.onerror = () => reject({ error: "Upload failed — network error", status: 0 } as ApiError);
    xhr.send(form);
  });
  return init.ticket;
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === "object" && "error" in e) return String((e as ApiError).error);
  return "Something went wrong";
}
