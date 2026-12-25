// Draws the original sample product illustrations into public/images/products.
// Run: node scripts/make-art.mjs   (replace them with real photos from the admin panel)
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/images/products/", import.meta.url);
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

const sample = `<g transform="translate(336 730)"><rect width="128" height="40" rx="20" fill="${C.ink}" opacity=".82"/><text x="64" y="27" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="2" fill="#fff">SAMPLE</text></g>`;

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img">${body}${sample}</svg>`;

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

const pouch = (fill, title, size, accent) => `
  <path d="M250 200 h300 l-10 40 q40 200 30 430 h-340 q-10 -230 30 -430z" fill="${fill}"/>
  <path d="M250 200 h300 l-10 40 h-280z" fill="${C.ink}" opacity=".15"/>
  <path d="M250 200 h300 l-10 40 q40 200 30 430 h-340 q-10 -230 30 -430z" fill="url(#gloss)"/>
  ${label(285, 340, 230, 220, title, size, accent)}`;

const soap = (fill, title, size, accent) => `
  <rect x="200" y="330" width="400" height="300" rx="70" fill="${fill}" transform="rotate(-6 400 480)"/>
  <rect x="200" y="330" width="400" height="300" rx="70" fill="url(#gloss)" transform="rotate(-6 400 480)"/>
  <g transform="rotate(-6 400 480)">${label(270, 370, 260, 220, title, size, accent)}</g>
  <path d="M520 250 q40 -60 90 -40 q-20 50 -90 40z" fill="${C.leaf}"/>`;

const towels = (title, size) => `
  ${[0, 1, 2].map((i) => `<rect x="210" y="${430 - i * 90}" width="380" height="110" rx="24" fill="${[C.cream, "#F3D9A4", "#DDE8D5"][i]}" stroke="${C.ink}" stroke-opacity=".08"/>
  <path d="M230 ${460 - i * 90} h340" stroke="${[C.chilli, C.leaf, C.turmeric][i]}" stroke-width="8" opacity=".6"/>`).join("")}
  ${label(255, 560, 290, 150, title, size, C.leaf)}`;

const candle = (title, size) => `
  <path d="M400 150 q30 50 0 90 q-30 -40 0 -90z" fill="${C.turmeric}"/>
  <rect x="396" y="236" width="8" height="30" fill="${C.ink}"/>
  <rect x="270" y="260" width="260" height="410" rx="30" fill="#F2C96B"/>
  <rect x="270" y="260" width="260" height="410" rx="30" fill="url(#gloss)"/>
  ${label(295, 380, 210, 210, title, size, C.leaf)}`;

const art = {
  "cold-pressed-groundnut-oil": svg(bg("#F6D68E", "#E3A93F") + bottle("#D79A2B", C.leaf, ["Groundnut", "Oil"], "1 L · cold-pressed", C.leaf)),
  "turmeric-powder": svg(bg("#F8DB8A", "#E7A13A") + jar("#E9A23B", C.leaf, ["Turmeric", "Powder"], "200 g", C.leaf)),
  "garam-masala": svg(bg("#F2C9A3", "#C46A3B") + jar("#8C3B22", C.turmeric, ["Garam", "Masala"], "100 g", C.chilli)),
  "jaggery-powder": svg(bg("#EED3A6", "#B9783A") + pouch("#9C5B2A", ["Jaggery", "Powder"], "500 g", C.leaf)),
  "virgin-coconut-oil": svg(bg("#E6F0E2", "#9DBF95") + bottle("#F4F1E6", C.leaf, ["Virgin", "Coconut Oil"], "500 ml", C.leaf)),
  "sandalwood-bathing-bar": svg(bg("#F1E0C8", "#C99D6B") + soap("#E7C9A0", ["Sandalwood", "Bathing Bar"], "125 g · handmade", C.leaf)),
  "ubtan-face-pack": svg(bg("#F7E3C1", "#E0A45A") + jar("#F0C77A", C.chilli, ["Ubtan", "Face Pack"], "100 g", C.chilli)),
  "aloe-vera-gel": svg(bg("#DCEFD8", "#7FB37A") + bottle("#BFE0B4", C.leaf, ["Aloe Vera", "Gel"], "150 ml", C.leaf, { tall: true })),
  "neem-lemongrass-floor-cleaner": svg(bg("#E2EEDC", "#5E8F5A") + bottle("#2F6B3A", C.turmeric, ["Neem &", "Lemongrass"], "1 L · floor cleaner", C.leaf)),
  "copper-water-bottle": svg(bg("#F4D9C4", "#B8673F") + bottle("#B8673F", "#8E4B2C", ["Copper", "Bottle"], "950 ml", C.chilli, { tall: true })),
  "cotton-kitchen-towels": svg(bg("#EEF3E8", "#B9CDAE") + towels(["Kitchen Towels"], "Set of 3")),
  "beeswax-pillar-candle": svg(bg("#F7E6B7", "#D9A441") + candle(["Beeswax", "Candle"], "200 g")),
};

for (const [slug, body] of Object.entries(art)) writeFileSync(new URL(`${slug}.svg`, OUT), body);
console.log(`wrote ${Object.keys(art).length} illustrations`);
