import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "./env";

// Signed cookies for the local development store (customer and admin sign-in without Supabase).
const secret = () => {
  if (env.sessionSecret) return env.sessionSecret;
  if (!env.production && !env.onVercel) return "nutrinest-local-development-only";
  throw new Error("SESSION_SECRET is not set");
};

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

export function seal(data: object, maxAgeSeconds: number) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + maxAgeSeconds * 1000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function unseal<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    return data.exp > Date.now() ? (data as T) : null;
  } catch {
    return null;
  }
}

export async function setCookie(name: string, data: object, maxAgeSeconds: number) {
  (await cookies()).set(name, seal(data, maxAgeSeconds), {
    httpOnly: true,
    sameSite: "lax",
    secure: env.production,
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function readCookie<T>(name: string) {
  return unseal<T>((await cookies()).get(name)?.value);
}

export async function clearCookie(name: string) {
  (await cookies()).delete(name);
}

export const randomToken = (bytes = 18) => randomBytes(bytes).toString("base64url");

export function safeEqual(a: string, b: string) {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
}
