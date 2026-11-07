import { z } from "zod";
import { prisma } from "@/lib/db";
import { handle, readJson, ok } from "@/server/http";
import { requireAdminApi } from "@/server/auth/guard";
import { passwordSchema } from "@/lib/validation";
import { hashPassword } from "@/server/auth/password";
import { logActivity } from "@/server/activity";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]),
  password: passwordSchema,
});

export const POST = handle(async (req: Request) => {
  const admin = await requireAdminApi("SUPER_ADMIN");
  const b = schema.parse(await readJson(req));
  const u = await prisma.adminUser.create({
    data: { name: b.name, email: b.email, role: b.role, passwordHash: await hashPassword(b.password) },
    select: { id: true, name: true, email: true, role: true },
  });
  await logActivity(admin.id, "create", "user", `Added ${b.role.toLowerCase().replace("_", " ")} ${b.email}`, u.id);
  return ok(u, 201);
});
