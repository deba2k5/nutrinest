"use client";

import { AnimatePresence, motion, MotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { SpinViewer } from "../product/spin-viewer";

const CHAPTERS = [
  { k: "Choose", t: "A short shelf, chosen with care.", d: "Daily multivitamins and minerals, plant protein and fibre, and Ayurvedic herbal blends. A small range we can know well." },
  { k: "Read", t: "The whole label, before you pay.", d: "Every product page lists ingredients, nutrition per serving, how to use it, who it suits and the safety notes printed on the pack." },
  { k: "Pay fairly", t: "The printed MRP. Nothing invented.", d: "Prices include all taxes. No inflated MRPs, no countdown timers, no made-up offers. Pay by UPI, card, net banking or on WhatsApp." },
  { k: "Receive", t: "Sealed, packed by hand, tracked.", d: "Follow your order from packed to delivered. Delivery is ₹49, and free once your order crosses ₹799." },
];

type Props = { images: string[]; name: string; slug: string; category: string };

/** A pinned, scroll-driven story: four short chapters while a real product turns through its angle photos. */
export function Story({ images, name, slug, category }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const angle = useTransform(p, [0, 1], [0, reduce ? 0 : 540]);
  const scale = useTransform(p, [0, 0.15, 0.85, 1], [0.86, 1, 1, 0.92]);
  const ring = useTransform(p, [0, 1], [0, 1]);
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(v * CHAPTERS.length * 0.999))));
  });

  const c = CHAPTERS[active];

  return (
    <section id="story" ref={ref} className="relative h-[420vh] scroll-mt-0 bg-leaf-900 text-leaf-50" aria-label="How NutriNest works">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div aria-hidden className="absolute -left-40 top-1/4 h-[30rem] w-[30rem] rounded-full bg-turmeric-500/15 blur-[130px]" />
        <div aria-hidden className="absolute -right-40 bottom-0 h-[32rem] w-[32rem] rounded-full bg-leaf-500/25 blur-[130px]" />

        <div className="container-x relative grid w-full items-center gap-6 pt-16 md:grid-cols-[1fr_1fr] md:gap-12 md:pt-0">
          {/* Text */}
          <div className="order-2 md:order-1">
            <p className="eyebrow !text-turmeric-300">How it works</p>
            <div className="mt-3 flex items-baseline gap-4 font-display md:mt-5">
              <span className="relative inline-block h-[1em] overflow-hidden text-5xl text-white md:text-8xl">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={active} className="block" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                    0{active + 1}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="text-xl text-leaf-300 md:text-2xl">/ 0{CHAPTERS.length}</span>
            </div>
            <div className="relative mt-3 min-h-[12.5rem] md:mt-5 md:min-h-[15rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={active} initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -16, filter: "blur(6px)" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="font-sans text-sm font-extrabold uppercase tracking-[0.2em] text-turmeric-300">{c.k}</p>
                  <h2 className="mt-2 text-[1.75rem] leading-tight text-white text-balance md:mt-3 md:text-5xl">{c.t}</h2>
                  <p className="mt-3 max-w-md text-[0.95rem] text-leaf-200 md:mt-4 md:text-lg">{c.d}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            {/* chapter rail */}
            <ol className="mt-6 flex gap-2" aria-label="Chapters">
              {CHAPTERS.map((ch, i) => (
                <RailBar key={ch.k} label={ch.k} progress={ring} from={i / CHAPTERS.length} to={(i + 1) / CHAPTERS.length} />
              ))}
            </ol>
            <Link href={`/product/${slug}`} className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-turmeric-200 underline-offset-4 hover:underline">
              See {name} in 360° →
            </Link>
          </div>

          {/* Turning product */}
          <motion.div style={{ scale }} className="order-1 mx-auto w-[min(56vw,30rem)] md:order-2 md:w-[min(42vw,30rem)]">
            <div className={`tint-${category} relative isolate aspect-square overflow-hidden rounded-full shadow-[0_40px_120px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/20`}>
              <div aria-hidden className="absolute inset-[18%] rounded-full bg-white/60 blur-2xl" />
              <div className="absolute inset-[12%] mix-blend-multiply">
                <SpinViewer images={images} name={name} angle={angle} autoSpin={false} showHint={false} sizes="(max-width: 768px) 78vw, 480px" className="h-full w-full" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function RailBar({ label, progress, from, to }: { label: string; progress: MotionValue<number>; from: number; to: number }) {
  const scaleX = useTransform(progress, [from, to], [0, 1]);
  return (
    <li className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
      <motion.span className="block h-full origin-left rounded-full bg-turmeric-300" style={{ scaleX }} />
      <span className="sr-only">{label}</span>
    </li>
  );
}
