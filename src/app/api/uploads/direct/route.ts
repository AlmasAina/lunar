import { handle, ok, fail } from "@/server/http";
import { readTicket, receiveDirectUpload } from "@/server/storage/uploads";
import { storageDriver } from "@/server/storage";
import { getAdmin } from "@/server/auth/guard";

/** Local-storage upload endpoint (development / self-hosted). In S3 mode browsers upload directly to S3. */
export const POST = handle(async (req: Request) => {
  if (storageDriver() !== "local") return fail(400, "Direct uploads are disabled");
  const form = await req.formData();
  const ticketStr = String(form.get("ticket") || "");
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "No file received");
  const ticket = await readTicket(ticketStr);
  if (ticket.purpose === "media" && !(await getAdmin())) return fail(401, "Authentication required");
  const buf = Buffer.from(await file.arrayBuffer());
  await receiveDirectUpload(ticket, buf);
  return ok({ ok: true });
});
