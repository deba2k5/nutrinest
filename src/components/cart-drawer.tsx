"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { amountToFree, deliveryFee, FREE_DELIVERY_ABOVE, MAX_QTY_PER_ITEM, rupees } from "@/lib/pricing";
import { useCart } from "./cart";
import { BagIcon, CloseIcon, TrashIcon } from "./icons";
import { QuantityStepper } from "./qty";

export function FreeDeliveryMeter({ subtotal }: { subtotal: number }) {
  const gap = amountToFree(subtotal);
  const pct = Math.min(100, (subtotal / (FREE_DELIVERY_ABOVE + 100)) * 100);
  return (
    <div className="rounded-2xl bg-turmeric-50 p-4">
      <p className="text-sm font-semibold text-ink">
        {gap === 0 ? "You've unlocked free delivery." : <>Add <b>{rupees(gap)}</b> more for free delivery.</>}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-turmeric-100">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-turmeric-400 to-leaf-500" initial={false} animate={{ width: `${pct}%` }} transition={{ type: "spring", damping: 24 }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, subtotal } = useCart();
  const path = usePathname();
  useEffect(() => setOpen(false), [path, setOpen]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const fee = deliveryFee(subtotal);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="absolute inset-0 bg-ink/40 backdrop-blur-sm" aria-label="Close cart" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 280 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-leaf-100 px-5 py-4">
              <h2 className="text-2xl text-leaf-800">Your cart</h2>
              <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-50" onClick={() => setOpen(false)} aria-label="Close cart">
                <CloseIcon />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-turmeric-50 text-turmeric-500">
                  <BagIcon width={36} height={36} />
                </div>
                <p className="font-display text-2xl text-leaf-800">Your cart is empty</p>
                <p className="text-muted">Pantry staples, gentle body care and home basics are waiting.</p>
                <Link href="/shop" className="btn btn-primary mt-2">Start shopping</Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4" data-lenis-prevent>
                  <FreeDeliveryMeter subtotal={subtotal} />
                  <ul className="mt-4 divide-y divide-leaf-100">
                    <AnimatePresence initial={false}>
                      {lines.map((l) => (
                        <motion.li key={l.productId} layout exit={{ opacity: 0, x: 40, height: 0 }} className="flex gap-4 py-4">
                          <Link href={`/product/${l.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-turmeric-50">
                            {l.image && <Image src={l.image} alt="" fill sizes="80px" className="object-cover" />}
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link href={`/product/${l.slug}`} className="line-clamp-2 font-bold leading-snug hover:text-leaf-700">{l.name}</Link>
                                <p className="text-sm text-muted">{l.size}</p>
                              </div>
                              <button onClick={() => remove(l.productId)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-chilli-500/10 hover:text-chilli-600" aria-label={`Remove ${l.name}`}>
                                <TrashIcon width={18} height={18} />
                              </button>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <QuantityStepper size="sm" value={l.quantity} max={Math.min(MAX_QTY_PER_ITEM, l.stock)} onChange={(n) => setQty(l.productId, n)} label={`Quantity of ${l.name}`} />
                              <span className="font-extrabold">{rupees(l.price * l.quantity)}</span>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>
                <div className="border-t border-leaf-100 bg-white/60 px-5 py-5">
                  <dl className="space-y-1.5 text-[0.95rem]">
                    <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold">{rupees(subtotal)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="font-semibold">{fee ? rupees(fee) : "Free"}</dd></div>
                    <div className="flex justify-between pt-2 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold">{rupees(subtotal + fee)}</dd></div>
                  </dl>
                  <p className="mt-1 text-xs text-muted">Incl. of all taxes</p>
                  <div className="mt-4 grid gap-2">
                    <Link href="/checkout" className="btn btn-primary w-full">Checkout</Link>
                    <Link href="/cart" className="btn btn-ghost w-full">View cart</Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
