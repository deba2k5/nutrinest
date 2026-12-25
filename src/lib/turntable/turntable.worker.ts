/// <reference lib="webworker" />
// Builds a 3D-ready model of a round pack (bottle or jar) from its studio photos, off the main thread.
//
// Photos are on a white background, taken as the pack turns: front, right side, back, left side
// (or front, right side, left side when there are three). From them we measure the pack's outline
// (its radius at every height) and unwrap the label into one continuous strip that wraps around it.

import type { BuildRequest, BuildResult } from "./types";

const S = 800; // working resolution for every photo

type Photo = { px: Uint8ClampedArray; L: Int16Array; R: Int16Array; top: number; bottom: number; left: number; right: number; cx: number };

function isBackground(px: Uint8ClampedArray, i: number) {
  const r = px[i], g = px[i + 1], b = px[i + 2];
  const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
  return mn >= 244 && mx - mn <= 8;
}

function measure(px: Uint8ClampedArray): Photo {
  const L = new Int16Array(S).fill(-1);
  const R = new Int16Array(S).fill(-1);
  let top = -1, bottom = -1, left = S, right = -1;
  for (let y = 0; y < S; y++) {
    let l = -1, r = -1, count = 0;
    for (let x = 0; x < S; x++) {
      if (!isBackground(px, (y * S + x) * 4)) {
        if (l < 0) l = x;
        r = x;
        count++;
      }
    }
    if (count > 12 && r - l > 16) {
      L[y] = l; R[y] = r;
      if (top < 0) top = y;
      bottom = y;
      left = Math.min(left, l); right = Math.max(right, r);
    }
  }
  const centres: number[] = [];
  for (let y = top; y <= bottom; y++) if (L[y] >= 0) centres.push((L[y] + R[y]) / 2);
  centres.sort((a, b) => a - b);
  return { px, L, R, top, bottom, left, right, cx: centres[centres.length >> 1] ?? S / 2 };
}

function median(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  return v.length ? v[v.length >> 1] : 0;
}

function sample(p: Photo, x: number, y: number, out: number[]) {
  const x0 = Math.max(0, Math.min(S - 2, Math.floor(x)));
  const f = Math.max(0, Math.min(1, x - x0));
  const i = (y * S + x0) * 4;
  out[0] = p.px[i] * (1 - f) + p.px[i + 4] * f;
  out[1] = p.px[i + 1] * (1 - f) + p.px[i + 5] * f;
  out[2] = p.px[i + 2] * (1 - f) + p.px[i + 6] * f;
}

async function build(urls: string[]): Promise<BuildResult> {
  const canvas = new OffscreenCanvas(S, S);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { ok: false, reason: "no 2d context" };

  const photos: Photo[] = [];
  for (const url of urls.slice(0, 4)) {
    const res = await fetch(url);
    if (!res.ok) return { ok: false, reason: `photo failed to load (${res.status})` };
    const bmp = await createImageBitmap(await res.blob());
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, S, S);
    ctx.drawImage(bmp, 0, 0, S, S);
    bmp.close();
    photos.push(measure(ctx.getImageData(0, 0, S, S).data));
  }

  // Keep only real turntable shots: same height and similar width as the front photo, in order from the front.
  const front = photos[0];
  if (!front || front.top < 0) return { ok: false, reason: "no pack found in the front photo" };
  const fh = front.bottom - front.top, fw = front.right - front.left;
  let n = 0;
  for (const p of photos) {
    if (p.top < 0) break;
    const h = p.bottom - p.top, w = p.right - p.left;
    if (Math.abs(h - fh) / fh > 0.08 || Math.abs(w - fw) / fw > 0.3) break;
    n++;
  }
  const angles = n >= 4 ? [0, 90, 180, 270] : n === 3 ? [0, 90, 270] : null;
  if (!angles) return { ok: false, reason: "not enough turntable photos" };
  const shots = photos.slice(0, angles.length);

  // Outline: the median half-width across photos at each height, then smoothed.
  // White packs on a white background lose their edges in some rows (only the printed label is seen there),
  // which shows up as narrow dips. A morphological closing (rolling max, then rolling min) fills those dips
  // while keeping real steps such as the shoulder under the lid.
  const raw0 = new Float32Array(S);
  for (let y = 0; y < S; y++) raw0[y] = median(shots.map((p) => (p.L[y] >= 0 ? (p.R[y] - p.L[y]) / 2 : 0)));
  const C = 24;
  const dil = new Float32Array(S);
  for (let y = 0; y < S; y++) {
    let m = 0;
    for (let k = -C; k <= C; k++) { const yy = y + k; if (yy >= 0 && yy < S) m = Math.max(m, raw0[yy]); }
    dil[y] = m;
  }
  let y0 = 0, y1 = S - 1;
  while (y0 < S && raw0[y0] <= 0) y0++;
  while (y1 > y0 && raw0[y1] <= 0) y1--;
  const raw = new Float32Array(S);
  for (let y = 0; y < S; y++) {
    let m = Infinity;
    for (let k = -C; k <= C; k++) { const yy = y + k; if (yy >= 0 && yy < S) m = Math.min(m, dil[yy]); }
    // Never grow past the real outline at the very top and bottom of the pack.
    raw[y] = y >= y0 && y <= y1 ? m : 0;
  }
  const med = new Float32Array(S);
  for (let y = 0; y < S; y++) {
    const w: number[] = [];
    for (let k = -4; k <= 4; k++) w.push(raw[Math.max(0, Math.min(S - 1, y + k))]);
    med[y] = median(w);
  }
  const radius = new Float32Array(S);
  for (let y = 0; y < S; y++) {
    let s = 0, c = 0;
    for (let k = -2; k <= 2; k++) { const v = med[Math.max(0, Math.min(S - 1, y + k))]; if (v > 0) { s += v; c++; } }
    radius[y] = c >= 3 ? s / c : 0;
  }
  let top = 0, bottom = S - 1;
  while (top < S && radius[top] < 6) top++;
  while (bottom > top && radius[bottom] < 6) bottom--;
  if (bottom - top < 80) return { ok: false, reason: "pack too small" };

  // Unwrap the label. For each angle around the pack, prefer the photo that faced it most directly,
  // and blend neighbouring photos where they overlap.
  const W = 2048, H = bottom - top + 1;
  const pano = new Uint8ClampedArray(W * H * 4);
  const N = shots.length;
  const sinPhi = shots.map(() => new Float32Array(W));
  const weight = shots.map(() => new Float32Array(W));
  for (let u = 0; u < W; u++) {
    const theta = (u / W) * Math.PI * 2;
    for (let k = 0; k < N; k++) {
      let phi = theta - (angles[k] * Math.PI) / 180;
      phi = ((phi + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      const c = Math.cos(phi);
      weight[k][u] = Math.abs(phi) < (100 * Math.PI) / 180 ? Math.pow(Math.max(c, 0), 6) + 1e-4 : 0;
      sinPhi[k][u] = Math.max(-0.985, Math.min(0.985, Math.sin(phi)));
    }
  }
  const col = [0, 0, 0];
  for (let yi = 0; yi < H; yi++) {
    const y = top + yi;
    const r = radius[y];
    for (let u = 0; u < W; u++) {
      let sr = 0, sg = 0, sb = 0, sw = 0;
      for (let k = 0; k < N; k++) {
        const w = weight[k][u];
        if (!w) continue;
        const p = shots[k];
        sample(p, p.cx + r * sinPhi[k][u], y, col);
        sr += col[0] * w; sg += col[1] * w; sb += col[2] * w; sw += w;
      }
      const o = (yi * W + u) * 4;
      pano[o] = sr / sw; pano[o + 1] = sg / sw; pano[o + 2] = sb / sw; pano[o + 3] = 255;
    }
  }

  // Colour of the lid's top face: the average of the top few rows at the centre of the front photo.
  let cr = 0, cg = 0, cb = 0, cc = 0;
  for (let y = top; y < top + Math.max(3, (bottom - top) * 0.025); y++) {
    for (let x = Math.round(front.cx - radius[y] * 0.4); x <= front.cx + radius[y] * 0.4; x++) {
      const i = (y * S + x) * 4; cr += front.px[i]; cg += front.px[i + 1]; cb += front.px[i + 2]; cc++;
    }
  }

  // The outline as (height, radius) points, every 3 px, always ending exactly at the bottom row.
  const profileY: number[] = [], profileR: number[] = [];
  for (let y = top; y < bottom; y += 3) { profileY.push(y); profileR.push(radius[y]); }
  profileY.push(bottom); profileR.push(radius[bottom]);

  return {
    ok: true,
    size: S,
    top,
    bottom,
    profileY,
    profileR,
    width: W,
    height: H,
    pixels: pano,
    capColor: [cr / cc / 255, cg / cc / 255, cb / cc / 255],
    frames: N,
  };
}

self.onmessage = async (e: MessageEvent<BuildRequest>) => {
  const { id, urls } = e.data;
  try {
    const result = await build(urls);
    if (result.ok) (self as unknown as Worker).postMessage({ id, result }, [result.pixels.buffer]);
    else (self as unknown as Worker).postMessage({ id, result });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, result: { ok: false, reason: String(err) } });
  }
};
