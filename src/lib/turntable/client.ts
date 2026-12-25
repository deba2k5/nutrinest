"use client";

import type { BuildResult } from "./types";

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, (r: BuildResult) => void>();
const cache = new Map<string, Promise<BuildResult>>();

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL("./turntable.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<{ id: number; result: BuildResult }>) => {
      waiting.get(e.data.id)?.(e.data.result);
      waiting.delete(e.data.id);
    };
  }
  return worker;
}

/** Photos are fetched through the site's own image optimiser, so the browser can read their pixels. */
const viaOptimiser = (src: string) => (src.startsWith("/") ? src : `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`);

/** Builds (once per set of photos) the outline and unwrapped label used by the 3D turntable. */
export function buildTurntable(images: string[]): Promise<BuildResult> {
  const key = images.slice(0, 4).join("|");
  let job = cache.get(key);
  if (!job) {
    job = new Promise<BuildResult>((resolve) => {
      if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return resolve({ ok: false, reason: "unsupported browser" });
      const id = nextId++;
      waiting.set(id, resolve);
      getWorker().postMessage({ id, urls: images.slice(0, 4).map(viaOptimiser) });
    });
    cache.set(key, job);
  }
  return job;
}
