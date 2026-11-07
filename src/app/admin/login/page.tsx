import { redirect } from "next/navigation";
import { getAdmin } from "@/server/auth/guard";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/ui/Logo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in | Janlunar Industries", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 p-4">
      <div className="grid-bg absolute inset-0" />
      <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo dark /></div>
        <div className="rounded-2xl border border-white/10 bg-white p-8 shadow-2xl">
          <h1 className="text-2xl font-bold">Admin sign in</h1>
          <p className="mt-1 text-sm text-ink-500">Authorized personnel only.</p>
          <Suspense><LoginForm /></Suspense>
        </div>
      </div>
    </main>
  );
}
