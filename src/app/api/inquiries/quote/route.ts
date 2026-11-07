import { z } from "zod";
import { handle, readJson, ok, fail, clientIp } from "@/server/http";
import { createQuoteInquiry } from "@/server/services/inquiries";
import { rateLimit } from "@/server/rate-limit";

const wrapper = z.object({
  inquiry: z.record(z.unknown()),
  artworkTickets: z.array(z.string().max(4000)).max(5).default([]),
  source: z.enum(["form", "chatbot"]).default("form"),
});

export const POST = handle(async (req: Request) => {
  if (!(await rateLimit(`quote:${clientIp(req)}`, 8, 600))) return fail(429, "Too many requests. Please wait a few minutes and try again.");
  const body = wrapper.parse(await readJson(req));
  const inquiry = await createQuoteInquiry(body.inquiry, {
    type: body.source === "chatbot" ? "CHATBOT" : "QUOTE",
    artworkTickets: body.artworkTickets,
  });
  return ok({ reference: inquiry.reference }, 201);
});
