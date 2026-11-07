import { prisma } from "@/lib/db";

/** Record a permanent redirect when a slug changes; collapse chains and avoid loops. */
export async function recordSlugChange(prefix: "/products" | "/blogs", oldSlug: string, newSlug: string) {
  if (!oldSlug || oldSlug === newSlug) return;
  const from = `${prefix}/${oldSlug}`;
  const to = `${prefix}/${newSlug}`;
  await prisma.$transaction([
    // anything that pointed to the old URL now points to the new one (no chains)
    prisma.redirect.updateMany({ where: { toPath: from }, data: { toPath: to } }),
    // the new URL is live content again — remove any redirect away from it (no loops)
    prisma.redirect.deleteMany({ where: { fromPath: to } }),
    prisma.redirect.upsert({ where: { fromPath: from }, update: { toPath: to, statusCode: 301 }, create: { fromPath: from, toPath: to, statusCode: 301 } }),
  ]);
}

export async function findRedirect(path: string) {
  const clean = path.replace(/\/+$/, "") || "/";
  const r = await prisma.redirect.findUnique({ where: { fromPath: clean } });
  if (r) prisma.redirect.update({ where: { id: r.id }, data: { hits: { increment: 1 } } }).catch(() => {});
  return r;
}

export async function listRedirectPairs() {
  return prisma.redirect.findMany({ select: { fromPath: true, toPath: true, statusCode: true } });
}
