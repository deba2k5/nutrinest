"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { SpinViewer } from "./spin-viewer";

const ease = [0.22, 1, 0.36, 1] as const;

export function Gallery({ images, name, category }: { images: string[]; name: string; category: string }) {
  const canSpin = images.length >= 3;
  const [mode, setMode] = useState<"spin" | "photo">(canSpin ? "spin" : "photo");
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  return (
    <div className="lg:sticky lg:top-28">
      <div className={`tint-${category} relative aspect-square overflow-hidden rounded-[2.25rem] shadow-soft ring-1 ring-ink/5`}>
        {/* soft light behind the pack */}
        <div aria-hidden className="absolute left-1/2 top-[42%] h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60 blur-3xl" />

        <AnimatePresence mode="wait" initial={false}>
          {mode === "spin" ? (
            // The viewer blends its own white panel, so it sits in a plain (untransformed) box.
            <motion.div key="spin" className="absolute inset-[6%] mix-blend-multiply" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
              <SpinViewer images={images} name={name} priority className="h-full w-full" />
            </motion.div>
          ) : (
            <motion.div
              key={`photo-${i}`}
              className="absolute inset-[6%] cursor-zoom-in overflow-hidden bg-white mix-blend-multiply"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.45, ease }}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onPointerLeave={() => setZoom(null)}
            >
              {images[i] && (
                <Image
                  src={images[i]}
                  alt={i === 0 ? name : `${name}, photo ${i + 1}`}
                  fill
                  priority={!canSpin && i === 0}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain transition-transform duration-300 ease-out"
                  style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {canSpin && (
          <div className="glass absolute left-4 top-4 flex rounded-full p-1 text-xs font-bold" role="group" aria-label="View">
            {(["spin", "photo"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className="relative rounded-full px-3.5 py-1.5">
                {mode === m && <motion.span layoutId="gallery-mode" className="absolute inset-0 rounded-full bg-leaf-700" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span className={`relative ${mode === m ? "text-white" : "text-leaf-800"}`}>{m === "spin" ? "360°" : "Photos"}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1" role="group" aria-label="Product photos">
          {images.map((src, n) => {
            const on = mode === "photo" && n === i;
            return (
              <button
                key={src}
                onClick={() => { setMode("photo"); setI(n); }}
                aria-label={`Show photo ${n + 1}`}
                aria-pressed={on}
                className={`tint-${category} relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl ring-2 transition-all duration-300 ${on ? "ring-leaf-700" : "ring-transparent opacity-75 hover:-translate-y-0.5 hover:opacity-100"}`}
              >
                <Image src={src} alt="" fill sizes="80px" className="cutout p-1.5" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
