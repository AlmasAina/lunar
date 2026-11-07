import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { inquiryUpdateSchema } from "@/lib/validation";
import { logActivity } from "@/server/activity";
import { deleteObject } from "@/server/storage";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi();
  const data = inquiryUpdateSchema.parse(await readJson(req));
  const i = await prisma.inquiry.update({ where: { id: (await params).id }, data });
  if (data.status) await logActivity(admin.id, "update", "inquiry", `Inquiry ${i.reference} marked ${data.status.replace("_", " ").toLowerCase()}`, i.id);
  return ok(i);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const admin = await requireAdminApi("ADMIN");
  const i = await prisma.inquiry.delete({ where: { id: (await params).id }, include: { files: true } });
  await Promise.all(i.files.map((f) => deleteObject(f.storageKey)));
  await logActivity(admin.id, "delete", "inquiry", `Deleted inquiry ${i.reference}`, i.id);
  return ok({ ok: true });
});
