import { z } from "zod";
import { handle, readJson, ok, fail, clientIp } from "@/server/http";
import { answerChat } from "@/server/ai/chat";
import { rateLimit } from "@/server/rate-limit";
import { getSetting } from "@/server/services/settings";

const schema = z.object({
  sessionId: z.string().min(8).max(64).regex(/^[a-zA-Z0-9-]+$/),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(30),
});

export const POST = handle(async (req: Request) => {
  const cfg = await getSetting("chatbot");
  if (!cfg.enabled) return fail(403, "The assistant is currently unavailable.");
  const limit = Number(process.env.CHAT_RATE_LIMIT_PER_MINUTE || 20);
  if (!(await rateLimit(`chat:${clientIp(req)}`, limit, 60))) {
    return fail(429, "You're sending messages too quickly. Please wait a moment.");
  }
  const body = schema.parse(await readJson(req));
  const last = body.messages[body.messages.length - 1];
  if (last.role !== "user") return fail(400, "Last message must be from the user");
  if (last.content.length > 1000) return fail(422, "Please keep your message under 1000 characters.");
  return ok(await answerChat(body));
});
