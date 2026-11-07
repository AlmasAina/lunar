import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok, fail } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { passwordSchema } from "@/lib/validation";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { logActivity } from "@/server/activity";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  currentPassword: z.string().max(200).optional(),
  newPassword: z.union([passwordSchema, z.literal("")]).optional(),
});

export const PUT = handle(async (req: Request) => {
  const admin = await requireAdminApi();
  const b = schema.parse(await readJson(req));
  const user = await prisma.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
  const data: { name: string; email: string; passwordHash?: string } = { name: b.name, email: b.email };
  const sensitive = b.newPassword || b.email !== user.email;
  if (sensitive) {
    if (!b.currentPassword || !(await verifyPassword(b.currentPassword, user.passwordHash))) {
      return fail(422, "Current password is incorrect", { currentPassword: "Current password is incorrect" });
    }
  }
  if (b.newPassword) data.passwordHash = await hashPassword(b.newPassword);
  await prisma.adminUser.update({ where: { id: admin.id }, data });
  await logActivity(admin.id, "update", "profile", `${b.name} updated their profile${b.newPassword ? " and password" : ""}`);
  return ok({ ok: true });
});
