import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/server/auth/guard";
import { handle } from "@/server/http";

import { csvCell } from "@/lib/csv";

export const GET = handle(async (req: Request) => {
  await requireAdminApi();
  const status = new URL(req.url).searchParams.get("status");
  const rows = await prisma.inquiry.findMany({
    where: status ? { status: status as never } : {},
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { files: true } } },
  });
  const head = ["Reference", "Date", "Type", "Status", "Name", "Company", "Email", "Phone", "Country", "Product", "Quantity", "Customization", "Requirements", "Message", "Files", "Admin notes"];
  const lines = [head.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push([r.reference, r.createdAt.toISOString(), r.type, r.status, r.name, r.company, r.email, r.phone, r.country, r.productName || r.subject, r.quantity, r.customization, r.requirements, r.message, r._count.files, r.adminNotes].map(csvCell).join(","));
  }
  return new Response("﻿" + lines.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="janlunar-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
});
