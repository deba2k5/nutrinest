// Everything a shopper is legally owed about who they are buying from.
// REPLACE every value in [square brackets] with your real, registered details before going live.

export const STORE = {
  name: "NutriNest",
  tagline: "Everyday nutrition, thoughtfully kept",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "916290277345", // country code + number, no "+"

  seller: {
    legalName: "[Registered business name]",
    address: "[Building, street, area], [City], [State] – [PIN]",
    phone: "[+91 00000 00000]",
    email: "[support@yourdomain.in]",
    gstin: "[GSTIN, if registered]",
  },

  grievanceOfficer: {
    name: "[Grievance officer's full name]",
    designation: "Grievance Officer",
    phone: "[+91 00000 00000]",
    email: "[grievance@yourdomain.in]",
    address: "[Office address]",
    hours: "Monday to Saturday, 10 am – 6 pm",
  },
} as const;

export const CATEGORIES = [
  { slug: "daily-nutrition", name: "Daily nutrition", blurb: "Multivitamins, minerals and omega-3" },
  { slug: "protein-gut", name: "Protein & fibre", blurb: "Plant protein, fibre and probiotics" },
  { slug: "ayurveda", name: "Ayurvedic herbals", blurb: "Tulsi, chyawanprash and herbal blends" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const categoryName = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
