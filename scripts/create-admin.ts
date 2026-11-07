/* Usage: npm run admin:create -- email@example.com "Full Name" "StrongPassword123" [SUPER_ADMIN|ADMIN|EDITOR] */
import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const [email, name, password, role = "SUPER_ADMIN"] = process.argv.slice(2);

async function main() {
  if (!email || !name || !password) throw new Error('Usage: npm run admin:create -- <email> "<name>" <password> [role]');
  if (password.length < 10 || !/\d/.test(password) || !/[a-z]/i.test(password)) throw new Error("Password must be 10+ chars with a letter and a number");
  const user = await prisma.adminUser.upsert({
    where: { email: email.toLowerCase() },
    update: { name, passwordHash: await bcrypt.hash(password, 12), role: role as Role, active: true },
    create: { email: email.toLowerCase(), name, passwordHash: await bcrypt.hash(password, 12), role: role as Role },
  });
  console.log(`Admin ready: ${user.email} (${user.role})`);
}
main().catch((e) => { console.error(e.message); process.exit(1); }).finally(() => prisma.$disconnect());
