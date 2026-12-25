"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { useCart } from "./cart";
import { BagIcon } from "./icons";
import { QuantityStepper } from "./qty";

export const toLine = (p: Product) => ({ productId: p.id, slug: p.slug, name: p.name, size: p.size, price: p.price, mrp: p.mrp, image: p.images[0] ?? null, stock: p.stock });

export function AddToCart({ product }: { product: Product }) {
  const { add, setOpen, lines } = useCart();
  const inCart = lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const max = Math.max(0, Math.min(MAX_QTY_PER_ITEM, product.stock) - inCart);
  const [qty, setQty] = useState(1);
  const out = product.stock <= 0;

  if (out) {
    return <button className="btn w-full bg-ink/10 text-muted" disabled>Out of stock</button>;
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <QuantityStepper value={Math.min(qty, Math.max(max, 1))} max={Math.max(max, 1)} onChange={setQty} />
      <motion.button
        whileTap={{ scale: 0.96 }}
        className="btn btn-primary min-w-0 flex-1"
        disabled={max === 0}
        onClick={() => {
          add(toLine(product), Math.min(qty, max));
          setQty(1);
          setOpen(true);
        }}
      >
        <BagIcon width={20} height={20} />
        {max === 0 ? "Maximum in cart" : "Add to cart"}
      </motion.button>
    </div>
  );
}
