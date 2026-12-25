import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/shop-view";
import { categoryName } from "@/config/store";
import { CATEGORY_SEO } from "@/lib/seo";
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
  return (
    <Suspense>
      <ShopView products={products} />
    </Suspense>
  );
}
