"use client";

import Image from "next/image";
import { deliveryFee, rupees } from "@/lib/pricing";
import type { CartLine } from "../cart";

export function OrderSummary({ lines, subtotal, compact = false, children }: { lines: CartLine[]; subtotal: number; compact?: boolean; children?: React.ReactNode }) {
  const fee = deliveryFee(subtotal);
  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-soft md:p-7">
      <h2 className="font-sans text-lg font-bold">Order summary</h2>
      {compact && (
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-3">
              <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-turmeric-50">
                {l.image && <Image src={l.image} alt="" fill sizes="48px" className="object-cover" />}
                <span className="absolute -right-0 -top-0 grid h-5 min-w-5 place-items-center rounded-full bg-leaf-700 px-1 text-[0.65rem] font-bold text-white">{l.quantity}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-semibold">{l.name}</span>
                <span className="text-xs text-muted">{l.size}</span>
              </span>
              <span className="text-sm font-bold">{rupees(l.price * l.quantity)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-5 space-y-2 border-t border-leaf-100 pt-4 text-[0.95rem]">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold">{rupees(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="font-semibold">{fee ? rupees(fee) : "Free"}</dd></div>
        <div className="flex justify-between border-t border-leaf-100 pt-3 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold">{rupees(subtotal + fee)}</dd></div>
      </dl>
      <p className="mt-1 text-xs text-muted">Incl. of all taxes. Final amount is confirmed on the next step.</p>
      {children}
    </div>
  );
}
