"use client";

import type { BuildModel } from "./types";
import { createPackScene } from "./scene";

type Three = typeof import("three");
type PackScene = ReturnType<typeof createPackScene>;

/**
 * One hidden WebGL renderer draws every small spinner on the page (product cards), then copies each frame
 * into that card's own 2D canvas. Browsers allow only a handful of live WebGL contexts, so a grid of cards
 * must not each open one.
 */
type Job = {
  target: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  pack: PackScene;
  deg: () => number;
  visible: () => boolean;
  onDrawn?: () => void;
};

let THREE: Three | null = null;
let renderer: import("three").WebGLRenderer | null = null;
const jobs = new Set<Job>();
let raf = 0;
let lastTick = 0;
let curW = 0, curH = 0;

async function ensure() {
  if (renderer) return renderer;
  THREE = await import("three");
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  return renderer;
}

function tick(now: number) {
  raf = jobs.size ? requestAnimationFrame(tick) : 0;
  // About 30 frames a second is plenty for a slow turn and keeps phones cool.
  if (now - lastTick < 32 || document.hidden || !renderer || !THREE) return;
  lastTick = now;
  for (const j of jobs) {
    if (!j.visible()) continue;
    const w = j.target.width, h = j.target.height;
    if (!w || !h) continue;
    // Resizing reallocates the drawing buffer, so only do it when a card's size actually differs.
    if (w !== curW || h !== curH) { renderer.setSize(w, h, false); curW = w; curH = h; }
    j.pack.fit(w, h);
    j.pack.pack.rotation.y = THREE.MathUtils.degToRad(j.deg());
    renderer.render(j.pack.scene, j.pack.camera);
    j.ctx.clearRect(0, 0, w, h);
    j.ctx.drawImage(renderer.domElement, 0, 0, w, h);
    if (j.onDrawn) { const f = j.onDrawn; j.onDrawn = undefined; f(); }
  }
}

/** Starts drawing a turning pack into `target`. Returns a function that stops it and frees its memory. */
export async function attachSpinner(target: HTMLCanvasElement, model: BuildModel, deg: () => number, visible: () => boolean, onDrawn?: () => void) {
  const r = await ensure();
  const ctx = target.getContext("2d");
  if (!ctx || !THREE) throw new Error("no canvas");
  const job: Job = { target, ctx, pack: createPackScene(THREE, model, Math.min(4, r.capabilities.getMaxAnisotropy())), deg, visible, onDrawn };
  jobs.add(job);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => {
    jobs.delete(job);
    job.pack.dispose();
  };
}
