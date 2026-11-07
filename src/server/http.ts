import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError } from "./auth/guard";
import { zodErrorMap } from "@/lib/validation";
import { Prisma } from "@prisma/client";

export function ok<T>(data: T, init?: number) {
  return NextResponse.json(data, { status: init ?? 200 });
}

export function fail(status: number, error: string, fields?: Record<string, string>) {
  return NextResponse.json({ error, fields }, { status });
}

/** Wrap a route handler with consistent error handling. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return fail(err.status, err.message, err.details as Record<string, string>);
      if (err instanceof ZodError) return fail(422, "Please correct the highlighted fields", zodErrorMap(err));
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") return fail(409, "A record with this value already exists (e.g. duplicate slug)");
        if (err.code === "P2025") return fail(404, "Record not found");
      }
      if (err instanceof SyntaxError) return fail(400, "Invalid request body");
      console.error("[api] unhandled error", err);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

export async function readJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (text.length > 2_000_000) throw new HttpError(413, "Request body too large");
  return text ? JSON.parse(text) : {};
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
