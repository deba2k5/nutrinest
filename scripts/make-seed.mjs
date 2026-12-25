// Writes supabase/seed.sql from the sample catalogue. Run: node scripts/make-seed.mjs
import { writeFileSync } from "node:fs";
import { SAMPLE_PRODUCTS } from "../src/lib/sample-products.ts";

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const rows = SAMPLE_PRODUCTS.map((p) =>
  `(${q(p.id)}, ${q(p.slug)}, ${q(p.name)}, ${q(p.category)}, ${q(p.size)}, ${p.mrp}, ${p.price}, ${q(p.description)}, ${q(p.ingredients)}, ${p.stock}, ${p.lowStockThreshold}, array[${p.images.map(q).join(", ")}], ${p.bestseller}, true, true)`,
);
writeFileSync(
  new URL("../supabase/seed.sql", import.meta.url),
  `-- 12 SAMPLE products (is_sample = true). Replace them from the admin panel.
-- Their photos are served from the site itself (/images/products/...).
insert into public.products (id, slug, name, category, size, mrp, price, description, ingredients, stock, low_stock_threshold, images, bestseller, active, is_sample)
values
${rows.join(",\n")}
on conflict (slug) do nothing;
`,
);
console.log(`seed.sql: ${rows.length} products`);
