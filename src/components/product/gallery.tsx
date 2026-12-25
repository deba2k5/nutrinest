"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const list = images.length ? images : [];
  return (
    <div className="lg:sticky lg:top-28">
      <div
        className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-[2rem] bg-turmeric-50 shadow-soft"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onPointerLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {list[i] && (
            <motion.div key={list[i]} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              <Image
                src={list[i]}
                alt={i === 0 ? name : `${name}, photo ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-300"
                style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {list.length > 1 && (
        <div className="mt-4 flex gap-3" role="group" aria-label="Product photos">
          {list.map((src, n) => (
            <button key={src} onClick={() => setI(n)} aria-label={`Show photo ${n + 1}`} aria-pressed={n === i} className={`relative h-20 w-16 overflow-hidden rounded-2xl ring-2 transition ${n === i ? "ring-leaf-700" : "ring-transparent opacity-70 hover:opacity-100"}`}>
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
