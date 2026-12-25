import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { requireAdmin } from "@/lib/admin";
import { auth0 } from "@/lib/auth0";
import { repo } from "@/lib/db";
import { adminLogout } from "../login/actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const kind = repo().kind;
  return (
    <div className="min-h-dvh bg-[#f6f4ec]">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-leaf-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-6">
          <Link href="/admin" className="flex items-center gap-2 font-display text-xl">
            <LogoMark className="h-8 w-8" /> <span className="hidden sm:inline">NutriNest admin</span>
          </Link>
          <nav className="flex flex-1 gap-1 overflow-x-auto text-sm font-semibold" aria-label="Admin">
            <Link href="/admin" className="rounded-full px-3 py-2 hover:bg-white/10">Dashboard</Link>
            <Link href="/admin/orders" className="rounded-full px-3 py-2 hover:bg-white/10">Orders</Link>
            <Link href="/admin/products" className="rounded-full px-3 py-2 hover:bg-white/10">Products</Link>
          </nav>
          <Link href="/" className="hidden text-sm text-leaf-200 hover:text-white sm:block">View store ↗</Link>
          {auth0 ? (
            <a href="/auth/logout" className="rounded-full px-3 py-2 text-sm font-semibold text-leaf-200 hover:bg-white/10 hover:text-white">Sign out</a>
          ) : (
            <form action={adminLogout}>
              <button className="rounded-full px-3 py-2 text-sm font-semibold text-leaf-200 hover:bg-white/10 hover:text-white">Sign out</button>
            </form>
          )}
        </div>
      </header>
      {kind === "local" && (
        <p className="bg-turmeric-100 px-4 py-2 text-center text-sm font-semibold text-turmeric-600">Development store: data is saved in .data/store.json on this computer. Connect Supabase before going live.</p>
      )}
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">{children}</div>
    </div>
  );
}
