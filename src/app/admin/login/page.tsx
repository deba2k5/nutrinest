import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { getCustomer, isAdmin } from "@/lib/auth";
import { auth0 } from "@/lib/auth0";
import { localAuth } from "@/lib/env";
import { AdminLoginForm } from "./form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  const user = auth0 ? await getCustomer() : null;

  return (
    <div className="grid min-h-dvh place-items-center bg-leaf-900 p-5">
      <div className="w-full max-w-sm rounded-[2rem] bg-cream p-8 shadow-lift">
        <LogoMark className="mx-auto h-14 w-14" />
        <h1 className="mt-4 text-center text-3xl text-leaf-800">NutriNest admin</h1>
        <p className="mt-1 text-center text-sm text-muted">Staff only</p>
        {auth0 ? (
          user ? (
            <div className="mt-6 space-y-4 text-center">
              <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">
                {user.emailVerified ? `${user.email} is not an admin account.` : "Verify your email address with the link Auth0 sent you, then sign in again."}
              </p>
              <a href="/auth/logout" className="btn btn-ghost w-full">Sign out and switch account</a>
            </div>
          ) : (
            <a href="/auth/login?returnTo=/admin" className="btn btn-primary mt-6 w-full">Sign in with Auth0</a>
          )
        ) : localAuth() ? (
          <AdminLoginForm />
        ) : (
          <p className="mt-6 rounded-2xl bg-turmeric-50 p-3 text-center text-sm font-semibold text-turmeric-600">Admin sign-in needs Auth0. Add the Auth0 settings to the environment.</p>
        )}
      </div>
    </div>
  );
}
