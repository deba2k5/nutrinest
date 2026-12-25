"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { categoryName } from "@/config/store";
import type { Product } from "@/lib/types";
import { toLine } from "./add-to-cart";
import { useCart } from "./cart";
import { PlusIcon } from "./icons";
import { Price } from "./price";

export function StockBadge({ product }: { product: Product }) {
  if (product.stock <= 0) return <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[0.7rem] font-bold text-white">Out of stock</span>;
  if (product.stock <= product.lowStockThreshold) return <span className="rounded-full bg-chilli-500 px-2.5 py-1 text-[0.7rem] font-bold text-white">Only {product.stock} left</span>;
  return null;
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { add, setOpen } = useCart();
  const out = product.stock <= 0;
  return (
    <article className="group relative flex flex-col">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-turmeric-50">
        {product.images[0] && (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
          />
        )}
        <span className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.isSample && <span className="rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-bold tracking-wide text-leaf-700 backdrop-blur">Sample</span>}
          <StockBadge product={product} />
        </span>
      </Link>
      {!out && (
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            add(toLine(product));
            setOpen(true);
          }}
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-leaf-700 shadow-soft backdrop-blur transition-all duration-300 hover:bg-leaf-700 hover:text-white md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          aria-label={`Add ${product.name} to cart`}
        >
          <PlusIcon />
        </motion.button>
      )}
      <div className="mt-3 flex flex-1 flex-col px-1">
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-turmeric-600">{categoryName(product.category)}</p>
        <h3 className="mt-1 font-sans text-[0.98rem] font-bold leading-snug text-ink">
          <Link href={`/product/${product.slug}`} className="hover:text-leaf-700">{product.name}</Link>
        </h3>
        <p className="text-sm text-muted">{product.size}</p>
        <div className="mt-2">
          <Price price={product.price} mrp={product.mrp} size="sm" />
        </div>
      </div>
    </article>
  );
}
