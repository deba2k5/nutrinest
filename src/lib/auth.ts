import "server-only";
import { createHash } from "node:crypto";
import { hasSupabase } from "./env";
import { readCookie } from "./session";
import { supabaseForUser, supabaseService } from "./supabase/server";

export type Customer = { id: string; email: string };

export const CUSTOMER_COOKIE = "nn_customer";
export const ADMIN_COOKIE = "nn_admin";

/** The signed-in shopper, or null. Supabase Auth in production; a signed cookie while developing. */
export async function getCustomer(): Promise<Customer | null> {
  if (hasSupabase()) {
    const { data } = await (await supabaseForUser()).auth.getUser();
    return data.user ? { id: data.user.id, email: data.user.email ?? "" } : null;
  }
  return readCookie<Customer>(CUSTOMER_COOKIE);
}

/** True only for a signed-in admin: a Supabase user listed in public.admins, or the local password. */
export async function isAdmin(): Promise<boolean> {
  if (hasSupabase()) {
    const { data } = await (await supabaseForUser()).auth.getUser();
    if (!data.user) return false;
    const { data: row } = await supabaseService().from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
    return !!row;
  }
  return !!(await readCookie<{ admin: true }>(ADMIN_COOKIE))?.admin;
}

/** Stable id for a local development customer, derived from their email. */
export const localCustomerId = (email: string) => {
  const h = createHash("sha256").update(email.toLowerCase()).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
