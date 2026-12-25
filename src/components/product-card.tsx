"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { categoryName } from "@/config/store";
import type { Product } from "@/lib/types";
import { toLine } from "./add-to-cart";
import { useCart } from "./cart";
import { BagIcon } from "./icons";
import { Price } from "./price";

export function StockBadge({ product }: { product: Product }) {
  if (product.stock <= 0) return <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[0.7rem] font-bold text-white">Out of stock</span>;
  if (product.stock <= product.lowStockThreshold) return <span className="rounded-full bg-chilli-500 px-2.5 py-1 text-[0.7rem] font-bold text-white">Only {product.stock} left</span>;
  return null;
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { add, setOpen } = useCart();
  const reduce = useReducedMotion();
  const out = product.stock <= 0;
  const [front, side] = product.images;
  // Show the brand as a quiet line under a shorter title, for names like "Nutrilite Fiber".
  const brand = /^Nutrilite\s/.test(product.name) ? "Nutrilite" : null;
  const title = brand ? product.name.slice(brand.length + 1) : product.name;

  // Pointer-driven tilt and a light sheen that follows the cursor.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 20 });
  const sy = useSpring(py, { stiffness: 180, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [reduce ? 0 : -9, reduce ? 0 : 9]);
  const rotateX = useTransform(sy, [0, 1], [reduce ? 0 : 7, reduce ? 0 : -7]);
  const glowX = useTransform(sx, (v) => `${v * 100}%`);
  const glowY = useTransform(sy, (v) => `${v * 100}%`);
  const sheen = useMotionTemplate`radial-gradient(circle at ${glowX} ${glowY}, rgb(255 255 255 / 0.55), transparent 55%)`;

  return (
    <article className="group relative flex flex-col">
      <motion.div
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => { px.set(0.5); py.set(0.5); }}
        className="relative"
      >
        <Link
          href={`/product/${product.slug}`}
          className={`tint-${product.category} relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-ink/5 transition-shadow duration-500 group-hover:shadow-lift`}
        >
          <div aria-hidden className="absolute left-1/2 top-[44%] h-[62%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55 blur-2xl" />
          <div aria-hidden className="absolute bottom-[9%] left-1/2 h-[5%] w-[48%] -translate-x-1/2 rounded-[50%] bg-ink/20 blur-lg transition-all duration-700 group-hover:w-[40%] group-hover:bg-ink/15" />
          {/* No transform on the photo wrapper: the photos must blend straight onto the tinted panel. */}
          {front && (
            <div className="absolute inset-[9%]">
              <Image
                src={front}
                alt={product.name}
                fill
                priority={priority}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`cutout transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${side ? "group-hover:opacity-0 group-hover:[transform:perspective(800px)_translateY(-8px)_rotateY(75deg)]" : "group-hover:[transform:translateY(-8px)_scale(1.05)]"}`}
              />
              {side && (
                <Image
                  src={side}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="cutout opacity-0 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform:perspective(800px)_rotateY(-75deg)] group-hover:opacity-100 group-hover:[transform:perspective(800px)_translateY(-8px)_rotateY(0deg)]"
                />
              )}
            </div>
          )}
          <motion.div aria-hidden style={{ background: sheen }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <span className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.isSample && <span className="rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-bold tracking-wide text-leaf-700 backdrop-blur">Sample</span>}
            <StockBadge product={product} />
          </span>
          {product.images.length >= 3 && (
            <span className="glass absolute right-3 top-3 rounded-full px-2.5 py-1 text-[0.68rem] font-extrabold tracking-wider text-leaf-800">360°</span>
          )}
        </Link>

        {!out && (
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              add(toLine(product));
              setOpen(true);
            }}
            className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-leaf-800/95 text-sm font-bold text-white shadow-lift backdrop-blur transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-leaf-700 md:inset-x-3 md:w-auto md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
            aria-label={`Add ${product.name} to cart`}
          >
            <BagIcon width={17} height={17} /> <span className="hidden md:inline">Add to cart</span>
          </motion.button>
        )}
      </motion.div>

      <div className="mt-4 flex flex-1 flex-col px-1">
        <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-turmeric-600">{categoryName(product.category)}</p>
        <h3 className="mt-1.5 font-display text-[1.08rem] font-semibold leading-snug text-ink md:text-[1.2rem]">
          <Link href={`/product/${product.slug}`} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_1.5px] hover:text-leaf-700">
            {title}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">{brand ? `${brand} · ` : ""}{product.size}</p>
        <div className="mt-2">
          <Price price={product.price} mrp={product.mrp} size="sm" />
        </div>
      </div>
    </article>
  );
}
