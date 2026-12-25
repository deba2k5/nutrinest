import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/shop-view";
import { categoryName } from "@/config/store";
import { repo } from "@/lib/db";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }): Promise<Metadata> {
  const { category } = await searchParams;
  const name = category ? categoryName(category) : null;
  return {
    title: name ? `${name} products` : "Shop all products",
    description: name
      ? `Shop NutriNest ${name.toLowerCase()} products. Prices include all taxes, free delivery above ₹799.`
      : "Browse the full NutriNest range: daily nutrition, protein and fibre, and Ayurvedic herbals. Prices include all taxes.",
    alternates: { canonical: category ? `/shop?category=${category}` : "/shop" },
  };
}

export default async function ShopPage() {
  const products = (await repo().listProducts()).filter((p) => p.active);
  return (
    <Suspense>
      <ShopView products={products} />
    </Suspense>
  );
}
