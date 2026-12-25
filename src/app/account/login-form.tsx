"use client";

import { useActionState } from "react";
import { localSignIn } from "./actions";

/** Development sign-in, shown only when Auth0 isn't configured. */
export function LocalLoginForm() {
  const [error, action, pending] = useActionState(localSignIn, null);
  return (
    <form action={action} className="mt-8 space-y-5 rounded-[2rem] bg-white p-7 shadow-soft">
      <div>
        <label htmlFor="email" className="label">Email address</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" />
      </div>
      {error && <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in (development)"}</button>
      <p className="text-center text-xs text-muted">Development mode: Auth0 isn&apos;t configured, so you&apos;re signed in with just an email.</p>
    </form>
  );
}
