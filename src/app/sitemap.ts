import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/config/store";
import { repo } from "@/lib/db";
import { abs, SITE } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: abs("/shop"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    ...CATEGORIES.map((c) => ({ url: abs(`/shop?category=${c.slug}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...["/about", "/contact", "/shipping", "/returns", "/track", "/privacy", "/terms"].map((p) => ({ url: abs(p), changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
  const products = (await repo().listProducts())
    .filter((p) => p.active)
    .map((p) => ({ url: abs(`/product/${p.slug}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8, images: p.images.slice(0, 4).map((src) => abs(src)) }));
  return [...pages, ...products];
}
