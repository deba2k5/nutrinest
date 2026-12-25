import { FAQ, faqLd, ld, organizationLd, websiteLd } from "@/lib/seo";
import Link from "next/link";
import { Categories, type CategoryTile } from "@/components/home/categories";
import { Hero, type HeroProduct } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { ScrollText } from "@/components/home/scroll-text";
import { Story } from "@/components/home/story";
import { ArrowIcon, LeafIcon, ReturnIcon, ShieldIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { CATEGORIES, STORE } from "@/config/store";
import { repo } from "@/lib/db";

const CATEGORY_ART: Record<string, string> = {
  "daily-nutrition": "/images/categories/daily-nutrition.svg",
  "protein-gut": "/images/categories/protein-gut.svg",
  ayurveda: "/images/categories/ayurveda.svg",
};

// Rebuilt at most once a minute so stock badges stay current; admin edits refresh it immediately.
export const revalidate = 60;

export default async function Home() {
  const products = (await repo().listProducts()).filter((p) => p.active);
  const withPhotos = products.filter((p) => p.images[0]);

  // Only products marked as bestsellers in the admin panel are called bestsellers.
  const best = products.filter((p) => p.bestseller).slice(0, 8);
  const hasBest = best.length > 0;
  const range = hasBest ? best : [...products.filter((p) => p.stock > 0), ...products.filter((p) => p.stock <= 0)].slice(0, 8);

  // Story: a daily-nutrition pack with a full set of angle photos turns as the visitor scrolls.
  const turntable = withPhotos.filter((p) => p.images.length >= 4);
  const spinner = turntable.find((p) => p.category === "daily-nutrition") ?? turntable[0] ?? withPhotos.find((p) => p.images.length >= 3);

  // Hero: a different pack from the story, turning in 3D on its own stage.
  const featured = turntable.find((p) => p.slug.includes("daily") && p !== spinner) ?? turntable.find((p) => p !== spinner) ?? spinner ?? withPhotos[0];
  const hero: HeroProduct | null = featured ? { slug: featured.slug, name: featured.name, images: featured.images } : null;

  const tiles: CategoryTile[] = CATEGORIES.map((c) => {
    const inCat = withPhotos.filter((p) => p.category === c.slug);
    return { slug: c.slug, name: c.name, blurb: c.blurb, count: products.filter((p) => p.category === c.slug).length, images: inCat.map((p) => p.images[0]), fallback: CATEGORY_ART[c.slug] };
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld([organizationLd(), websiteLd(), faqLd()]) }} />
      <Intro />
      <Hero product={hero} />
      <ScrollText />

      {/* Categories */}
      <section className="container-x pb-20 pt-6 md:pb-28" aria-labelledby="cat-title">
        <Reveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 id="cat-title" className="mt-3 max-w-xl text-4xl text-leaf-800 text-balance md:text-6xl">
              Find what fits <span className="italic text-turmeric-500">your routine</span>
            </h2>
          </div>
          <Link href="/shop" className="group inline-flex items-center gap-2 font-bold text-leaf-700">
            View all {products.length} products <ArrowIcon width={18} height={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <Categories tiles={tiles} />
      </section>

      {spinner && spinner.images.length >= 3 && <Story images={spinner.images} name={spinner.name} slug={spinner.slug} category={spinner.category} />}

      {/* The range */}
      <section id="bestsellers" className="scroll-mt-28 py-20 md:py-32" aria-labelledby="best-title">
        <div className="container-x">
          <Reveal className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">{hasBest ? "Bestsellers" : "The range"}</p>
              <h2 id="best-title" className="mt-3 max-w-2xl text-4xl text-leaf-800 text-balance md:text-6xl">
                {hasBest ? "The ones people come back for" : (
                  <>Everyday nutrition, <span className="italic text-turmeric-500">all in one place</span></>
                )}
              </h2>
            </div>
            <p className="max-w-sm text-muted">Open any pack to turn it in 3D, all the way round, and read every detail from the label.</p>
          </Reveal>
          {range.length === 0 ? (
            <Reveal className="mx-auto mt-12 max-w-xl rounded-[2rem] bg-white p-10 text-center shadow-soft">
              <p className="font-display text-3xl text-leaf-800">Our range is arriving soon</p>
              <p className="mt-2 text-muted">We&apos;re putting the finishing touches on our first products. Check back shortly, or say hello on WhatsApp.</p>
            </Reveal>
          ) : (
            <>
              <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                {range.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 4) * 0.08} y={40}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
              <Reveal className="mt-14 text-center">
                <Link href="/shop" className="btn btn-primary group h-14 px-9">
                  Shop all {products.length} products <ArrowIcon width={18} height={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </>
          )}
        </div>
      </section>

      {/* Promise */}
      <section className="container-x" aria-labelledby="promise-title">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-turmeric-100 via-cream to-leaf-100 p-8 ring-1 ring-ink/5 md:p-14">
          <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-turmeric-300/30 blur-3xl" />
          <Reveal>
            <p className="eyebrow">Our promise</p>
            <h2 id="promise-title" className="mt-3 max-w-2xl text-4xl text-leaf-800 text-balance md:text-5xl">
              Honest labels. <span className="italic text-turmeric-500">Fair prices.</span> Careful hands.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: LeafIcon, t: "Full label details", d: "Ingredients, nutrition, usage and safety notes on every product page." },
              { icon: ShieldIcon, t: "Order on WhatsApp", d: "Send your order in one tap. We confirm it, the total and payment details in the chat." },
              { icon: TruckIcon, t: "Tracked delivery", d: "₹49, or free above ₹799. Most orders arrive in 3–7 working days." },
              { icon: ReturnIcon, t: "Easy returns", d: "Damaged or wrong item? Tell us within 48 hours and we'll make it right." },
            ].map((f, i) => (
              <Reveal key={f.t} delay={i * 0.08} className="group rounded-[1.75rem] bg-white/80 p-6 shadow-soft ring-1 ring-white backdrop-blur transition-transform duration-500 hover:-translate-y-1.5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-leaf-800 text-turmeric-200 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <f.icon width={24} height={24} />
                </span>
                <h3 className="mt-5 font-sans text-base font-bold text-ink">{f.t}</h3>
                <p className="mt-1 text-sm text-muted">{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Guide + questions: plain words for shoppers, and for search engines */}
      <section className="container-x pt-20 md:pt-28" aria-labelledby="guide-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">Nutrilite, online</p>
            <h2 id="guide-title" className="mt-3 text-4xl text-leaf-800 text-balance md:text-5xl">
              Buy genuine <span className="italic text-turmeric-500">Nutrilite products</span> online in India
            </h2>
            <div className="mt-6 space-y-4 text-muted">
              <p>
                NutriNest stocks the Nutrilite range from Amway in sealed, original packs, each sold at the MRP printed on its label with
                taxes included. Every product page lists the full label: ingredients, nutrition facts, how to use it and safety notes.
              </p>
              <p>
                Shop <Link href="/shop?category=daily-nutrition" className="font-semibold text-leaf-700 underline decoration-turmeric-400 underline-offset-4">Nutrilite multivitamins and daily nutrition</Link>,{" "}
                <Link href="/shop?category=protein-gut" className="font-semibold text-leaf-700 underline decoration-turmeric-400 underline-offset-4">Nutrilite All Plant Protein, fibre and probiotics</Link>, or{" "}
                <Link href="/shop?category=ayurveda" className="font-semibold text-leaf-700 underline decoration-turmeric-400 underline-offset-4">Nutrilite Ayurvedic herbals</Link> such as Chyawanprash and Tulsi.
                Order in one tap on WhatsApp. Delivery is ₹49, free above ₹799, anywhere in India.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h3 className="font-sans text-sm font-bold uppercase tracking-[0.18em] text-turmeric-600">Common questions</h3>
            <div className="mt-4 divide-y divide-ink/10 rounded-[1.75rem] bg-white/80 px-6 shadow-soft ring-1 ring-white">
              {FAQ.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf-700/10 text-leaf-800 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* WhatsApp */}
      <section className="container-x py-20 md:py-28">
        <Reveal className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[2.5rem] bg-leaf-800 p-8 text-center md:flex-row md:p-12 md:text-left">
          <div aria-hidden className="absolute -left-16 -top-24 h-64 w-64 rounded-full bg-turmeric-400/20 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl text-white md:text-4xl">Prefer to order on WhatsApp?</h2>
            <p className="mt-2 max-w-xl text-leaf-200">Add items to your cart, then choose “Order on WhatsApp” at checkout. Your items, total and address are filled in for you.</p>
          </div>
          <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn relative h-14 shrink-0 bg-[#25d366] px-8 text-ink hover:bg-[#3ee07b]">
            <WhatsAppIcon /> Chat with us
          </a>
        </Reveal>
      </section>
    </>
  );
}
