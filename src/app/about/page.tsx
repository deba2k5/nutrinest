import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Our story", description: "Why NutriNest keeps its range small, its labels clear and its prices honest." };

export default function About() {
  return (
    <InfoPage eyebrow="Our story" title="A small shop for everyday goodness" intro="NutriNest started with a simple idea: the things you use every day should be easy to understand and fairly priced.">
      <h2>What we sell</h2>
      <p>Pantry staples like spices, jaggery and cold-pressed oils; gentle body care; and useful things for the home. We keep the range small so we can know every product well.</p>
      <h2>How we work</h2>
      <ul>
        <li>Every product page lists what&apos;s inside or what it&apos;s made of.</li>
        <li>Prices are shown in rupees and include all taxes. If the selling price is below the MRP, both are shown; we don&apos;t invent discounts.</li>
        <li>We don&apos;t publish reviews we haven&apos;t received, and we don&apos;t make medical claims.</li>
        <li>Orders are packed by hand and shipped with tracking.</li>
      </ul>
      <h2>Talk to us</h2>
      <p>Questions, ideas or a problem with an order? <Link href="/contact" className="font-semibold text-leaf-700 underline">Get in touch</Link>. A real person replies.</p>
    </InfoPage>
  );
}
