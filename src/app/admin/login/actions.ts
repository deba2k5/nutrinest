"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE } from "@/lib/auth";
import { env, localAuth } from "@/lib/env";
import { clientIp, limited } from "@/lib/ratelimit";
import { clearCookie, safeEqual, setCookie } from "@/lib/session";

/** Development only, when Auth0 isn't configured: the ADMIN_PASSWORD from .env.local. */
export async function adminLogin(_: string | null, form: FormData): Promise<string | null> {
  if (!localAuth()) return "Admins sign in with Auth0.";
  if (limited(`admin:${clientIp(await headers())}`, 5)) return "Too many attempts. Wait a minute and try again.";
  if (!env.adminPassword) return "Set ADMIN_PASSWORD in .env.local to use the admin panel while developing.";
  if (!safeEqual(String(form.get("password") ?? ""), env.adminPassword)) return "Password is incorrect.";
  await setCookie(ADMIN_COOKIE, { admin: true }, 60 * 60 * 8);
  redirect("/admin");
}

export async function adminLogout() {
  await clearCookie(ADMIN_COOKIE);
  redirect("/admin/login");
}
