"use client";

import { useActionState } from "react";
import { adminLogin } from "./actions";

export function AdminLoginForm({ withEmail }: { withEmail: boolean }) {
  const [error, action, pending] = useActionState(adminLogin, null);
  return (
    <form action={action} className="mt-6 space-y-4">
      {withEmail && (
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="username" className="field" />
        </div>
      )}
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      {error && <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
