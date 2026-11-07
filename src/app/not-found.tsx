import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink-950 p-8 text-center text-white">
      <p className="font-display text-7xl font-black text-brand-500">404</p>
      <h1 className="mt-2 text-2xl font-bold text-white">Page not found</h1>
      <Link href="/" className="btn-primary mt-6">Go to homepage</Link>
    </main>
  );
}
