"use client";

import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { buildTurntable } from "@/lib/turntable/client";
import { attachSpinner } from "@/lib/turntable/shared-renderer";

type Props = {
  images: string[];
  name: string;
  sizes: string;
  priority?: boolean;
  /** Degrees per second while idle, and while the card is hovered. */
  speed?: number;
  hoverSpeed?: number;
};

/**
 * A product's pack turning slowly in 3D inside a card. It shows the front photo until the 3D pack is ready,
 * then hands over. One frame at a time, so photos never overlap; when 3D isn't possible the photo stays.
 */
export function CardSpin({ images, name, sizes, priority, speed = 14, hoverSpeed = 60 }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const [drawn, setDrawn] = useState(false);
  const canTurn = images.length >= 3 && !reduce;
  const key = images.slice(0, 4).join("|");

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!canTurn || !el || !cv) return;
    let disposed = false;
    let detach: (() => void) | null = null;
    let visible = false;
    let started = false;

    // Canvas pixels follow its size on screen (at most 2× for sharp phones).
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
    });
    ro.observe(cv);

    // Turning: slow when idle, quicker while the card is hovered, eased between the two.
    const card = el.closest("article") ?? el;
    let target = speed, current = speed, deg = 0, last = performance.now();
    const enter = () => { target = hoverSpeed; };
    const leave = () => { target = speed; };
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    const angle = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      current += (target - current) * Math.min(1, dt * 4);
      deg += current * dt;
      return deg;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) last = performance.now();
      if (visible && !started) {
        started = true;
        void (async () => {
          const model = await buildTurntable(images);
          if (disposed || !model.ok) return;
          try {
            const stop = await attachSpinner(cv, model, angle, () => visible, () => { if (!disposed) setDrawn(true); });
            if (disposed) stop();
            else detach = stop;
          } catch {
            /* the photo stays */
          }
        })();
      }
    }, { rootMargin: "150px" });
    io.observe(el);

    return () => {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      detach?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuild only when the photo set changes
  }, [key, canTurn, speed, hoverSpeed]);

  return (
    <div ref={root} className="absolute inset-0">
      {images[0] && (
        <Image
          src={images[0]}
          alt={name}
          fill
          priority={priority}
          sizes={sizes}
          className={`cutout ${drawn ? "invisible" : "transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:[transform:translateY(-6px)_scale(1.04)]"}`}
        />
      )}
      {canTurn && (
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 h-full w-full mix-blend-multiply ${drawn ? "visible" : "invisible"}`}
        />
      )}
    </div>
  );
}
