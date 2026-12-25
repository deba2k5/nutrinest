import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { ReturnIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { Price } from "@/components/price";
import { Gallery } from "@/components/product/gallery";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { categoryName, STORE } from "@/config/store";
import { repo } from "@/lib/db";
import { RichText } from "@/components/rich-text";
import { breadcrumbLd, ld, shippingLd } from "@/lib/seo";

// Product copy without the light formatting marks, for search engines and link previews.
const plain = (t: string) => t.replace(/^## /gm, "").replace(/^[-•]\s+/gm, "").replace(/\s+/g, " ").trim();

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const p = await repo().getProduct(slug);
  return p && p.active ? p : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: "Product not found" };
  const price = `₹${Math.round(p.price / 100).toLocaleString("en-IN")}`;
  const description = `Buy ${p.name} (${p.size}) online at ${price}, its printed MRP. Genuine sealed pack, taxes included, free delivery above ₹799. ${plain(p.description)}`.slice(0, 300);
  const title = `${p.name} (${p.size}): price & buy online`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title: `${p.name} (${p.size}) · ${price}`, description, url: `/product/${p.slug}`, images: p.images.slice(0, 4).map((url) => ({ url, alt: `${p.name} ${p.size} pack` })) },
    twitter: { card: "summary_large_image", title: `${p.name} (${p.size}) · ${price}`, description, images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();

  const related = (await repo().listProducts()).filter((x) => x.active && x.category === p.category && x.id !== p.id).slice(0, 4);
  const inStock = p.stock > 0;
  const low = inStock && p.stock <= p.lowStockThreshold;

  // Product structured data for search engines. No ratings: we only publish real reviews.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: plain(p.description).slice(0, 5000),
    image: p.images.map((src) => new URL(src, STORE.url).toString()),
    sku: p.slug,
    brand: /^Nutrilite\s/.test(p.name) ? { "@type": "Brand", name: "Nutrilite" } : undefined,
    category: categoryName(p.category),
    size: p.size,
    offers: {
      "@type": "Offer",
      url: new URL(`/product/${p.slug}`, STORE.url).toString(),
      priceCurrency: "INR",
      price: (p.price / 100).toFixed(2),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
      shippingDetails: shippingLd,
      seller: { "@type": "Organization", name: STORE.seller.legalName, url: STORE.url },
    },
  };

  return (
    <div className="container-x pt-6 md:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "Home", path: "/" }, { name: categoryName(p.category), path: `/shop?category=${p.category}` }, { name: p.name, path: `/product/${p.slug}` }])) }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-leaf-700">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={`/shop?category=${p.category}`} className="hover:text-leaf-700">{categoryName(p.category)}</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="truncate font-semibold text-ink">{p.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Gallery images={p.images} name={p.name} category={p.category} />

        <div className="lg:py-4">
          <Reveal y={16}>
            {p.isSample && <span className="inline-block rounded-full bg-turmeric-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-turmeric-600">Sample product · for demonstration</span>}
            <p className="eyebrow mt-4">{categoryName(p.category)}</p>
            <h1 className="mt-3 text-4xl text-leaf-800 md:text-5xl">{p.name}</h1>
            <p className="mt-2 text-lg text-muted">{p.size}</p>
          </Reveal>

          <Reveal y={16} delay={0.08} className="mt-6">
            <Price price={p.price} mrp={p.mrp} size="lg" note />
            <p className={`mt-4 inline-flex items-center gap-2 text-sm font-bold ${inStock ? (low ? "text-chilli-600" : "text-leaf-500") : "text-muted"}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${inStock ? (low ? "bg-chilli-500" : "bg-leaf-500") : "bg-muted"}`} />
              {inStock ? (low ? `Only ${p.stock} left in stock` : "In stock") : "Out of stock"}
            </p>
          </Reveal>

          <Reveal y={16} delay={0.14} className="mt-6">
            <AddToCart product={p} />
          </Reveal>

          <Reveal y={16} delay={0.2} className="mt-8 grid grid-cols-3 gap-3 text-center text-xs font-semibold text-muted">
            <div className="rounded-2xl bg-white p-3 shadow-soft"><TruckIcon className="mx-auto mb-1.5 text-leaf-700" />Free above ₹799</div>
            <div className="rounded-2xl bg-white p-3 shadow-soft"><ShieldIcon className="mx-auto mb-1.5 text-leaf-700" />Order on WhatsApp</div>
            <div className="rounded-2xl bg-white p-3 shadow-soft"><ReturnIcon className="mx-auto mb-1.5 text-leaf-700" />Easy returns</div>
          </Reveal>

          <div className="mt-10 divide-y divide-leaf-100 border-y border-leaf-100">
            <details open className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-lg font-bold">
                Description <span className="text-2xl text-leaf-500 transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-3"><RichText text={p.description} /></div>
            </details>
            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-lg font-bold">
                Ingredients & nutrition <span className="text-2xl text-leaf-500 transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-3"><RichText text={p.ingredients} /></div>
            </details>
            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-lg font-bold">
                Delivery & returns <span className="text-2xl text-leaf-500 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-muted">
                Delivery is ₹49, free on orders above ₹799. Most orders arrive within 3–7 working days of dispatch. See our <Link href="/shipping" className="font-semibold text-leaf-700 underline">shipping</Link> and <Link href="/returns" className="font-semibold text-leaf-700 underline">returns</Link> policies.
              </p>
            </details>
          </div>
          <p className="mt-4 text-xs text-muted">Sold by {STORE.seller.legalName}.</p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24" aria-labelledby="related-title">
          <Reveal>
            <h2 id="related-title" className="text-3xl text-leaf-800 md:text-4xl">You may also like</h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {related.map((r, i) => (
              <Reveal key={r.id} delay={i * 0.08}>
                <ProductCard product={r} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
