// Imports a product catalogue folder into the store's Supabase database.
//
//   node scripts/import-catalog.mjs "<folder>" --dry-run       parse only, write a preview + report
//   node scripts/import-catalog.mjs "<folder>" --stock 10      upload photos and save products
//
// The folder holds one sub-folder per product with a details.txt and image-N.(jpg|png|webp).
// Re-running is safe: products are matched by slug, and stock you have set in the admin panel is kept.
// Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local; never prints them.

import { readFileSync, readdirSync, writeFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { createClient } from "@supabase/supabase-js";

const args = process.argv.slice(2);
const folder = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const stockArg = args.includes("--stock") ? Number(args[args.indexOf("--stock") + 1]) : 10;
const outDir = args.includes("--out") ? args[args.indexOf("--out") + 1] : ".";
if (!folder) {
  console.error('Usage: node scripts/import-catalog.mjs "<folder>" [--dry-run] [--stock N] [--out DIR]');
  process.exit(1);
}

// Which shelf each product sits on, matched on its name.
const CATEGORY_RULES = [
  [/protein|fiber|fibre|probiotic/i, "protein-gut"],
  [/chyawanprash|tulsi|amalaki|madhunashini|ashwagandha|triphala|brahmi/i, "ayurveda"],
  [/./, "daily-nutrition"],
];

// The store does not make medical claims, so sentences and bullets mentioning these are left out.
// Everything removed is listed in the report for review.
const CLAIM =
  /clinical|blood sugar|glucose|pancrea|lipid|triglyceride|cholesterol|diabet|constipation|bowel|respiratory|cough|\bcold\b|fever|congestion|breath|shwas|disease|\bcure|\btreat|alleviat|study was conducted|brochure|diet’s best friend|best protein powder|best All Plant|at a good price/i;

const removed = [];

const titleCase = (s) => s.replace(/^NUTRILITE\b/, "Nutrilite").replace(/®/g, "").replace(/\s+/g, " ").trim();
const slugify = (s) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

function cleanSize(pack) {
  const units = pack.match(/^(\d+)\s*units?\s*\((\w+)\)/i);
  if (units) return `${units[1]} ${units[2].toLowerCase()}`;
  return pack.trim();
}

function filterClaims(lines, product) {
  const out = [];
  for (const raw of lines) {
    const line = raw.replace(/\bAmway\s+/g, "").replace(/®/g, "");
    if (line.includes(" | ") || !CLAIM.test(line)) { out.push(line); continue; }
    if (/^[-•*]/.test(line.trim())) { removed.push({ product, text: line.trim() }); continue; }
    const kept = line.split(/(?<=[.!?])\s+/).filter((s) => {
      if (CLAIM.test(s)) { removed.push({ product, text: s.trim() }); return false; }
      return true;
    });
    if (kept.join(" ").trim()) out.push(kept.join(" "));
  }
  return out;
}

const tidy = (lines) =>
  lines
    .join("\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// Turns the label block of the INGREDIENTS section into headings and bullets.
function labelSection(lines) {
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { out.push(""); continue; }
    if (/^nutritional information/i.test(line)) { out.push("## Nutrition information"); continue; }
    if (/^target group:?$/i.test(line)) { out.push("", "## Who it is for"); continue; }
    if (/^allergens/i.test(line)) { out.push("", "## Allergens"); continue; }
    if (/^fssai/i.test(line)) { out.push("", "## FSSAI licence"); continue; }
    const ing = line.match(/^ingredients\s*:\s*(.+)$/i);
    if (ing) { out.push("", "## Ingredients", ing[1]); continue; }
    if (line.includes(" • ") || line.startsWith("NUTRACEUTICAL")) {
      out.push("", "## Label notes", ...line.split(/\s*•\s*/).filter(Boolean).map((s) => `- ${s.charAt(0) + s.slice(1).toLowerCase()}`));
      continue;
    }
    out.push(line);
  }
  return out;
}

function parseProduct(dir) {
  const text = readFileSync(join(dir, "details.txt"), "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "");
  const [head, ...rest] = text.split(/^===== (.+?) =====$/m);
  const sections = {};
  for (let i = 0; i < rest.length; i += 2) sections[rest[i].trim().toUpperCase()] = rest[i + 1].split("\n");

  const meta = Object.fromEntries(
    head.split("\n").slice(1).map((l) => l.match(/^([^:]+):\s*(.*)$/)).filter(Boolean).map((m) => [m[1].trim(), m[2].trim()]),
  );
  let name = titleCase(head.split("\n")[0]);
  name = name.replace(/-\s*Limited Edition Pack \((\d+) UNITS \+ (\d+) UNITS FREE\)/i, " ($1 + $2 free)").replace(/\s+\(/g, " (");
  const priceKey = Object.keys(meta).find((k) => k.startsWith("Price"));
  const mrp = Math.round(Number(meta[priceKey].replace(/[^\d.]/g, "")) * 100);
  const size = cleanSize(meta.Pack);
  const slug = slugify(`${name} ${size}`);
  const category = CATEGORY_RULES.find(([re]) => re.test(name))[1];

  const sec = (k) => filterClaims(sections[k] ?? [], slug);
  const description = tidy([
    ...sec("PRODUCT DETAILS").filter((l) => !/^view digital/i.test(l.trim())),
    "",
    "## Features",
    ...sec("FEATURES"),
    "",
    "## Benefits",
    ...sec("BENEFITS"),
    "",
    "## How to use",
    ...sec("HOW TO USE"),
  ]).replace(/## (\w[\w ]*)\n+(?=## |$)/g, ""); // drop headings left empty after filtering

  const ingredients = tidy([
    ...labelSection(sec("INGREDIENTS")),
    "",
    "## Product information",
    "- Brand: Nutrilite",
    `- Net quantity: ${size}`,
    meta["Item number"] ? `- Item code: ${meta["Item number"]}` : "",
    meta["Country of origin"] ? `- Country of origin: ${meta["Country of origin"]}` : "",
  ].filter((l) => l !== undefined));

  const images = readdirSync(dir)
    .filter((f) => /^image-\d+\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
    .map((f) => join(dir, f));

  return { name, slug, category, size, mrp, price: mrp, description, ingredients, images };
}

const dirs = readdirSync(folder)
  .map((d) => join(folder, d))
  .filter((d) => statSync(d).isDirectory())
  .sort();
const products = dirs.map(parseProduct);

const slugs = new Set();
for (const p of products) {
  if (slugs.has(p.slug)) throw new Error(`Two products share the web address ${p.slug}`);
  slugs.add(p.slug);
  if (p.description.length > 8000 || p.ingredients.length > 8000) throw new Error(`${p.name}: text longer than 8000 characters`);
  if (p.name.length > 120) throw new Error(`${p.name}: name longer than 120 characters`);
}

writeFileSync(join(outDir, "catalog-preview.json"), JSON.stringify(products, null, 2));
writeFileSync(
  join(outDir, "catalog-removed-claims.md"),
  `# Lines left out of product pages\n\n${products.map((p) => {
    const r = removed.filter((x) => x.product === p.slug);
    return r.length ? `## ${p.name} (${p.size})\n${r.map((x) => `- ${x.text}`).join("\n")}\n` : "";
  }).join("\n")}`,
);
console.log(`Parsed ${products.length} products, ${products.reduce((n, p) => n + p.images.length, 0)} photos, ${removed.length} claim lines left out.`);
for (const p of products) console.log(`  ${p.category.padEnd(16)} ₹${(p.mrp / 100).toFixed(2).padStart(8)}  ${p.name} (${p.size})  [${p.images.length} photos]`);
if (dryRun) process.exit(0);

// ---- Save to Supabase ----
const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase URL or secret key missing from .env.local");
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const { data: existing, error: readErr } = await db.from("products").select("slug");
if (readErr) throw new Error(`Could not read products: ${readErr.message}`);
const have = new Set(existing.map((r) => r.slug));

for (const p of products) {
  const urls = [];
  for (const [i, file] of p.images.entries()) {
    const ext = extname(file).toLowerCase();
    const path = `catalog/${p.slug}/${i + 1}${ext}`;
    const { error } = await db.storage.from("product-images").upload(path, readFileSync(file), { contentType: TYPES[ext], upsert: true });
    if (error) throw new Error(`${p.name}: photo ${i + 1} failed: ${error.message}`);
    urls.push(db.storage.from("product-images").getPublicUrl(path).data.publicUrl);
  }
  const row = {
    slug: p.slug, name: p.name, category: p.category, size: p.size, mrp: p.mrp, price: p.price,
    description: p.description, ingredients: p.ingredients, images: urls, active: true, is_sample: false,
  };
  const { error } = have.has(p.slug)
    ? await db.from("products").update(row).eq("slug", p.slug)
    : await db.from("products").insert({ ...row, stock: stockArg, low_stock_threshold: 3, bestseller: false });
  if (error) throw new Error(`${p.name}: save failed: ${error.message}`);
  console.log(`  ${have.has(p.slug) ? "updated" : "added  "} ${p.name} (${p.size})`);
}
console.log("Done.");
