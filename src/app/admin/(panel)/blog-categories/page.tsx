import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/AdminShell";
import { SimpleCrud } from "@/components/admin/SimpleCrud";

export default async function BlogCategories() {
  const cats = await prisma.blogCategory.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } });
  return (
    <>
      <PageHeader title="Blog categories" />
      <div className="max-w-3xl">
        <SimpleCrud title="Categories" endpoint="/api/admin/blog-categories" emptyValue={{ name: "", description: "" }}
          fields={[{ key: "name", label: "Name" }, { key: "description", label: "Description", type: "textarea" }]}
          items={cats.map((c) => ({ id: c.id, name: c.name, description: c.description || "", _title: c.name, _subtitle: `/blogs/category/${c.slug} · ${c._count.posts} posts` }))} />
      </div>
    </>
  );
}
