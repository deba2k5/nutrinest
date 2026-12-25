"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { MAX_QTY_PER_ITEM, rupees } from "@/lib/pricing";
import { useCart } from "../cart";
import { FreeDeliveryMeter } from "../cart-drawer";
import { TrashIcon } from "../icons";
import { QuantityStepper } from "../qty";
import { OrderSummary } from "./summary";

export function CartView() {
  const { lines, subtotal, setQty, remove, ready } = useCart();

  return (
    <div className="container-x pt-10 md:pt-14">
      <h1 className="text-5xl text-leaf-800 md:text-6xl">Your cart</h1>
      {!ready ? (
        <div className="mt-10 h-40 animate-pulse rounded-[2rem] bg-white" />
      ) : lines.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white p-12 text-center shadow-soft">
          <p className="font-display text-3xl text-leaf-800">Your cart is empty</p>
          <p className="mt-2 text-muted">Find something good for your kitchen, body or home.</p>
          <Link href="/shop" className="btn btn-primary mt-6">Shop now</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_24rem]">
          <div>
            <FreeDeliveryMeter subtotal={subtotal} />
            <ul className="mt-6 divide-y divide-leaf-100 rounded-[2rem] bg-white px-5 shadow-soft md:px-7">
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <motion.li key={l.productId} layout exit={{ opacity: 0, height: 0 }} className="flex gap-4 py-5">
                    <Link href={`/product/${l.slug}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-turmeric-50">
                      {l.image && <Image src={l.image} alt="" fill sizes="96px" className="object-cover" />}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link href={`/product/${l.slug}`} className="font-bold hover:text-leaf-700">{l.name}</Link>
                          <p className="text-sm text-muted">{l.size} · {rupees(l.price)} each</p>
                          {l.quantity >= l.stock && <p className="mt-1 text-xs font-semibold text-chilli-600">Only {l.stock} in stock</p>}
                        </div>
                        <button onClick={() => remove(l.productId)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-chilli-500/10 hover:text-chilli-600" aria-label={`Remove ${l.name}`}>
                          <TrashIcon width={18} height={18} />
                        </button>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                        <QuantityStepper size="sm" value={l.quantity} max={Math.min(MAX_QTY_PER_ITEM, l.stock)} onChange={(n) => setQty(l.productId, n)} label={`Quantity of ${l.name}`} />
                        <span className="text-lg font-extrabold">{rupees(l.price * l.quantity)}</span>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Link href="/shop" className="mt-6 inline-block font-bold text-leaf-700 underline-offset-4 hover:underline">← Continue shopping</Link>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <OrderSummary lines={lines} subtotal={subtotal}>
              <Link href="/checkout" className="btn btn-primary mt-6 h-14 w-full text-[1.02rem]">Proceed to checkout</Link>
              <p className="mt-3 text-center text-xs text-muted">UPI · Cards · Net banking · WhatsApp</p>
            </OrderSummary>
          </div>
        </div>
      )}
    </div>
  );
}
