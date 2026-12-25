import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/hero";
import { Marquee } from "@/components/home/marquee";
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

const CATEGORY_TINT: Record<string, string> = {
  "daily-nutrition": "from-turmeric-100 to-turmeric-200",
  "protein-gut": "from-leaf-50 to-leaf-100",
  ayurveda: "from-[#f7ece2] to-[#f0dccb]",
};

// Rebuilt at most once a minute so stock badges stay current; admin edits refresh it immediately.
export const revalidate = 60;

export default async function Home() {
  const products = (await repo().listProducts()).filter((p) => p.active);
  // Only products marked as bestsellers in the admin panel are called bestsellers.
  const best = products.filter((p) => p.bestseller).slice(0, 8);
  const hasBest = best.length > 0;
  const bestsellers = hasBest ? best : products.filter((p) => p.stock > 0).concat(products.filter((p) => p.stock <= 0)).slice(0, 8);
  // Each category card shows a real product photo from that category when there is one.
  const cover = (slug: string) => {
    const p = products.find((x) => x.category === slug && x.images[0]);
    return p ? { src: p.images[0], photo: true } : { src: CATEGORY_ART[slug], photo: false };
  };
  // Hero shows real product photos once there are three; until then, the category illustrations.
  const photos = products.filter((p) => p.images[0]).slice(0, 3).map((p) => ({ src: p.images[0], alt: p.name }));
  const art = photos.length === 3 ? photos : CATEGORIES.map((c) => ({ src: CATEGORY_ART[c.slug], alt: c.name }));
  const anySample = products.some((p) => p.isSample);

  return (
    <>
      <Hero art={art} />
      <Marquee />

      {/* Categories */}
      <section className="container-x py-20 md:py-28" aria-labelledby="cat-title">
        <Reveal className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 id="cat-title" className="mt-3 text-4xl text-leaf-800 md:text-5xl">Find what fits your routine</h2>
          </div>
          <Link href="/shop" className="group inline-flex items-center gap-2 font-bold text-leaf-700">
            View all products <ArrowIcon width={18} height={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.12}>
              <Link href={`/shop?category=${c.slug}`} className={`group relative flex h-72 flex-col justify-end overflow-hidden rounded-[2rem] bg-gradient-to-br ${CATEGORY_TINT[c.slug]} p-7 md:h-96`}>
                <div className="absolute -right-6 -top-6 h-[78%] w-[62%] rotate-6 transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:rotate-3 group-hover:scale-105">
                  {(() => {
                    const img = cover(c.slug);
                    return <Image src={img.src} alt="" fill sizes="(max-width: 768px) 60vw, 20vw" className={`rounded-[1.5rem] shadow-lift ${img.photo ? "bg-white object-contain p-4" : "object-cover"}`} />;
                  })()}
                </div>
                <div className="relative">
                  <h3 className="text-3xl text-leaf-800">{c.name}</h3>
                  <p className="mt-1 text-muted">{c.blurb}</p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-leaf-700 backdrop-blur transition-colors group-hover:bg-leaf-700 group-hover:text-white">
                    Explore <ArrowIcon width={16} height={16} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section id="bestsellers" className="scroll-mt-24 bg-white/70 py-20 md:py-28" aria-labelledby="best-title">
        <div className="container-x">
          <Reveal className="text-center">
            <p className="eyebrow">{hasBest ? "Bestsellers" : "The range"}</p>
            <h2 id="best-title" className="mt-3 text-4xl text-leaf-800 md:text-5xl">{hasBest ? "The ones people come back for" : "Everyday nutrition, all in one place"}</h2>
            {anySample && <p className="mx-auto mt-3 max-w-lg text-sm text-muted">Some of these are sample products that show how the store works.</p>}
          </Reveal>
          {bestsellers.length === 0 ? (
            <Reveal className="mx-auto mt-12 max-w-xl rounded-[2rem] bg-cream p-10 text-center shadow-soft">
              <p className="font-display text-3xl text-leaf-800">Our range is arriving soon</p>
              <p className="mt-2 text-muted">We&apos;re putting the finishing touches on our first products. Check back shortly, or say hello on WhatsApp.</p>
            </Reveal>
          ) : (
            <>
              <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
                {bestsellers.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 4) * 0.08}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-12 text-center">
                <Link href="/shop" className="btn btn-primary h-14 px-8">Shop all products</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Story band */}
      <section className="container-x py-20 md:py-28">
        <div className="grid items-center gap-10 overflow-hidden rounded-[2.5rem] bg-leaf-800 p-8 text-leaf-50 md:grid-cols-2 md:p-14">
          <Reveal>
            <p className="eyebrow !text-turmeric-300">Why NutriNest</p>
            <h2 className="mt-4 text-4xl text-white md:text-5xl">
              Fewer ingredients. <span className="italic text-turmeric-300">More care.</span>
            </h2>
            <p className="mt-5 max-w-md text-leaf-200">
              We keep the range small and the labels honest: what is inside, how much it costs including tax, and when it will reach you. No inflated MRPs, no made-up offers.
            </p>
            <Link href="/about" className="btn btn-gold mt-8">Read our story</Link>
          </Reveal>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: LeafIcon, t: "Simple labels", d: "Every ingredient listed on the product page." },
              { icon: ShieldIcon, t: "Secure payments", d: "UPI, cards and net banking through Razorpay." },
              { icon: TruckIcon, t: "Tracked delivery", d: "Follow your order from packed to delivered." },
              { icon: ReturnIcon, t: "Easy returns", d: "Damaged or wrong item? We'll make it right." },
            ].map((f, i) => (
              <Reveal key={f.t} delay={i * 0.1} className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                <f.icon className="text-turmeric-300" width={28} height={28} />
                <h3 className="mt-4 font-sans text-base font-bold text-white">{f.t}</h3>
                <p className="mt-1 text-sm text-leaf-200">{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery info */}
      <section className="container-x" aria-labelledby="delivery-title">
        <Reveal className="text-center">
          <p className="eyebrow">Delivery</p>
          <h2 id="delivery-title" className="mt-3 text-4xl text-leaf-800 md:text-5xl">Simple, clear delivery</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            { k: "₹49", t: "Flat delivery fee", d: "On orders up to ₹799, anywhere we deliver." },
            { k: "Free", t: "Above ₹799", d: "Your order ships free once the subtotal crosses ₹799." },
            { k: "3–7", t: "Working days", d: "Most orders arrive within 3 to 7 working days of dispatch." },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 0.1} className="rounded-[2rem] border border-leaf-100 bg-white p-8 shadow-soft">
              <p className="font-display text-5xl text-turmeric-500">{x.k}</p>
              <h3 className="mt-3 font-sans text-lg font-bold">{x.t}</h3>
              <p className="mt-1 text-muted">{x.d}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 flex flex-col items-center justify-between gap-4 rounded-[2rem] bg-turmeric-50 p-7 text-center md:flex-row md:text-left">
          <div>
            <h3 className="font-sans text-lg font-bold">Prefer to order on WhatsApp?</h3>
            <p className="text-muted">Add items to your cart, then choose “Order on WhatsApp” at checkout. Your items, total and address are filled in for you.</p>
          </div>
          <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn shrink-0 bg-[#1f8f4e] text-white hover:bg-[#187a41]">
            <WhatsAppIcon /> Chat with us
          </a>
        </Reveal>
      </section>
    </>
  );
}
