"use client";

import { motion, MotionValue, type TargetAndTransition, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowIcon } from "../icons";
import { Typewriter } from "../typewriter";
import { useIntroDone } from "./intro";

const ease = [0.22, 1, 0.36, 1] as const;

export type HeroProduct = { slug: string; name: string; image: string };

const WORDS = ["your mornings.", "busy days.", "every age.", "the family."];

export function Hero({ products }: { products: HeroProduct[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const ready = useIntroDone();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { damping: 30, stiffness: 110 });
  const fade = useTransform(p, [0, 0.7], [1, 0]);
  const lift = useTransform(p, [0, 1], [0, reduce ? 0 : -120]);
  const bgX = useTransform(p, [0, 1], ["0%", reduce ? "0%" : "-18%"]);

  // Pointer parallax across the whole hero.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18 });
  const sy = useSpring(my, { stiffness: 70, damping: 18 });

  const [main, left, right] = products;
  const show = (delay: number, from: TargetAndTransition = { opacity: 0, y: 24 }) => ({
    initial: reduce ? (false as const) : from,
    animate: ready || reduce ? ({ opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 } as TargetAndTransition) : from,
    transition: { duration: 1.1, delay, ease },
  });

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-32 md:pt-36"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {/* light and depth */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-0 h-[38rem] w-[38rem] rounded-full bg-turmeric-200/55 blur-[120px]" />
        <div className="absolute -right-40 bottom-[-10rem] h-[36rem] w-[36rem] rounded-full bg-leaf-200/60 blur-[120px]" />
        <motion.p style={{ x: bgX }} className="stroke-text absolute -bottom-6 left-0 whitespace-nowrap font-display text-[24vw] leading-none opacity-40 lg:text-[16rem]">
          nutrition · nourish · nest
        </motion.p>
      </div>

      <div className="container-x relative grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-4">
        <motion.div style={{ opacity: fade, y: lift }} className="relative z-10">
          <motion.p className="eyebrow inline-flex items-center gap-3" {...show(0.05)}>
            <span className="h-px w-8 bg-turmeric-500" /> Daily nutrition · Protein · Ayurveda
          </motion.p>

          <h1 className="mt-6 text-[2.6rem] leading-[1.02] text-leaf-800 text-balance sm:text-6xl lg:text-[5.2rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" {...show(0.15, { opacity: 0, y: "100%" })}>Everyday nutrition</motion.span>
            </span>
            <span className="block min-h-[1.1em] pb-[0.08em] italic text-turmeric-500" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
              <motion.span className="inline-block" {...show(0.35, { opacity: 0, y: 20 })}>
                <span className="not-italic text-leaf-800">for </span>
                {ready || reduce ? <Typewriter words={WORDS} startDelay={500} /> : <span className="opacity-0">{WORDS[0]}</span>}
              </motion.span>
            </span>
          </h1>

          <motion.p className="mt-6 max-w-md text-lg text-muted" {...show(0.55)}>
            Genuine supplements, sealed and sold at their printed MRP, with every label detail on the page before you buy.
          </motion.p>

          <motion.div className="mt-9 flex flex-wrap gap-3" {...show(0.7)}>
            <Link href="/shop" className="btn btn-primary group h-14 px-8 text-[1.02rem]">
              Shop the range
              <ArrowIcon width={20} height={20} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="#story" className="btn btn-ghost group h-14 px-7">
              Our story
              <span className="grid h-6 w-6 place-items-center rounded-full bg-leaf-700/10 transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
            </Link>
          </motion.div>

          <motion.ul className="mt-10 grid max-w-md grid-cols-3 gap-3 text-[0.8rem] font-semibold text-leaf-800" {...show(0.85)}>
            {[
              ["₹799+", "Free delivery"],
              ["MRP", "Never inflated"],
              ["UPI", "Cards · WhatsApp"],
            ].map(([k, v]) => (
              <li key={k} className="rounded-2xl bg-white/70 px-3 py-3 shadow-soft ring-1 ring-ink/5 backdrop-blur">
                <span className="block font-display text-xl text-turmeric-500">{k}</span>
                {v}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* Product stage */}
        <div className="relative mx-auto aspect-square w-full max-w-[36rem]">
          <motion.div className="absolute inset-[6%] rounded-full bg-gradient-to-br from-turmeric-100 via-cream to-leaf-100 shadow-lift ring-1 ring-white" {...show(0.2, { opacity: 0, scale: 0.7 })} />
          <motion.div className="absolute inset-[1%]" {...show(0.4, { opacity: 0, rotate: -40 })}>
            <SealRing />
          </motion.div>

          {main && <Floater product={main} sx={sx} sy={sy} p={p} depth={26} scroll={-60} className="left-[22%] top-[12%] w-[56%]" float={[0, -12, 0]} dur={6} enter={show(0.45, { opacity: 0, y: 90, scale: 0.9 })} priority sizes="(max-width: 1024px) 60vw, 380px" />}
          {left && <Floater product={left} sx={sx} sy={sy} p={p} depth={52} scroll={-160} className="bottom-[4%] left-[0%] w-[38%]" float={[0, 9, 0]} dur={7} enter={show(0.65, { opacity: 0, x: -70, rotate: -10 })} sizes="(max-width: 1024px) 40vw, 240px" />}
          {right && <Floater product={right} sx={sx} sy={sy} p={p} depth={70} scroll={-240} className="bottom-[10%] right-[0%] w-[36%]" float={[0, -10, 0]} dur={8} enter={show(0.8, { opacity: 0, x: 70, rotate: 10 })} sizes="(max-width: 1024px) 40vw, 230px" />}

          <motion.div
            className="absolute right-[4%] top-[4%] grid h-24 w-24 place-items-center rounded-full bg-leaf-800 text-center text-[0.66rem] font-extrabold uppercase leading-tight tracking-[0.14em] text-turmeric-200 shadow-lift sm:h-28 sm:w-28"
            {...show(1.05, { opacity: 0, scale: 0, rotate: -90 })}
          >
            <span>
              Sealed
              <br />& sold
              <br />at MRP
            </span>
          </motion.div>
        </div>
      </div>

      {/* scroll cue */}
      <motion.a href="#story" aria-label="Scroll to our story" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.25em] text-leaf-700/70 md:flex" {...show(1.3, { opacity: 0, y: -10 })}>
        Scroll
        <span className="relative h-10 w-[1.5px] overflow-hidden rounded bg-leaf-700/15">
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-leaf-700" animate={reduce ? undefined : { y: ["-100%", "200%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
        </span>
      </motion.a>
    </section>
  );
}

type Enter = { initial: false | TargetAndTransition; animate: TargetAndTransition; transition: object };

type FloaterProps = {
  product: HeroProduct;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  p: MotionValue<number>;
  depth: number;
  scroll: number;
  className: string;
  float: number[];
  dur: number;
  enter: Enter;
  priority?: boolean;
  sizes: string;
};

/** One product on the stage: pointer parallax by depth, scroll parallax, an idle float, and a link to its page. */
function Floater({ product, sx, sy, p, depth, scroll, className, float, dur, enter, priority, sizes }: FloaterProps) {
  const reduce = useReducedMotion();
  const x = useTransform(sx, (v) => v * depth);
  const yPointer = useTransform(sy, (v) => v * depth);
  const yScroll = useTransform(p, [0, 1], [0, reduce ? 0 : scroll]);
  const y = useTransform(() => yPointer.get() + yScroll.get());
  return (
    // The outermost moving layer carries the multiply blend, so the photo's white background melts into the stage.
    <motion.div style={{ x, y }} className={`absolute mix-blend-multiply ${className}`}>
      <motion.div {...enter}>
        <motion.div animate={reduce ? undefined : { y: float }} transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}>
          <Link href={`/product/${product.slug}`} className="group relative block aspect-square" aria-label={product.name}>
            <Image src={product.image} alt={product.name} fill priority={priority} sizes={sizes} className="object-contain transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
          </Link>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** A seal: a dotted orbit with text on its top arc (clear of the packs below), swaying gently. */
function SealRing() {
  const reduce = useReducedMotion();
  return (
    <motion.svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden animate={reduce ? undefined : { rotate: [-5, 5, -5] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}>
      <defs>
        <path id="seal-arc" d="M 22,200 A 178,178 0 0,1 378,200" />
      </defs>
      <circle cx="200" cy="200" r="196" fill="none" stroke="var(--color-leaf-300)" strokeOpacity=".45" strokeDasharray="2 7" />
      <text fontSize="12" fontWeight="800" letterSpacing="4" fill="var(--color-leaf-700)" fillOpacity=".65" textAnchor="middle">
        <textPath href="#seal-arc" startOffset="50%">GENUINE · SEALED · AT PRINTED MRP</textPath>
      </text>
    </motion.svg>
  );
}
