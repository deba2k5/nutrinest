"use client";

import { motion, type MotionValue, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { buildTurntable } from "@/lib/turntable/client";
import type { BuildModel } from "@/lib/turntable/types";
import { SpinViewer } from "./spin-viewer";

type Props = {
  images: string[];
  name: string;
  /** Drive the angle from outside (degrees), for example from scroll. Turns off dragging and auto-spin. */
  angle?: MotionValue<number>;
  /** Auto-spin speed in degrees per second. 0 turns it off. */
  speed?: number;
  interactive?: boolean;
  showHint?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

type Live = { dragging: boolean; lastX: number; lastT: number; v: number; idleSince: number; touched: boolean };

/**
 * A real 3D turntable: the pack's outline is measured from its photos, the label is unwrapped around it,
 * and the result is lit and turned in WebGL. Highlights stay with the light while the label moves past them,
 * which is what makes it read as a turning object rather than a slideshow.
 */
export function Turntable({ images, name, angle, speed = 9, interactive = true, showHint = true, sizes = "(max-width: 1024px) 100vw, 50vw", priority, className }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
  const [touched, setTouched] = useState(false);
  const opts = useRef({ angle, speed, interactive, reduce });
  useEffect(() => {
    opts.current = { angle, speed, interactive, reduce };
  }, [angle, speed, interactive, reduce]);

  const key = images.slice(0, 4).join("|");

  useEffect(() => {
    const el = root.current;
    const hostEl = host.current;
    if (!el || !hostEl) return;
    let disposed = false;
    let teardown: (() => void) | null = null;
    let visible = false;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !teardown && !disposed) start();
    }, { rootMargin: "200px" });
    io.observe(el);

    let starting = false;
    async function start() {
      if (starting) return;
      starting = true;
      const model = await buildTurntable(images);
      if (disposed) return;
      if (!model.ok) { setState("failed"); return; }
      try {
        const THREE = await import("three");
        if (disposed) return;
        teardown = mount(THREE, model, hostEl!, () => visible, opts, () => { if (!disposed) setState("ready"); }, () => setTouched(true));
      } catch {
        if (!disposed) setState("failed");
      }
    }

    return () => {
      disposed = true;
      io.disconnect();
      teardown?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuild only when the photo set changes
  }, [key]);

  if (state === "failed") {
    return <SpinViewer images={images} name={name} angle={angle} autoSpin={!angle && speed > 0} showHint={showHint && interactive && !angle} sizes={sizes} priority={priority} className={className} />;
  }

  return (
    <div ref={root} className={`relative select-none ${className ?? ""}`}>
      {/* Grounding shadow */}
      <div aria-hidden className="absolute bottom-[5%] left-1/2 h-[6%] w-[44%] -translate-x-1/2 rounded-[50%] bg-ink/30 blur-xl" />
      {/* The photo shows until the 3D model is ready, then hands over. */}
      <div aria-hidden={state === "ready"} className={`absolute inset-0 mix-blend-multiply transition-opacity duration-700 ${state === "ready" ? "opacity-0" : "opacity-100"}`}>
        {images[0] && <Image src={images[0]} alt={state === "ready" ? "" : name} fill sizes={sizes} priority={priority} className="object-contain" />}
      </div>
      <div
        ref={host}
        role={angle ? "img" : "slider"}
        tabIndex={!angle && interactive ? 0 : undefined}
        aria-label={angle ? `${name}, turning` : `3D view of ${name}. Drag, or use the left and right arrow keys, to turn it.`}
        aria-valuemin={angle ? undefined : 0}
        aria-valuemax={angle ? undefined : 360}
        aria-valuenow={angle ? undefined : 0}
        className={`absolute inset-0 transition-opacity duration-700 ${state === "ready" ? "opacity-100" : "opacity-0"} ${!angle && interactive ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""}`}
      />
      {showHint && interactive && !angle && (
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: touched || state !== "ready" ? 0 : 1, y: touched ? 8 : 0 }}
          className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink/80 px-4 py-2 text-xs font-bold tracking-wide text-white backdrop-blur"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></svg>
          Drag to turn
        </motion.div>
      )}
    </div>
  );
}

type Three = typeof import("three");
type OptsRef = { current: { angle?: MotionValue<number>; speed: number; interactive: boolean; reduce: boolean | null } };

function mount(THREE: Three, m: BuildModel, hostEl: HTMLDivElement, isVisible: () => boolean, opts: OptsRef, onReady: () => void, onTouch: () => void) {
  const s = 1 / 100; // photo px → world units
  const half = (m.size / 2) * s;
  const yOf = (py: number) => (m.size / 2 - py) * s;
  const yTop = yOf(m.top), yBot = yOf(m.bottom);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  hostEl.appendChild(canvas);

  const scene = new THREE.Scene();
  // Framed like the photo: a narrow lens, looking very slightly down so the lid's top shows.
  const camera = new THREE.PerspectiveCamera(14, 1, 1, 100);
  const dist = half / Math.tan(THREE.MathUtils.degToRad(7));
  const elev = THREE.MathUtils.degToRad(6);
  camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
  camera.lookAt(0, 0, 0);

  // Lighting: soft studio fill, a key from front-left, a warm fill from the right and a rim from behind.
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e3d3, 1.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-4, 3, 6);
  const fill = new THREE.DirectionalLight(0xfff1dc, 0.45);
  fill.position.set(5, 1, 3);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1);
  rim.position.set(3, 4, -6);
  scene.add(key, fill, rim);

  // The pack: a surface of revolution following its measured outline, wrapped in the unwrapped label.
  const pts = m.profileY.map((py, i) => new THREE.Vector2(Math.max(m.profileR[i] * s, 0.002), yOf(py))).reverse();
  const body = new THREE.LatheGeometry(pts, 160);
  const pos = body.getAttribute("position");
  const uv = body.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) uv.setY(i, (yTop - pos.getY(i)) / (yTop - yBot));
  uv.needsUpdate = true;

  const label = new THREE.DataTexture(m.pixels, m.width, m.height, THREE.RGBAFormat);
  label.colorSpace = THREE.SRGBColorSpace;
  label.wrapS = THREE.RepeatWrapping;
  label.generateMipmaps = true;
  label.minFilter = THREE.LinearMipmapLinearFilter;
  label.magFilter = THREE.LinearFilter;
  label.anisotropy = renderer.capabilities.getMaxAnisotropy();
  label.needsUpdate = true;

  const skin = new THREE.MeshPhysicalMaterial({
    map: label,
    emissive: 0xffffff,
    emissiveMap: label,
    emissiveIntensity: 0.32,
    roughness: 0.48,
    metalness: 0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide,
  });
  const pack = new THREE.Group();
  pack.add(new THREE.Mesh(body, skin));

  // The lid's top face.
  const capGeo = new THREE.CircleGeometry(Math.max(m.profileR[0] * s, 0.01), 96);
  capGeo.rotateX(-Math.PI / 2);
  const capMat = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  capMat.color.setRGB(m.capColor[0], m.capColor[1], m.capColor[2], THREE.SRGBColorSpace);
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = yTop;
  pack.add(cap);
  scene.add(pack);

  const resize = () => {
    const w = hostEl.clientWidth, h = hostEl.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole photo square in view whatever the box shape.
    camera.fov = w >= h ? 14 : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(7)) / camera.aspect));
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(hostEl);
  resize();

  // Interaction
  const live: Live = { dragging: false, lastX: 0, lastT: 0, v: 0, idleSince: 0, touched: false };
  let deg = 0;
  const touch = () => { if (!live.touched) { live.touched = true; onTouch(); } };
  const down = (e: PointerEvent) => {
    if (opts.current.angle || !opts.current.interactive) return;
    touch();
    live.dragging = true; live.lastX = e.clientX; live.lastT = performance.now(); live.v = 0;
    hostEl.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!live.dragging) return;
    const now = performance.now();
    const d = (e.clientX - live.lastX) * 0.45;
    deg += d;
    live.v = (d / Math.max(1, now - live.lastT)) * 16; // degrees per frame
    live.lastX = e.clientX; live.lastT = now;
  };
  const up = () => {
    if (!live.dragging) return;
    live.dragging = false;
    live.idleSince = performance.now();
    live.v = Math.max(-12, Math.min(12, live.v));
  };
  const keydown = (e: KeyboardEvent) => {
    if (opts.current.angle || !opts.current.interactive) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    touch();
    live.v = (e.key === "ArrowRight" ? 1 : -1) * 30 * 0.07; // glides about 30°
    live.idleSince = performance.now();
  };
  hostEl.addEventListener("pointerdown", down);
  hostEl.addEventListener("pointermove", move);
  hostEl.addEventListener("pointerup", up);
  hostEl.addEventListener("pointercancel", up);
  hostEl.addEventListener("keydown", keydown);

  let raf = 0;
  let last = performance.now();
  let first = true;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!first && (!isVisible() || document.hidden)) return;
    const o = opts.current;
    if (o.angle) deg = o.angle.get();
    else if (!live.dragging) {
      if (Math.abs(live.v) > 0.01) { deg += live.v; live.v *= 0.93; }
      else if (!o.reduce && o.speed > 0 && now - live.idleSince > 2500) deg += o.speed * dt;
    }
    pack.rotation.y = THREE.MathUtils.degToRad(deg);
    hostEl.setAttribute("aria-valuenow", String(Math.round(((deg % 360) + 360) % 360)));
    renderer.render(scene, camera);
    if (first) { first = false; onReady(); }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    hostEl.removeEventListener("pointerdown", down);
    hostEl.removeEventListener("pointermove", move);
    hostEl.removeEventListener("pointerup", up);
    hostEl.removeEventListener("pointercancel", up);
    hostEl.removeEventListener("keydown", keydown);
    body.dispose(); capGeo.dispose(); skin.dispose(); capMat.dispose(); label.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
