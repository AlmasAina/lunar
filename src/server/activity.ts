import { prisma } from "@/lib/db";

export async function logActivity(adminId: string | null, action: string, entity: string, summary: string, entityId?: string) {
  try {
    await prisma.activityLog.create({ data: { adminId, action, entity, summary, entityId } });
  } catch (e) {
    console.error("[activity] failed to log", e);
  }
}
