import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { isAdmin } from "@/lib/auth";
import { hasSupabase } from "@/lib/env";
import { AdminLoginForm } from "./form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="grid min-h-dvh place-items-center bg-leaf-900 p-5">
      <div className="w-full max-w-sm rounded-[2rem] bg-cream p-8 shadow-lift">
        <LogoMark className="mx-auto h-14 w-14" />
        <h1 className="mt-4 text-center text-3xl text-leaf-800">NutriNest admin</h1>
        <p className="mt-1 text-center text-sm text-muted">Staff only</p>
        <AdminLoginForm withEmail={hasSupabase()} />
      </div>
    </div>
  );
}
