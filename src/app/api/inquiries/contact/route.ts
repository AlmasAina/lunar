import { handle, readJson, ok, fail, clientIp } from "@/server/http";
import { createContactInquiry } from "@/server/services/inquiries";
import { rateLimit } from "@/server/rate-limit";

export const POST = handle(async (req: Request) => {
  if (!(await rateLimit(`contact:${clientIp(req)}`, 8, 600))) return fail(429, "Too many requests. Please wait a few minutes and try again.");
  const inquiry = await createContactInquiry(await readJson(req));
  return ok({ reference: inquiry.reference }, 201);
});
