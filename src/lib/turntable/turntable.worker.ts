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

  // Each photo's own scale: its pack can be a few percent wider or narrower than the shared outline.
  const N = shots.length;
  const scale = shots.map((p) => {
    const ratios: number[] = [];
    for (let y = top; y <= bottom; y += 4) if (p.L[y] >= 0 && radius[y] > 0) ratios.push((p.R[y] - p.L[y]) / 2 / radius[y]);
    const m = median(ratios);
    return m > 0.85 && m < 1.15 ? m : 1;
  });
  const xAt = (k: number, y: number, phi: number) => shots[k].cx + radius[y] * scale[k] * Math.max(-0.985, Math.min(0.985, Math.sin(phi)));

  // Stitching. Every angle comes from exactly one photo (no see-through blending, so words are never doubled).
  // Between two neighbouring photos the seam runs through the plainest nearby strip of label, where any
  // small misfit between the photos can't be seen.
  // Kept in order around the pack, 0–360°, so each seam sits between neighbours.
  const est = estimateAngles(shots, angles, radius, scale, top, bottom).map((a) => (((a % 360) + 360) % 360) * DEG);
  const seams: number[] = []; // seams[k]: angle where photo k hands over to photo k+1
  for (let k = 0; k < N; k++) {
    const a0 = est[k], a1 = est[(k + 1) % N] + (k + 1 === N ? Math.PI * 2 : 0);
    const mid = (a0 + a1) / 2;
    let bestS = mid, bestE = Infinity;
    for (let d = -22; d <= 22; d += 1) {
      const sAng = mid + d * DEG;
      const p0 = sAng - a0, p1 = sAng - a1;
      if (Math.abs(p0) > 78 * DEG || Math.abs(p1) > 78 * DEG) continue;
      let e = 0;
      for (let y = top + 4; y < bottom - 4; y += 3) {
        for (const [kk, ph] of [[k, p0], [(k + 1) % N, p1]] as const) {
          const x = xAt(kk, y, ph);
          e += Math.abs(grey(shots[kk], x + 2, y) - grey(shots[kk], x - 2, y)) + Math.abs(grey(shots[kk], x, y + 2) - grey(shots[kk], x, y - 2));
        }
      }
      e *= 1 + Math.abs(d) / 60; // prefer seams near the middle when strips are equally plain
      if (e < bestE) { bestE = e; bestS = sAng; }
    }
    seams.push(bestS);
  }

  const W = 2048, H = bottom - top + 1;
  const pano = new Uint8ClampedArray(W * H * 4);
  const FEATHER = 1.5 * DEG;
  // For each column: the photo it comes from, and (near a seam) the neighbour it blends into over a hair's width.
  const own = new Int8Array(W), other = new Int8Array(W), mix = new Float32Array(W);
  const phiOf = (k: number, theta: number) => wrap(theta - est[k]);
  for (let u = 0; u < W; u++) {
    const theta = (u / W) * Math.PI * 2;
    // Find the segment [seams[k-1], seams[k]) that belongs to photo k.
    let k = 0;
    for (let j = 0; j < N; j++) {
      const start = seams[(j - 1 + N) % N], end = seams[j];
      // Both measured forward from the segment's start.
      const tt = ((theta - start) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const ll = ((end - start) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) || Math.PI * 2;
      if (tt < ll) { k = j; break; }
    }
    own[u] = k; other[u] = k; mix[u] = 0;
    const toEnd = wrap(seams[k] - theta), fromStart = wrap(theta - seams[(k - 1 + N) % N]);
    if (Math.abs(toEnd) < FEATHER) { other[u] = (k + 1) % N; mix[u] = 0.5 - toEnd / (2 * FEATHER); }
    else if (Math.abs(fromStart) < FEATHER) { other[u] = (k - 1 + N) % N; mix[u] = 0.5 - fromStart / (2 * FEATHER); }
  }
  const col = [0, 0, 0], col2 = [0, 0, 0];
  for (let yi = 0; yi < H; yi++) {
    const y = top + yi;
    for (let u = 0; u < W; u++) {
      const theta = (u / W) * Math.PI * 2;
      const k = own[u];
      sample(shots[k], xAt(k, y, phiOf(k, theta)), y, col);
      const m = mix[u];
      if (m > 0) {
        const j = other[u];
        sample(shots[j], xAt(j, y, phiOf(j, theta)), y, col2);
        col[0] = col[0] * (1 - m) + col2[0] * m; col[1] = col[1] * (1 - m) + col2[1] * m; col[2] = col[2] * (1 - m) + col2[2] * m;
      }
      const o = (yi * W + u) * 4;
      pano[o] = col[0]; pano[o + 1] = col[1]; pano[o + 2] = col[2]; pano[o + 3] = 255;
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
    seams: seams.map((a) => Math.round((((a / DEG) % 360) + 360) % 360)),
  };
}

const DEG = Math.PI / 180;

function wrap(a: number) {
  return ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

function grey(p: Photo, x: number, y: number) {
  const x0 = Math.max(0, Math.min(S - 2, Math.floor(x)));
  const f = Math.max(0, Math.min(1, x - x0));
  const i = (y * S + x0) * 4;
  const a = p.px[i] * 0.3 + p.px[i + 1] * 0.59 + p.px[i + 2] * 0.11;
  const b = p.px[i + 4] * 0.3 + p.px[i + 5] * 0.59 + p.px[i + 6] * 0.11;
  return a * (1 - f) + b * f;
}

/**
 * Where each photo was really taken (degrees, front = 0, positive to the right). Studios don't always turn a
 * pack by exactly 90°, and a wrong guess paints the same words twice. Each photo's label edges are slid around
 * the pack until they line up with the photos already placed; a match is used only when it is convincing.
 */
function estimateAngles(shots: Photo[], guess: number[], radius: Float32Array, scale: number[], top: number, bottom: number) {
  const LIM = 62, STEP = 0.5, COLS = Math.round((2 * LIM) / STEP) + 1;
  const rows: number[] = [];
  for (let y = Math.round(top + (bottom - top) * 0.22); y <= bottom - (bottom - top) * 0.06; y += 3) rows.push(y);
  const R = rows.length;
  // Edge strength of each photo, unwrapped over its own well-seen angles.
  const edges = shots.map((p, k) => {
    const g = new Float32Array(R * COLS);
    rows.forEach((y, i) => {
      for (let c = 0; c < COLS; c++) g[i * COLS + c] = grey(p, p.cx + radius[y] * scale[k] * Math.sin((-LIM + c * STEP) * DEG), y);
    });
    const e = new Float32Array(R * COLS);
    for (let i = 1; i < R - 1; i++) for (let c = 1; c < COLS - 1; c++) {
      const o = i * COLS + c;
      e[o] = Math.abs(g[o + 1] - g[o - 1]) + Math.abs(g[o + COLS] - g[o - COLS]);
    }
    return e;
  });
  const norm = (a: number) => ((a + 180) % 360 + 360) % 360 - 180;
  const est = guess.map(norm);
  const placed = [0];
  const order = est.map((g, k) => ({ k, d: Math.abs(g) })).filter((o) => o.k !== 0).sort((a, b) => a.d - b.d).map((o) => o.k);
  for (const k of order) {
    const g = est[k];
    let bestA = g, bestS = -Infinity;
    for (let a = g - 40; a <= g + 40; a += 1) {
      let total = 0, count = 0;
      for (const j of placed) {
        const delta = norm(a - est[j]);
        const shift = Math.round(delta / STEP);
        let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, n = 0;
        for (let i = 1; i < R - 1; i++) {
          for (let cj = 1; cj < COLS - 1; cj++) {
            const ck = cj - shift;
            if (ck < 1 || ck >= COLS - 1) continue;
            const x = edges[j][i * COLS + cj], y = edges[k][i * COLS + ck];
            sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; n++;
          }
        }
        if (n < 300) continue;
        const vx = sxx / n - (sx / n) ** 2, vy = syy / n - (sy / n) ** 2;
        if (vx < 1 || vy < 1) continue;
        const ncc = (sxy / n - (sx / n) * (sy / n)) / Math.sqrt(vx * vy);
        const overlap = (n / (R - 2)) * STEP;
        total += ncc * Math.sqrt(Math.min(1, overlap / 40));
        count++;
      }
      if (!count) continue;
      const score = total / count;
      if (score > bestS) { bestS = score; bestA = a; }
    }
    if (bestS >= 0.28) est[k] = bestA;
    placed.push(k);
  }
  // The photos must still run in order around the pack, with sensible gaps; otherwise trust the guess.
  const around = est.map((a) => ((a % 360) + 360) % 360);
  for (let k = 1; k < around.length; k++) if (around[k] - around[k - 1] < 25) return guess;
  if (360 - around[around.length - 1] < 25) return guess;
  return est;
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
