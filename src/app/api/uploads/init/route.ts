import { z } from "zod";
import { handle, readJson, ok, fail, clientIp } from "@/server/http";
import { initUpload } from "@/server/storage/uploads";
import { getAdmin } from "@/server/auth/guard";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({
  purpose: z.enum(["media", "artwork"]),
  name: z.string().min(1).max(200),
  type: z.string().max(100),
  size: z.number().int().positive(),
});

export const POST = handle(async (req: Request) => {
  const body = schema.parse(await readJson(req));
  if (body.purpose === "media") {
    if (!(await getAdmin())) return fail(401, "Authentication required");
  } else if (!(await rateLimit(`artwork:${clientIp(req)}`, 20, 3600))) {
    return fail(429, "Too many uploads. Please try again later.");
  }
  return ok(await initUpload(body.purpose, body));
});
