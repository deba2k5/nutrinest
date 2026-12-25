export type BuildRequest = { id: number; urls: string[] };

export type BuildModel = {
  ok: true;
  /** Working square size of the photos, in px. */
  size: number;
  /** First and last rows of the pack in the photo. */
  top: number;
  bottom: number;
  /** The pack's outline: radius (px) at each height (px, from the top of the photo). */
  profileY: number[];
  profileR: number[];
  /** The unwrapped label, RGBA, `width` × `height`; row 0 is the top of the pack, column 0 faces front. */
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  /** Linear 0–1 colour of the lid's top face. */
  capColor: [number, number, number];
  /** How many photos were used. */
  frames: number;
  /** Where neighbouring photos are stitched, in degrees (front = 0). */
  seams: number[];
};

export type BuildResult = BuildModel | { ok: false; reason: string };
