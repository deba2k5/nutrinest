"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { STORE } from "@/config/store";
import { LogoMark } from "./logo";

const COLS = [
  { title: "Shop", links: [["All products", "/shop"], ["Daily nutrition", "/shop?category=daily-nutrition"], ["Protein & fibre", "/shop?category=protein-gut"], ["Ayurvedic herbals", "/shop?category=ayurveda"]] },
  { title: "Help", links: [["Track an order", "/track"], ["Shipping", "/shipping"], ["Returns & refunds", "/returns"], ["Contact us", "/contact"]] },
  { title: "About", links: [["Our story", "/about"], ["Privacy policy", "/privacy"], ["Terms of use", "/terms"], ["Your account", "/account"]] },
];

export function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  const s = STORE.seller;
  const g = STORE.grievanceOfficer;
  return (
    <footer className="relative mt-24 overflow-hidden bg-leaf-900 text-leaf-100">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-turmeric-400/10 blur-3xl" />
      <div className="container-x relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="h-11 w-11" />
              <span className="font-display text-3xl text-white">
                Nutri<span className="italic text-turmeric-300">Nest</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-leaf-200">{STORE.tagline}. Simple ingredients, honest prices, packed with care.</p>
            <div className="mt-6 grid gap-1 text-sm text-leaf-200">
              <p className="font-bold uppercase tracking-[0.18em] text-turmeric-300">Sold by</p>
              <p className="font-semibold text-white">{s.legalName}</p>
              <p>{s.address}</p>
              <p>
                <a className="underline-offset-4 hover:underline" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a>
                {" · "}
                <a className="underline-offset-4 hover:underline" href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                {s.email && (
                  <>
                    {" · "}
                    <a className="underline-offset-4 hover:underline" href={`mailto:${s.email}`}>{s.email}</a>
                  </>
                )}
              </p>
              <p>Amway Business Owner (ABO) ID: <span className="font-semibold text-white">{s.aboId}</span></p>
              {s.gstin && <p>GSTIN: {s.gstin}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLS.map((c) => (
              <div key={c.title}>
                <h2 className="mb-4 font-sans text-xs font-extrabold uppercase tracking-[0.18em] text-turmeric-300">{c.title}</h2>
                <ul className="space-y-2.5">
                  {c.links.map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="text-leaf-100 transition-colors hover:text-white">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <h2 className="mb-4 font-sans text-xs font-extrabold uppercase tracking-[0.18em] text-turmeric-300">Grievance officer</h2>
              <address className="space-y-1 text-sm not-italic text-leaf-200">
                <p className="font-semibold text-white">{g.name}</p>
                <p>{g.designation}</p>
                <p>{g.address}</p>
                {g.email && <p><a href={`mailto:${g.email}`} className="hover:text-white">{g.email}</a></p>}
                <p><a href={`tel:${g.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{g.phone}</a></p>
                <p>{g.hours}</p>
              </address>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-leaf-300 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {STORE.name}. All prices in ₹, inclusive of all taxes.</p>
          <p>Orders on WhatsApp · confirmed in the chat</p>
          <p className="basis-full text-xs text-leaf-400">NutriNest is run by an independent Amway Business Owner (ABO ID {s.aboId}) and is not the official Amway or Nutrilite website. Nutrilite and Amway are trademarks of their respective owners.</p>
        </div>
      </div>
    </footer>
  );
}
