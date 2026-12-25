import type { MetadataRoute } from "next";
import { STORE } from "@/config/store";
import { repo } from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = STORE.url.replace(/\/$/, "");
  const pages = ["", "/shop", "/about", "/contact", "/shipping", "/returns", "/privacy", "/terms", "/track"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 }));
  const products = (await repo().listProducts()).filter((p) => p.active).map((p) => ({ url: `${base}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 }));
  return [...pages, ...products];
}
