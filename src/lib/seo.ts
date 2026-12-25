import { CATEGORIES, STORE } from "@/config/store";

// The address search engines should treat as the one true home of the store.
export const SITE = STORE.url.replace(/\/$/, "");
export const abs = (path: string) => new URL(path, SITE + "/").toString();

export const SEO_TITLE = "NutriNest · Buy genuine Nutrilite supplements online in India";
export const SEO_DESCRIPTION =
  "Buy genuine Nutrilite supplements online in India: multivitamins, plant protein, fibre and Ayurvedic herbals from the Amway Nutrilite range. Sealed packs at printed MRP, taxes included, free delivery above ₹799. Order on WhatsApp.";

export const SEO_KEYWORDS = [
  "Nutrilite products",
  "Nutrilite products online",
  "buy Nutrilite online India",
  "Amway Nutrilite",
  "Amway products online",
  "Amway Nutrilite products",
  "Nutrilite Daily",
  "Nutrilite All Plant Protein",
  "Nutrilite protein powder",
  "Nutrilite Fiber",
  "Nutrilite Pre and Probiotic",
  "Nutrilite Glucosamine",
  "Nutrilite Cal Mag D",
  "Nutrilite Chyawanprash",
  "Nutrilite Tulsi",
  "Nutrilite price India",
  "multivitamin India",
  "plant protein powder India",
  "NutriNest",
];

// Words people search with, per category, so each shelf page reads naturally for them.
export const CATEGORY_SEO: Record<string, { title: string; description: string }> = {
  "daily-nutrition": {
    title: "Nutrilite multivitamins & daily nutrition",
    description:
      "Shop Nutrilite Daily multivitamin, Cal Mag D Plus K2, Cherry Iron, Vitamin B Yeast Plus and Glucosamine online. Genuine sealed packs at printed MRP, taxes included, free delivery above ₹799.",
  },
  "protein-gut": {
    title: "Nutrilite All Plant Protein powder & fibre",
    description:
      "Buy Nutrilite All Plant Protein powder (200 g, 500 g, 1 kg), Nutrilite Fiber and Pre and Probiotic capsules online in India. Genuine sealed packs at printed MRP, free delivery above ₹799.",
  },
  ayurveda: {
    title: "Nutrilite Ayurvedic herbals: Chyawanprash, Tulsi & more",
    description:
      "Shop Nutrilite Ayurvedic herbal supplements online: Chyawanprash, Tulsi, Amalaki Vibhitaki & Haritaki, Madhunashini and more. Genuine sealed packs at printed MRP, taxes included.",
  },
};

// Questions shoppers ask before buying. Shown on the home page and given to search engines as FAQ data.
export const FAQ: { q: string; a: string }[] = [
  {
    q: "Are the Nutrilite products on NutriNest genuine?",
    a: "Yes. Every product is a genuine Nutrilite pack, delivered sealed in its original packaging and sold at the MRP printed on the label.",
  },
  {
    q: "Is NutriNest the official Amway website?",
    a: "No. NutriNest is run by an independent Amway Business Owner (ABO ID 7029048035) based in Kolkata. It is not the official Amway website. Nutrilite and Amway are trademarks of their respective owners.",
  },
  {
    q: "How do I order Nutrilite products online?",
    a: "Add products to your cart and choose “Order on WhatsApp” at checkout. Your items, total and address are filled in, and we confirm the order and payment details in the chat.",
  },
  {
    q: "How much is delivery?",
    a: "Delivery is ₹49 and free on orders above ₹799. All prices include taxes. Most orders arrive in 3–7 working days, with tracking.",
  },
  {
    q: "Which Nutrilite products do you sell?",
    a: `Our range covers ${CATEGORIES.map((c) => c.name.toLowerCase()).join(", ")}: including Nutrilite Daily multivitamin, All Plant Protein powder, Fiber, Cal Mag D, and Ayurvedic products such as Chyawanprash and Tulsi.`,
  },
  {
    q: "What if my order arrives damaged?",
    a: "Tell us within 48 hours of delivery with a photo and we will replace the item or refund you.",
  },
];

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${SITE}/#store`,
    name: STORE.name,
    alternateName: ["Nutri Nest", "nutrinest.store", "NutriNest Kolkata"],
    image: abs("/opengraph-image"),
    priceRange: "₹₹",
    url: SITE,
    logo: abs("/icon.svg"),
    description: SEO_DESCRIPTION,
    areaServed: { "@type": "Country", name: "India" },
    currenciesAccepted: "INR",
    telephone: STORE.seller.phone,
    address: { "@type": "PostalAddress", addressLocality: "Kolkata", addressRegion: "West Bengal", addressCountry: "IN" },
    contactPoint: { "@type": "ContactPoint", contactType: "customer service", url: `https://wa.me/${STORE.whatsapp}`, areaServed: "IN", availableLanguage: ["en", "hi", "bn"] },
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE}/#website`,
    name: STORE.name,
    alternateName: ["Nutri Nest", "nutrinest.store"],
    url: SITE,
    inLanguage: "en-IN",
    publisher: { "@id": `${SITE}/#store` },
    potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
  };
}

export function faqLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

// Safe to drop into a <script type="application/ld+json">.
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

// Delivery facts for product structured data: ₹49 anywhere in India (free above ₹799), 1–2 days to pack, 3–7 days in transit.
export const shippingLd = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: 49, currency: "INR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" },
  },
};

export function itemListLd(items: { name: string; path: string; image?: string }[], name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: abs(it.path), name: it.name, image: it.image ? abs(it.image) : undefined })),
  };
}
