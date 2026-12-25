import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "About NutriNest: Nutrilite store in Kolkata",
  description: "NutriNest is an online Nutrilite store run by an independent Amway Business Owner in Kolkata. Why we keep labels clear and prices at printed MRP.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <InfoPage eyebrow="Our story" title="A small shop for everyday goodness" intro="NutriNest started with a simple idea: the things you use every day should be easy to understand and fairly priced.">
      <h2>What we sell</h2>
      <p>Genuine nutrition supplements: daily multivitamins and minerals, plant protein and fibre, and Ayurvedic herbal blends. Every product is sold sealed, at or below its printed MRP, with the full label details on its page.</p>
      <h2>How we work</h2>
      <ul>
        <li>Every product page lists its ingredients, nutrition information, how to use it and the label&apos;s safety notes.</li>
        <li>Prices are shown in rupees and include all taxes. If the selling price is below the MRP, both are shown; we don&apos;t invent discounts.</li>
        <li>We don&apos;t publish reviews we haven&apos;t received, and we don&apos;t make medical claims.</li>
        <li>Supplements are not a substitute for a varied diet. If you are pregnant, nursing, under 18 or have a medical condition, check with your doctor first.</li>
        <li>Orders are packed by hand and shipped with tracking.</li>
      </ul>
      <h2>Talk to us</h2>
      <p>Questions, ideas or a problem with an order? <Link href="/contact" className="font-semibold text-leaf-700 underline">Get in touch</Link>. A real person replies.</p>
    </InfoPage>
  );
}
