"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { CATEGORIES } from "@/config/store";
import type { Product } from "@/lib/types";
import { CloseIcon, SearchIcon } from "../icons";
import { ProductCard } from "../product-card";

const SORTS = [
  { v: "featured", l: "Featured" },
  { v: "price-asc", l: "Price: low to high" },
  { v: "price-desc", l: "Price: high to low" },
  { v: "name", l: "Name: A to Z" },
];

const PRICES = [
  { v: "", l: "Any price" },
  { v: "0-200", l: "Under ₹200" },
  { v: "200-400", l: "₹200 – ₹400" },
  { v: "400-", l: "Above ₹400" },
];

export function ShopView({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [, start] = useTransition();

  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "featured";
  const price = params.get("price") ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${path}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };

  // Search updates the URL after a short pause so typing stays smooth.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") !== q.trim()) set("q", q.trim());
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const shown = useMemo(() => {
    const term = (params.get("q") ?? "").toLowerCase();
    const [lo, hi] = price.split("-").map((n) => (n ? Number(n) * 100 : NaN));
    let list = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!term || `${p.name} ${p.description} ${p.ingredients}`.toLowerCase().includes(term)) &&
        (isNaN(lo) || p.price >= lo) &&
        (isNaN(hi) || p.price < hi),
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else list = [...list].sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || Number(b.stock > 0) - Number(a.stock > 0));
    return list;
  }, [products, category, price, sort, params]);

  const active = CATEGORIES.find((c) => c.slug === category);
  const filtersOn = !!(category || price || params.get("q"));
  const banner = products.filter((p) => p.images[0] && (!category || p.category === category)).slice(0, 3).map((p) => p.images[0]);

  return (
    <div className="container-x pb-10 pt-10 md:pt-14">
      <header className={`${active ? `tint-${active.slug}` : "bg-gradient-to-br from-turmeric-100 via-cream to-leaf-100"} relative isolate overflow-hidden rounded-[2.25rem] px-6 py-10 ring-1 ring-ink/5 md:px-12 md:py-14`}>
        <div aria-hidden className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/50 blur-3xl" />
        <div className="relative max-w-xl">
          <p className="eyebrow">{active ? "Category" : "The shop"}</p>
          <motion.h1 key={active?.slug ?? "all"} initial={{ opacity: 0, y: 18, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="mt-3 text-[2.6rem] leading-[1.05] text-leaf-800 md:text-7xl">
            {active ? active.name : <>All <span className="italic text-turmeric-500">products</span></>}
          </motion.h1>
          <p className="mt-3 max-w-sm text-muted">{active ? `${active.blurb}.` : "Everything in the NutriNest range."} All prices include taxes.</p>
        </div>
        {/* A few packs from this shelf, floating on the banner */}
        <div aria-hidden className="pointer-events-none absolute bottom-0 right-2 hidden h-full w-[42%] sm:block">
          <AnimatePresence mode="popLayout">
            {banner.map((src, i) => (
              <motion.div
                key={(active?.slug ?? "all") + src}
                className={`absolute aspect-square mix-blend-multiply ${["bottom-[6%] right-[30%] w-[46%]", "bottom-[2%] right-[2%] w-[38%]", "bottom-[30%] right-[58%] w-[30%]"][i]}`}
                initial={{ opacity: 0, y: 40, rotate: [0, 8, -8][i] }}
                animate={{ opacity: 1, y: 0, rotate: [0, 6, -6][i] }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.8, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image src={src} alt="" fill sizes="20vw" className="object-contain" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </header>

      <div className="sticky top-[4.6rem] z-30 -mx-5 mt-8 bg-cream/85 px-5 py-3 backdrop-blur-xl md:static md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" width={20} height={20} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="field rounded-full pl-12 pr-11" type="search" enterKeyHint="search" />
            {q && (
              <button onClick={() => setQ("")} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-leaf-50" aria-label="Clear search">
                <CloseIcon width={16} height={16} />
              </button>
            )}
          </label>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <label>
              <span className="sr-only">Price range</span>
              <select value={price} onChange={(e) => set("price", e.target.value)} className="field rounded-full pr-8 sm:w-44">
                {PRICES.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Sort by</span>
              <select value={sort} onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)} className="field rounded-full pr-8 sm:w-52">
                {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0" role="group" aria-label="Category">
          {[{ slug: "", name: "All" }, ...CATEGORIES].map((c) => {
            const on = category === c.slug;
            return (
              <button key={c.slug} onClick={() => set("category", c.slug)} aria-pressed={on} className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${on ? "text-white" : "bg-white text-ink shadow-[inset_0_0_0_1.5px_#e3e0d4] hover:bg-leaf-50"}`}>
                {on && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-leaf-700" transition={{ type: "spring", damping: 28, stiffness: 300 }} />}
                <span className="relative">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-muted">
        <p aria-live="polite">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
        {filtersOn && (
          <button
            onClick={() => {
              setQ("");
              router.replace(path, { scroll: false });
            }}
            className="font-bold text-leaf-700 underline-offset-4 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white p-12 text-center shadow-soft">
          {products.length === 0 ? (
            <>
              <p className="font-display text-3xl text-leaf-800">Products coming soon</p>
              <p className="mt-2 text-muted">Our first products are on their way. Please check back shortly.</p>
            </>
          ) : (
            <>
              <p className="font-display text-3xl text-leaf-800">Nothing matches that yet</p>
              <p className="mt-2 text-muted">Try another word, or clear the filters to see everything.</p>
            </>
          )}
        </div>
      ) : (
        <motion.ul layout className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={p} priority={i < 4} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
