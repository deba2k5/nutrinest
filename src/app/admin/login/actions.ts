"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE } from "@/lib/auth";
import { env, hasSupabase, localMode } from "@/lib/env";
import { clientIp, limited } from "@/lib/ratelimit";
import { clearCookie, safeEqual, setCookie } from "@/lib/session";
import { supabaseForUser, supabaseService } from "@/lib/supabase/server";

export async function adminLogin(_: string | null, form: FormData): Promise<string | null> {
  if (limited(`admin:${clientIp(await headers())}`, 5)) return "Too many attempts. Wait a minute and try again.";
  const password = String(form.get("password") ?? "");

  if (hasSupabase()) {
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const supabase = await supabaseForUser();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) return "Email or password is incorrect.";
    const { data: row } = await supabaseService().from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (!row) {
      await supabase.auth.signOut();
      return "This account is not an admin.";
    }
    redirect("/admin");
  }

  if (localMode()) {
    if (!env.adminPassword) return "Set ADMIN_PASSWORD in .env.local to use the admin panel while developing.";
    if (!safeEqual(password, env.adminPassword)) return "Password is incorrect.";
    await setCookie(ADMIN_COOKIE, { admin: true }, 60 * 60 * 8);
    redirect("/admin");
  }
  return "The admin panel needs Supabase. Add the Supabase keys to the environment.";
}

export async function adminLogout() {
  if (hasSupabase()) await (await supabaseForUser()).auth.signOut();
  await clearCookie(ADMIN_COOKIE);
  redirect("/admin/login");
}
