"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
import { deliveryFee, rupees } from "@/lib/pricing";
import { useCart } from "../cart";
import { ShieldIcon, WhatsAppIcon } from "../icons";
import { OrderSummary } from "./summary";

type Payments = "razorpay" | "simulated" | "off";
type Channel = "razorpay" | "whatsapp";

const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

const SAVED = "nutrinest-address-v1";
const empty = { name: "", phone: "", email: "", address: "", city: "", state: "", pin: "" };
type Form = typeof empty;

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.";
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email, or leave it empty.";
  if (f.address.trim().length < 10) e.address = "Enter house number, street and area.";
  if (f.city.trim().length < 2) e.city = "Enter your city.";
  if (!f.state) e.state = "Choose your state.";
  if (!/^[1-9]\d{5}$/.test(f.pin)) e.pin = "Enter a 6-digit PIN code.";
  return e;
}

export function CheckoutForm({ payments, ordersOpen, email }: { payments: Payments; ordersOpen: boolean; email: string }) {
  const { lines, subtotal, ready, clear } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<Form>({ ...empty, email });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [busy, setBusy] = useState<Channel | null>(null);
  const [problem, setProblem] = useState("");
  const [sim, setSim] = useState<{ orderNumber: string; token: string; amount: number } | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED) ?? "null");
      // Saved address lives in the browser; read it after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setForm((f) => ({ ...f, ...saved, email: f.email || saved.email || "" }));
    } catch {}
  }, []);

  const update = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    let v = e.target.value;
    if (k === "phone") v = v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "").slice(0, 10);
    if (k === "pin") v = v.replace(/\D/g, "").slice(0, 6);
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const finish = (orderNumber: string, token: string) => {
    clear();
    router.push(`/order/${orderNumber}?t=${encodeURIComponent(token)}`);
  };

  async function submit(channel: Channel) {
    setProblem("");
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    // Open the WhatsApp tab straight away, while the click still counts, so pop-up blockers allow it.
    const waTab = channel === "whatsapp" ? window.open("about:blank", "_blank") : null;
    setBusy(channel);
    try {
      const { name, phone, email: mail, address, city, state, pin } = form;
      localStorage.setItem(SAVED, JSON.stringify({ name, phone, email: mail, address, city, state, pin }));
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })), customer: { name, phone, email: mail, address, city, state, pin }, channel }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");

      if (data.kind === "whatsapp") {
        if (waTab) waTab.location.href = data.url;
        else window.location.href = data.url;
        finish(data.orderNumber, data.token);
        return;
      }
      if (data.kind === "simulated") {
        setSim({ orderNumber: data.orderNumber, token: data.token, amount: data.amount });
        setBusy(null);
        return;
      }
      if (!window.Razorpay) throw new Error("The payment window didn't load. Check your connection and try again.");
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "NutriNest",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: { name: data.name, contact: data.phone, email: data.email || undefined },
        notes: { order_number: data.orderNumber },
        theme: { color: "#1e4d2b" },
        modal: { ondismiss: () => setBusy(null) },
        handler: async (r: Record<string, string>) => {
          const v = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
          const out = await v.json();
          if (!v.ok) {
            setProblem(out.error ?? "We couldn't confirm your payment. If money was taken, contact us with your order number " + data.orderNumber + ".");
            setBusy(null);
            return;
          }
          finish(out.orderNumber, out.token);
        },
      });
      rzp.on("payment.failed", () => setProblem("The payment didn't go through. You can try again or choose another method."));
      rzp.open();
    } catch (err) {
      waTab?.close();
      setProblem(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(null);
    }
  }

  async function completeSimulated() {
    if (!sim) return;
    const res = await fetch("/api/checkout/simulate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber: sim.orderNumber, token: sim.token }) });
    const out = await res.json();
    if (!res.ok) {
      setProblem(out.error ?? "Test payment failed.");
      setSim(null);
      return;
    }
    finish(out.orderNumber, out.token);
  }

  if (ready && lines.length === 0 && !busy) {
    return (
      <div className="container-x pt-14">
        <div className="rounded-[2rem] bg-white p-12 text-center shadow-soft">
          <h1 className="text-4xl text-leaf-800">Your cart is empty</h1>
          <p className="mt-2 text-muted">Add something to your cart to check out.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Shop now</Link>
        </div>
      </div>
    );
  }

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`f-${k}`} className="label">{label}</label>
      <input id={`f-${k}`} value={form[k]} onChange={update(k)} className={`field ${errors[k] ? "!border-chilli-500" : ""}`} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      {errors[k] && <p id={`e-${k}`} className="mt-1 text-sm font-semibold text-chilli-600">{errors[k]}</p>}
    </div>
  );

  const total = subtotal + deliveryFee(subtotal);

  return (
    <div className="container-x pt-10 md:pt-14">
      {payments === "razorpay" && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}
      <h1 className="text-5xl text-leaf-800 md:text-6xl">Checkout</h1>
      <p className="mt-2 text-muted">Where should we deliver?</p>

      {!ordersOpen && (
        <p className="mt-6 rounded-2xl bg-turmeric-50 p-4 font-semibold text-turmeric-600">The store is being set up and isn&apos;t taking orders yet. Please check back soon.</p>
      )}

      <form className="mt-8 grid gap-8 lg:grid-cols-[1fr_24rem]" onSubmit={(e) => { e.preventDefault(); submit(payments === "off" ? "whatsapp" : "razorpay"); }} noValidate>
        <div className="space-y-5 rounded-[2rem] bg-white p-6 shadow-soft md:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {field("name", "Full name", { autoComplete: "name", required: true })}
            <div>
              <label htmlFor="f-phone" className="label">Mobile number</label>
              <div className="flex">
                <span className="grid min-h-12 place-items-center rounded-l-2xl border-[1.5px] border-r-0 border-[#e3e0d4] bg-cream px-3 font-semibold text-muted">+91</span>
                <input id="f-phone" value={form.phone} onChange={update("phone")} inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="10-digit number" className={`field rounded-l-none ${errors.phone ? "!border-chilli-500" : ""}`} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "e-phone" : undefined} />
              </div>
              {errors.phone && <p id="e-phone" className="mt-1 text-sm font-semibold text-chilli-600">{errors.phone}</p>}
            </div>
          </div>
          {field("email", "Email (optional, for your receipt)", { type: "email", autoComplete: "email" })}
          <div>
            <label htmlFor="f-address" className="label">Address</label>
            <textarea id="f-address" value={form.address} onChange={update("address")} rows={3} autoComplete="street-address" placeholder="House / flat number, building, street, area, landmark" className={`field resize-none ${errors.address ? "!border-chilli-500" : ""}`} aria-invalid={!!errors.address} aria-describedby={errors.address ? "e-address" : undefined} />
            {errors.address && <p id="e-address" className="mt-1 text-sm font-semibold text-chilli-600">{errors.address}</p>}
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {field("city", "City", { autoComplete: "address-level2" })}
            <div>
              <label htmlFor="f-state" className="label">State</label>
              <select id="f-state" value={form.state} onChange={update("state")} autoComplete="address-level1" className={`field ${errors.state ? "!border-chilli-500" : ""}`} aria-invalid={!!errors.state}>
                <option value="">Choose…</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {errors.state && <p className="mt-1 text-sm font-semibold text-chilli-600">{errors.state}</p>}
            </div>
            {field("pin", "PIN code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
          </div>
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <OrderSummary lines={lines} subtotal={subtotal} compact>
            <AnimatePresence>
              {problem && (
                <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">
                  {problem}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="mt-6 grid gap-3">
              {payments !== "off" && (
                <button type="submit" disabled={!!busy || !ordersOpen || !ready} className="btn btn-primary h-14 w-full text-[1.02rem]">
                  <ShieldIcon width={20} height={20} />
                  {busy === "razorpay" ? "Opening payment…" : `Pay ${rupees(total)}`}
                </button>
              )}
              <button type="button" onClick={() => submit("whatsapp")} disabled={!!busy || !ordersOpen || !ready} className="btn h-14 w-full bg-[#1f8f4e] text-white hover:bg-[#187a41]">
                <WhatsAppIcon />
                {busy === "whatsapp" ? "Opening WhatsApp…" : "Order on WhatsApp"}
              </button>
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-muted">
              {payments === "razorpay" && "Secure payment by Razorpay: UPI, cards and net banking. "}
              {payments === "simulated" && "Test mode: no Razorpay keys yet, so payments are simulated on this computer. "}
              Your order opens in WhatsApp; our team confirms it and the payment details in the chat. By placing an order you agree to our <Link href="/terms" className="underline">terms</Link>.
            </p>
          </OrderSummary>
        </div>
      </form>

      <AnimatePresence>
        {sim && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-5 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="sim-title" initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-sm rounded-[2rem] bg-white p-7 text-center shadow-lift">
              <p className="eyebrow">Test mode</p>
              <h2 id="sim-title" className="mt-2 text-3xl text-leaf-800">Simulated payment</h2>
              <p className="mt-2 text-muted">Razorpay keys aren&apos;t set, so this stands in for the payment window. No money moves.</p>
              <p className="mt-4 text-3xl font-extrabold">{rupees(sim.amount)}</p>
              <div className="mt-6 grid gap-2">
                <button className="btn btn-primary" onClick={completeSimulated}>Mark as paid</button>
                <button className="btn btn-ghost" onClick={() => setSim(null)}>Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
