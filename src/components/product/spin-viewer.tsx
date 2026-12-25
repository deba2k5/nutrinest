"use client";

import { animate, motion, MotionValue, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";

type Props = {
  images: string[];
  name: string;
  /** Turn slowly on its own until the visitor touches it. */
  autoSpin?: boolean;
  /** Drive the angle from outside (for example from scroll progress), in degrees. Disables dragging. */
  angle?: MotionValue<number>;
  sizes?: string;
  priority?: boolean;
  className?: string;
  showHint?: boolean;
};

const DEG_PER_PX = 0.55;
const AUTO_DEG_PER_SEC = 12;

/**
 * A turntable built from the product's angle photos (front, side, back, side).
 * The angle maps onto the photo ring; neighbouring photos crossfade and the pack narrows slightly
 * mid-turn, so a handful of photos reads as a continuous rotation.
 */
export function SpinViewer({ images, name, autoSpin = true, angle: external, sizes = "(max-width: 1024px) 100vw, 50vw", priority, className, showHint = true }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10%" });
  const internal = useMotionValue(0);
  const angle = external ?? internal;
  const n = images.length;
  const step = 360 / n;
  const pos = useTransform(angle, (a) => (((a / step) % n) + n) % n);
  const squash = useTransform(pos, (f) => 1 - 0.07 * Math.sin(Math.PI * (f - Math.floor(f))));
  const [touched, setTouched] = useState(false);
  const drag = useRef<{ x: number; start: number; t: number; v: number } | null>(null);

  useAnimationFrame((_, delta) => {
    if (external || reduce || !autoSpin || touched || drag.current || !inView) return;
    internal.set(internal.get() + (AUTO_DEG_PER_SEC * delta) / 1000);
  });

  const settle = (target: number) => animate(internal, target, { type: "spring", stiffness: 120, damping: 22 });

  return (
    <div ref={ref} className={`relative select-none ${className ?? ""}`}>
      <div
        role={external ? "img" : "slider"}
        tabIndex={external ? undefined : 0}
        aria-label={external ? `${name}, turning` : `360° view of ${name}. Drag, or use the left and right arrow keys, to turn it.`}
        aria-valuemin={external ? undefined : 0}
        aria-valuemax={external ? undefined : 359}
        aria-valuenow={external ? undefined : Math.round(((internal.get() % 360) + 360) % 360)}
        className={`absolute inset-0 ${external ? "" : "cursor-grab touch-pan-y active:cursor-grabbing"}`}
        onPointerDown={(e) => {
          if (external) return;
          setTouched(true);
          internal.stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, start: internal.get(), t: performance.now(), v: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const now = performance.now();
          const next = d.start - (e.clientX - d.x) * DEG_PER_PX;
          d.v = (next - internal.get()) / Math.max(1, now - d.t);
          d.t = now;
          internal.set(next);
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          // Coast a little in the direction of the flick, then come to rest on the nearest photo.
          const coast = internal.get() + Math.max(-step, Math.min(step, d.v * 260));
          settle(Math.round(coast / step) * step);
        }}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          if (external) return;
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          setTouched(true);
          const base = Math.round(internal.get() / step) * step;
          settle(base + (e.key === "ArrowRight" ? step : -step));
        }}
      >
        {/* Grounding shadow */}
        <div aria-hidden className="absolute bottom-[7%] left-1/2 h-[6%] w-[46%] -translate-x-1/2 rounded-[50%] bg-ink/25 blur-xl" />
        {/* White panel multiplied onto the tint, so the photos' white backgrounds disappear without ghosting. */}
        <motion.div style={{ scaleX: squash }} className="absolute inset-0 bg-white mix-blend-multiply">
          {images.map((src, k) => (
            <Frame key={src} src={src} k={k} n={n} pos={pos} alt={k === 0 ? name : ""} sizes={sizes} priority={priority && k === 0} />
          ))}
        </motion.div>
      </div>

      {showHint && !external && (
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: touched ? 0 : 1, y: touched ? 8 : 0 }}
          className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-xs font-bold tracking-wide text-white backdrop-blur"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 8l4 4-4 4" /><path d="M7 8l-4 4 4 4" /><path d="M3 12h18" /></svg>
          Drag to rotate
        </motion.div>
      )}
    </div>
  );
}

function Frame({ src, k, n, pos, alt, sizes, priority }: { src: string; k: number; n: number; pos: MotionValue<number>; alt: string; sizes: string; priority?: boolean }) {
  // Between photo `lo` and the next one: `lo` stays underneath at full strength while the next fades in on top.
  // When the turn completes, the top photo becomes the new `lo` at the same strength, so there is no jump.
  // The crossfade is kept to the middle of each turn, so most of the time one clean photo shows.
  const ramp = (t: number) => {
    const u = Math.min(1, Math.max(0, (t - 0.3) / 0.4));
    return u * u * (3 - 2 * u);
  };
  const opacity = useTransform(pos, (f) => {
    const lo = Math.floor(f) % n;
    const t = f - Math.floor(f);
    if (k === lo) return 1;
    if (k === (lo + 1) % n) return ramp(t);
    return 0;
  });
  // A small sideways drift (outgoing leaves, incoming arrives) sells the turn.
  const x = useTransform(pos, (f) => {
    const lo = Math.floor(f) % n;
    const t = f - Math.floor(f);
    if (k === lo) return `${-t * 7}%`;
    if (k === (lo + 1) % n) return `${(1 - t) * 7}%`;
    return "0%";
  });
  const zIndex = useTransform(pos, (f) => (k === Math.floor(f) % n ? 1 : 2));
  return (
    <motion.div style={{ opacity, zIndex, x }} className="absolute inset-0">
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} draggable={false} className="object-contain" />
    </motion.div>
  );
}
