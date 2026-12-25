"use client";

import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowIcon } from "../icons";

export type CategoryTile = { slug: string; name: string; blurb: string; count: number; images: string[]; fallback: string };

const FAN = [
  { cls: "left-[30%] top-[6%] w-[46%] z-[3]", r: 0, depth: 1 },
  { cls: "left-[6%] top-[18%] w-[38%] z-[2]", r: -9, depth: 1.8 },
  { cls: "right-[4%] top-[20%] w-[36%] z-[1]", r: 9, depth: 2.4 },
];

export function Categories({ tiles }: { tiles: CategoryTile[] }) {
  return (
    <div className="mt-12 grid gap-5 md:grid-cols-3">
      {tiles.map((t, i) => (
        <Tile key={t.slug} tile={t} index={i} />
      ))}
    </div>
  );
}

function Tile({ tile, index }: { tile: CategoryTile; index: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const pics = tile.images.slice(0, 3);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        ref={ref}
        href={`/shop?category=${tile.slug}`}
        className={`tint-${tile.slug} group relative isolate flex h-[26rem] flex-col justify-end overflow-hidden rounded-[2.25rem] p-7 shadow-soft ring-1 ring-ink/5 transition-shadow duration-500 hover:shadow-lift md:h-[30rem]`}
      >
        <div aria-hidden className="absolute left-1/2 top-[32%] h-[55%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60 blur-3xl" />
        {pics.length ? (
          pics.map((src, k) => <Layer key={src} src={src} fan={FAN[k]} progress={scrollYProgress} reduce={!!reduce} />)
        ) : (
          <div className="absolute inset-x-[18%] top-[6%] aspect-square">
            <Image src={tile.fallback} alt="" fill sizes="30vw" className="rounded-[1.5rem] object-cover" />
          </div>
        )}
        <div className="relative z-10 rounded-[1.5rem] bg-white/70 p-5 ring-1 ring-white backdrop-blur-md">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-turmeric-600">{tile.count} {tile.count === 1 ? "product" : "products"}</p>
              <h3 className="mt-1 text-[1.75rem] text-leaf-800">{tile.name}</h3>
              <p className="mt-0.5 text-sm text-muted">{tile.blurb}</p>
            </div>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-leaf-800 text-white transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-rotate-45">
              <ArrowIcon width={18} height={18} />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function Layer({ src, fan, progress, reduce }: { src: string; fan: (typeof FAN)[number]; progress: MotionValue<number>; reduce: boolean }) {
  // Back layers travel further than the front one, which gives the card its depth as it scrolls past.
  const y = useTransform(progress, [0, 1], [reduce ? 0 : 50 * fan.depth, reduce ? 0 : -50 * fan.depth]);
  return (
    // Blend on the moving layer itself so the white photo background melts into the tinted card.
    <motion.div style={{ y, rotate: fan.r }} className={`absolute aspect-square mix-blend-multiply ${fan.cls}`}>
      <div className={`relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${fan.r < 0 ? "group-hover:-translate-x-3 group-hover:-rotate-3" : fan.r > 0 ? "group-hover:translate-x-3 group-hover:rotate-3" : "group-hover:-translate-y-3 group-hover:scale-105"}`}>
        <Image src={src} alt="" fill sizes="(max-width: 768px) 45vw, 15vw" className="object-contain" />
      </div>
    </motion.div>
  );
}
