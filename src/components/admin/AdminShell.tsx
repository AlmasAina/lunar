"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Package, Tags, FileText, FolderOpen, Inbox, Home, Info, Globe, Image as ImageIcon, Search, Phone, MessageCircle, Bot, Users, UserCircle, LogOut, Menu, X, ExternalLink,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { ToastProvider } from "./Toast";

const GROUPS: { title: string; items: { href: string; label: string; icon: typeof Home; min?: "ADMIN" | "SUPER_ADMIN" }[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }, { href: "/admin/inquiries", label: "Inquiries", icon: Inbox }] },
  { title: "Catalog", items: [{ href: "/admin/products", label: "Products", icon: Package }, { href: "/admin/categories", label: "Product Categories", icon: Tags }] },
  { title: "Blog", items: [{ href: "/admin/blogs", label: "Blog Posts", icon: FileText }, { href: "/admin/blog-categories", label: "Blog Categories", icon: FolderOpen }] },
  {
    title: "Website",
    items: [
      { href: "/admin/content/home", label: "Home Page", icon: Home }, { href: "/admin/content/about", label: "About Us Page", icon: Info },
      { href: "/admin/content/site", label: "Website Content", icon: Globe }, { href: "/admin/media", label: "Media Library", icon: ImageIcon },
      { href: "/admin/content/contact", label: "Contact & Social", icon: Phone },
    ],
  },
  {
    title: "Growth",
    items: [
      { href: "/admin/seo", label: "SEO & Redirects", icon: Search, min: "ADMIN" }, { href: "/admin/whatsapp", label: "WhatsApp", icon: MessageCircle, min: "ADMIN" },
      { href: "/admin/chatbot", label: "AI Chatbot", icon: Bot, min: "ADMIN" },
    ],
  },
  { title: "Account", items: [{ href: "/admin/users", label: "Admin Users", icon: Users, min: "SUPER_ADMIN" }, { href: "/admin/profile", label: "My Profile", icon: UserCircle }] },
];

const RANK = { EDITOR: 1, ADMIN: 2, SUPER_ADMIN: 3 } as const;

export function AdminShell({ user, newInquiries, children }: { user: { name: string; email: string; role: keyof typeof RANK }; newInquiries: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="Admin">
      {GROUPS.map((g) => {
        const items = g.items.filter((i) => !i.min || RANK[user.role] >= RANK[i.min]);
        if (!items.length) return null;
        return (
          <div key={g.title}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-500">{g.title}</p>
            <ul className="mt-2 space-y-0.5">
              {items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition", active(i.href) ? "bg-brand-500 text-white" : "text-ink-300 hover:bg-white/5 hover:text-white")}>
                    <i.icon className="h-4 w-4" />{i.label}
                    {i.href === "/admin/inquiries" && newInquiries > 0 && <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand-600">{newInquiries}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-ink-50 lg:pl-64">
        <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink-950 transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-4"><Link href="/admin"><Logo dark className="scale-90 origin-left" /></Link><button className="text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button></div>
          {nav}
          <div className="border-t border-white/10 p-3">
            <p className="truncate px-3 text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate px-3 text-xs text-ink-400">{user.role.replace("_", " ").toLowerCase()}</p>
            <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-white/5 hover:text-white" data-testid="logout"><LogOut className="h-4 w-4" />Sign out</button>
          </div>
        </aside>
        {open && <div className="fixed inset-0 z-40 bg-ink-950/50 lg:hidden" onClick={() => setOpen(false)} />}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-100 bg-white/90 px-4 backdrop-blur md:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
          <span className="hidden text-sm text-ink-500 lg:block">Janlunar Industries · Admin</span>
          <Link href="/" target="_blank" className="flex items-center gap-1.5 text-sm font-semibold text-ink-700 hover:text-brand-600">View website <ExternalLink className="h-4 w-4" /></Link>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </ToastProvider>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div><h1 className="text-2xl font-bold md:text-3xl">{title}</h1>{description && <p className="mt-1 text-sm text-ink-500">{description}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
