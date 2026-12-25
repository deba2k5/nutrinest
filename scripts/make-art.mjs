// Draws the category illustrations into public/images/categories. Run: node scripts/make-art.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/images/categories/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const C = { turmeric: "#E9A23B", leaf: "#1E4D2B", cream: "#FBF5E9", chilli: "#C8372D", ink: "#1A2A1F" };

const bg = (a, b) => `
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>
    <linearGradient id="gloss" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".25" stop-color="#fff" stop-opacity=".38"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="640" cy="150" r="120" fill="#fff" opacity=".18"/>
  <circle cx="140" cy="660" r="160" fill="#fff" opacity=".12"/>
  <ellipse cx="400" cy="690" rx="230" ry="34" fill="${C.ink}" opacity=".18" filter="url(#soft)"/>`;

const label = (x, y, w, h, title, size, accent) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${C.cream}"/>
  <text x="${x + w / 2}" y="${y + 42}" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="4" fill="${accent}">NUTRINEST</text>
  <line x1="${x + w / 2 - 40}" x2="${x + w / 2 + 40}" y1="${y + 58}" y2="${y + 58}" stroke="${accent}" stroke-width="2"/>
  ${title.map((t) => t.replace(/&/g, "&amp;")).map((t, i) => `<text x="${x + w / 2}" y="${y + 96 + i * 34}" text-anchor="middle" font-family="Georgia, serif" font-size="29" font-weight="700" fill="${C.ink}">${t}</text>`).join("")}
  <text x="${x + w / 2}" y="${y + h - 22}" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="${C.ink}" opacity=".7">${size}</text>`;

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img">${body}</svg>`;

const bottle = (fill, cap, title, size, accent, opts = {}) => `
  <rect x="352" y="${opts.tall ? 120 : 160}" width="96" height="70" rx="14" fill="${cap}"/>
  <path d="M330 ${opts.tall ? 190 : 230} h140 v40 q70 40 70 120 v270 q0 30 -30 30 h-220 q-30 0 -30 -30 v-270 q0 -80 70 -120z" fill="${fill}"/>
  <path d="M330 ${opts.tall ? 190 : 230} h140 v40 q70 40 70 120 v270 q0 30 -30 30 h-220 q-30 0 -30 -30 v-270 q0 -80 70 -120z" fill="url(#gloss)"/>
  ${label(290, 430, 220, 200, title, size, accent)}`;

const jar = (fill, lid, title, size, accent) => `
  <rect x="250" y="210" width="300" height="70" rx="22" fill="${lid}"/>
  <rect x="236" y="270" width="328" height="400" rx="46" fill="${fill}"/>
  <rect x="236" y="270" width="328" height="400" rx="46" fill="url(#gloss)"/>
  ${label(280, 370, 240, 220, title, size, accent)}`;

const candle = (title, size) => `
  <path d="M400 150 q30 50 0 90 q-30 -40 0 -90z" fill="${C.turmeric}"/>
  <rect x="396" y="236" width="8" height="30" fill="${C.ink}"/>
  <rect x="270" y="260" width="260" height="410" rx="30" fill="#F2C96B"/>
  <rect x="270" y="260" width="260" height="410" rx="30" fill="url(#gloss)"/>
  ${label(295, 380, 210, 210, title, size, C.leaf)}`;

const art = {
  kitchen: svg(bg("#F8DB8A", "#E7A13A") + jar("#E9A23B", C.leaf, ["Kitchen"], "", C.leaf)),
  "body-care": svg(bg("#DCEFD8", "#7FB37A") + bottle("#F4F1E6", C.leaf, ["Body care"], "", C.leaf)),
  home: svg(bg("#F7E6B7", "#D9A441") + candle(["Home"], "")),
};

for (const [slug, body] of Object.entries(art)) writeFileSync(new URL(`${slug}.svg`, OUT), body);
console.log(`wrote ${Object.keys(art).length} category illustrations`);
