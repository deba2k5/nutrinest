import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/shop-view";
import { categoryName } from "@/config/store";
import { CATEGORY_SEO, itemListLd, ld } from "@/lib/seo";
import { repo } from "@/lib/db";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }): Promise<Metadata> {
  const { category } = await searchParams;
  const seo = category ? CATEGORY_SEO[category] : undefined;
  const title = seo?.title ?? (category ? `${categoryName(category)} products` : "Shop all Nutrilite products online");
  const description =
    seo?.description ??
    "Shop the full range of genuine Nutrilite products online in India: multivitamins, All Plant Protein, fibre, probiotics and Ayurvedic herbals. Sealed packs at printed MRP, taxes included, free delivery above ₹799.";
  const url = seo ? `/shop?category=${category}` : "/shop";
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function ShopPage() {
  const products = (await repo().listProducts()).filter((p) => p.active);
  const list = itemListLd(products.map((p) => ({ name: `${p.name} (${p.size})`, path: `/product/${p.slug}`, image: p.images[0] })), "Nutrilite products at NutriNest");
  return (
    <Suspense>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(list) }} />
      <ShopView products={products} />
    </Suspense>
  );
}
