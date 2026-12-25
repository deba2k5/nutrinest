import "server-only";
import { createHash } from "node:crypto";
import { auth0 } from "./auth0";
import { env, localAuth } from "./env";
import { readCookie } from "./session";

export type Customer = { id: string; email: string; name: string; emailVerified: boolean };

export const CUSTOMER_COOKIE = "nn_customer";
export const ADMIN_COOKIE = "nn_admin";

/** The signed-in shopper, or null. Auth0 in production; a signed cookie while developing without Auth0. */
export async function getCustomer(): Promise<Customer | null> {
  if (auth0) {
    const session = await auth0.getSession();
    if (!session) return null;
    const u = session.user;
    return { id: u.sub, email: (u.email ?? "").toLowerCase(), name: u.name ?? u.nickname ?? "", emailVerified: !!u.email_verified };
  }
  return localAuth() ? readCookie<Customer>(CUSTOMER_COOKIE) : null;
}

/**
 * True only for an admin: an Auth0 user with a verified email listed in ADMIN_EMAILS,
 * or, while developing without Auth0, someone who entered ADMIN_PASSWORD.
 */
export async function isAdmin(): Promise<boolean> {
  if (auth0) {
    const c = await getCustomer();
    return !!c && c.emailVerified && env.adminEmails.includes(c.email);
  }
  return localAuth() && !!(await readCookie<{ admin: true }>(ADMIN_COOKIE))?.admin;
}

/** Stable id for a local development customer, derived from their email. */
export const localCustomerId = (email: string) => `local|${createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 24)}`;
