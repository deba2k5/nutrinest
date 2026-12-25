import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { getCustomer } from "@/lib/auth";
import { repo } from "@/lib/db";
import { auth0 } from "@/lib/auth0";
import { localAuth } from "@/lib/env";
import { statusText } from "@/lib/orders";
import { rupees } from "@/lib/pricing";
import { localSignOut } from "./actions";
import { LocalLoginForm } from "./login-form";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountPage() {
  const customer = await getCustomer();

  if (!customer) {
    return (
      <div className="container-x pt-14">
        <div className="mx-auto max-w-md">
          <p className="eyebrow text-center">Your account</p>
          <h1 className="mt-3 text-center text-5xl text-leaf-800">Welcome</h1>
          <p className="mt-3 text-center text-muted">Sign in to see your orders and check out faster. You can also check out as a guest.</p>
          {auth0 ? (
            <div className="mt-8 grid gap-3 rounded-[2rem] bg-white p-7 shadow-soft">
              {/* Plain links, not <Link>: these go to Auth0's server routes. */}
              <a href="/auth/login?returnTo=/account" className="btn btn-primary w-full">Sign in</a>
              <a href="/auth/login?screen_hint=signup&returnTo=/account" className="btn btn-ghost w-full">Create an account</a>
              <p className="text-center text-xs text-muted">Secure sign-in by Auth0. Use email, or Google if it&apos;s enabled.</p>
            </div>
          ) : localAuth() ? (
            <LocalLoginForm />
          ) : (
            <p className="mt-8 rounded-2xl bg-turmeric-50 p-4 text-center font-semibold text-turmeric-600">Accounts open soon. You can still track any order with its number.</p>
          )}
          <p className="mt-6 text-center text-sm text-muted">
            Have an order number? <Link href="/track" className="font-bold text-leaf-700 underline">Track it here</Link>
          </p>
        </div>
      </div>
    );
  }

  const orders = await repo().listOrdersForUser(customer.id);
  const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

  return (
    <div className="container-x pt-10 md:pt-14">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="mt-2 text-5xl text-leaf-800">Your orders</h1>
            <p className="mt-2 text-muted">Signed in as {customer.name && customer.name !== customer.email ? `${customer.name} · ` : ""}{customer.email}</p>
          </div>
          {auth0 ? (
            <a href="/auth/logout" className="btn btn-ghost">Sign out</a>
          ) : (
            <form action={localSignOut}>
              <button className="btn btn-ghost">Sign out</button>
            </form>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="mt-10 rounded-[2rem] bg-white p-12 text-center shadow-soft">
            <p className="font-display text-3xl text-leaf-800">No orders yet</p>
            <p className="mt-2 text-muted">Orders you place while signed in will show up here.</p>
            <Link href="/shop" className="btn btn-primary mt-6">Start shopping</Link>
          </div>
        ) : (
          <ul className="mt-10 space-y-4">
            {orders.map((o, i) => (
              <Reveal as="li" key={o.id} delay={Math.min(i, 6) * 0.06}>
                <Link href={`/order/${o.orderNumber}`} className="flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift md:p-6">
                  <div>
                    <p className="font-bold">{o.orderNumber}</p>
                    <p className="text-sm text-muted">{fmt.format(new Date(o.createdAt))} · {o.items.reduce((n, x) => n + x.quantity, 0)} items</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="rounded-full bg-leaf-50 px-3 py-1 text-sm font-bold text-leaf-700">{statusText(o)}</span>
                    <span className="font-extrabold">{rupees(o.total)}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
