"use client";

import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";
import { useRef } from "react";

/** A row of words that drifts sideways, speeds up and leans with scroll velocity. */
function Row({ words, base, outline }: { words: string[]; base: number; outline?: boolean }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skew = useTransform(velocity, [-2000, 2000], [reduce ? 0 : 8, reduce ? 0 : -8]);
  const dir = useRef(1);
  const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    if (boost.get() < 0) dir.current = -1;
    else if (boost.get() > 0) dir.current = 1;
    x.set(x.get() + dir.current * base * (delta / 1000) * (1 + Math.abs(boost.get())));
  });

  const content = words.map((w, i) => (
    <span key={i} className="flex items-center gap-8 pr-8">
      <span className={outline ? "stroke-text" : "text-leaf-800"}>{w}</span>
      <span aria-hidden className="text-[0.5em] text-turmeric-400">✦</span>
    </span>
  ));
  return (
    <div className="flex overflow-hidden whitespace-nowrap">
      <motion.div style={{ x: pos, skewX: skew }} className="flex font-display text-[13vw] leading-[1.05] md:text-[8.5rem]">
        {content}
        {content}
      </motion.div>
    </div>
  );
}

export function ScrollText() {
  return (
    <section aria-hidden className="overflow-hidden py-10 md:py-16">
      <Row words={["Daily nutrition", "Plant protein", "Ayurveda", "Fibre"]} base={-2.2} />
      <Row words={["Sealed", "Sold at MRP", "Full labels", "Tracked delivery"]} base={2.2} outline />
    </section>
  );
}
