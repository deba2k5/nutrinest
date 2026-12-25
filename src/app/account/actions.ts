"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CUSTOMER_COOKIE, localCustomerId } from "@/lib/auth";
import { localAuth } from "@/lib/env";
import { clientIp, limited } from "@/lib/ratelimit";
import { clearCookie, setCookie } from "@/lib/session";

/** Development only, when Auth0 isn't configured: sign in with just an email. */
export async function localSignIn(_: string | null, form: FormData): Promise<string | null> {
  if (!localAuth()) return "Sign-in isn't available.";
  if (limited(`login:${clientIp(await headers())}`, 10)) return "Too many tries. Please wait a minute.";
  const parsed = z.string().trim().toLowerCase().email().safeParse(form.get("email"));
  if (!parsed.success) return "Enter a valid email address.";
  const email = parsed.data;
  await setCookie(CUSTOMER_COOKIE, { id: localCustomerId(email), email, name: "", emailVerified: true }, 60 * 60 * 24 * 30);
  redirect("/account");
}

export async function localSignOut() {
  await clearCookie(CUSTOMER_COOKIE);
  redirect("/account");
}
