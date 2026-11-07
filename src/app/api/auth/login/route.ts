import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import { verifyPassword } from "@/server/auth/password";
import { signSession, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/server/auth/session";
import { handle, readJson, fail, clientIp } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { logActivity } from "@/server/activity";
import { NextResponse } from "next/server";

// constant-time-ish dummy hash so unknown emails take as long as wrong passwords
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7Vh2l8Qy0QF3tOq7Xz8M1N1uY1G8b5a";

export const POST = handle(async (req: Request) => {
  const ip = clientIp(req);
  if (!(await rateLimit(`login:${ip}`, 10, 900))) return fail(429, "Too many login attempts. Please wait 15 minutes and try again.");
  const { email, password } = loginSchema.parse(await readJson(req));
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !valid || !user.active) return fail(401, "Invalid email or password");
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  const token = await signSession({ sub: user.id, role: user.role, name: user.name, email: user.email });
  await logActivity(user.id, "login", "auth", `${user.name} signed in`);
  const res = NextResponse.json({ ok: true, user: { name: user.name, email: user.email, role: user.role } });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.E2E, path: "/", maxAge: SESSION_TTL_SECONDS,
  });
  return res;
});
