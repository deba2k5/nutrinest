"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowIcon } from "../icons";
import { WordReveal } from "../reveal";

const ease = [0.22, 1, 0.36, 1] as const;

type Art = { src: string; alt: string };

export function Hero({ art }: { art: Art[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { damping: 30, stiffness: 120 });
  const y1 = useTransform(p, [0, 1], [0, reduce ? 0 : -140]);
  const y2 = useTransform(p, [0, 1], [0, reduce ? 0 : -60]);
  const y3 = useTransform(p, [0, 1], [0, reduce ? 0 : -220]);
  const rot = useTransform(p, [0, 1], [0, reduce ? 0 : 8]);
  const fade = useTransform(p, [0, 0.8], [1, 0]);

  const [a, b, c] = art;

  return (
    <section ref={ref} className="relative overflow-hidden">
      {/* soft sunrise behind everything */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-10 h-[34rem] w-[34rem] rounded-full bg-turmeric-200/50 blur-[110px]" />
        <div className="absolute -right-32 bottom-0 h-[30rem] w-[30rem] rounded-full bg-leaf-200/50 blur-[110px]" />
      </div>

      <div className="container-x relative grid items-center gap-10 pb-16 pt-10 md:pb-24 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-6">
        <motion.div style={{ opacity: fade }} className="relative z-10">
          <motion.p className="eyebrow" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
            Daily nutrition · Protein · Ayurveda
          </motion.p>
          <h1 className="mt-5 text-[2.75rem] leading-[1.02] text-leaf-800 sm:text-6xl lg:text-[5.4rem]">
            <WordReveal text="Everyday goodness," delay={0.1} />
            <br />
            <span className="italic text-turmeric-500" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
              <WordReveal text="beautifully kept." delay={0.35} />
            </span>
          </h1>
          <motion.p
            className="mt-6 max-w-md text-lg text-muted"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease }}
          >
            Genuine nutrition supplements at their printed MRP, with full ingredient and usage details on every product, packed with care.
          </motion.p>
          <motion.div
            className="mt-8 flex flex-wrap gap-3"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease }}
          >
            <Link href="/shop" className="btn btn-primary group h-14 px-8 text-[1.02rem]">
              Shop now
              <ArrowIcon width={20} height={20} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="#bestsellers" className="btn btn-ghost h-14 px-7">Explore the range</Link>
          </motion.div>
          <motion.ul
            className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-leaf-700"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
          >
            <li>✓ Free delivery above ₹799</li>
            <li>✓ UPI, cards & net banking</li>
            <li>✓ Order on WhatsApp</li>
          </motion.ul>
        </motion.div>

        <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
          <motion.div
            aria-hidden
            className="absolute inset-[8%] rounded-full border border-dashed border-leaf-300/60"
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-[14%] rounded-full bg-gradient-to-br from-turmeric-100 via-cream to-leaf-100 shadow-lift"
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease }}
          />
          {a && (
            <motion.div style={{ y: y2 }} className="absolute left-[24%] top-[14%] w-[52%]">
              <motion.div initial={reduce ? false : { y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.3, delay: 0.3, ease }}>
                <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift">
                  <Image src={a.src} alt={a.alt} fill priority sizes="(max-width: 1024px) 50vw, 300px" className="object-cover" />
                </motion.div>
              </motion.div>
            </motion.div>
          )}
          {b && (
            <motion.div style={{ y: y1, rotate: rot }} className="absolute bottom-[6%] left-[2%] w-[34%]">
              <motion.div initial={reduce ? false : { x: -60, opacity: 0, rotate: -12 }} animate={{ x: 0, opacity: 1, rotate: -6 }} transition={{ duration: 1.3, delay: 0.55, ease }}>
                <motion.div animate={reduce ? undefined : { y: [0, 8, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] shadow-lift ring-4 ring-cream">
                  <Image src={b.src} alt={b.alt} fill sizes="200px" className="object-cover" />
                </motion.div>
              </motion.div>
            </motion.div>
          )}
          {c && (
            <motion.div style={{ y: y3 }} className="absolute right-[1%] top-[40%] w-[32%]">
              <motion.div initial={reduce ? false : { x: 60, opacity: 0, rotate: 14 }} animate={{ x: 0, opacity: 1, rotate: 7 }} transition={{ duration: 1.3, delay: 0.7, ease }}>
                <motion.div animate={reduce ? undefined : { y: [0, -12, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] shadow-lift ring-4 ring-cream">
                  <Image src={c.src} alt={c.alt} fill sizes="200px" className="object-cover" />
                </motion.div>
              </motion.div>
            </motion.div>
          )}
          <motion.div
            className="absolute right-[6%] top-[8%] grid h-24 w-24 place-items-center rounded-full bg-leaf-700 text-center text-[0.7rem] font-bold uppercase leading-tight tracking-wider text-turmeric-200 shadow-lift sm:h-28 sm:w-28"
            initial={reduce ? false : { scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", damping: 14, delay: 1.1 }}
          >
            <span>
              Packed
              <br />
              with
              <br />
              care
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
