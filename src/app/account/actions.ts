"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CUSTOMER_COOKIE, localCustomerId } from "@/lib/auth";
import { hasSupabase, localMode } from "@/lib/env";
import { clientIp, limited } from "@/lib/ratelimit";
import { clearCookie, setCookie } from "@/lib/session";
import { supabaseForUser } from "@/lib/supabase/server";

export type LoginState = { step: "email" | "code"; email: string; error?: string; info?: string };

const Email = z.string().trim().toLowerCase().email();

export async function sendCode(_: LoginState, form: FormData): Promise<LoginState> {
  const parsed = Email.safeParse(form.get("email"));
  if (!parsed.success) return { step: "email", email: String(form.get("email") ?? ""), error: "Enter a valid email address." };
  const email = parsed.data;
  if (limited(`login:${clientIp(await headers())}`, 6)) return { step: "email", email, error: "Too many tries. Please wait a minute." };

  if (hasSupabase()) {
    const { error } = await (await supabaseForUser()).auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) return { step: "email", email, error: "We couldn't send the code. Please try again in a minute." };
    return { step: "code", email, info: `We sent a 6-digit code to ${email}.` };
  }
  if (localMode()) {
    // Development only: no email service, so sign straight in.
    await setCookie(CUSTOMER_COOKIE, { id: localCustomerId(email), email }, 60 * 60 * 24 * 30);
    redirect("/account");
  }
  return { step: "email", email, error: "Sign-in isn't set up yet." };
}

export async function verifyCode(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "");
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (code.length < 6) return { step: "code", email, error: "Enter the code from the email." };
  if (limited(`verify:${clientIp(await headers())}`, 8)) return { step: "code", email, error: "Too many tries. Please wait a minute." };
  const { error } = await (await supabaseForUser()).auth.verifyOtp({ email, token: code, type: "email" });
  if (error) return { step: "code", email, error: "That code didn't work. Check it, or request a new one." };
  redirect("/account");
}

export async function signOut() {
  if (hasSupabase()) await (await supabaseForUser()).auth.signOut();
  await clearCookie(CUSTOMER_COOKIE);
  redirect("/account");
}
