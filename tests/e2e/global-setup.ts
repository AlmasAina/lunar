import { PrismaClient } from "@prisma/client";

/** Reset rate-limit counters so repeated local runs are not throttled by the (intentional) login limiter. */
export default async function globalSetup() {
  const prisma = new PrismaClient();
  await prisma.rateLimit.deleteMany();
  await prisma.$disconnect();
}
