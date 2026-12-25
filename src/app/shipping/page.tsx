import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Shipping policy", description: "NutriNest delivery fees, timelines and tracking. ₹49 delivery, free above ₹799." };

export default function Shipping() {
  return (
    <InfoPage eyebrow="Help" title="Shipping policy" updated="25 December 2026">
      <h2>Delivery fee</h2>
      <ul>
        <li>Orders up to ₹799: flat ₹49 delivery.</li>
        <li>Orders above ₹799: free delivery.</li>
      </ul>
      <p>The fee is shown in your cart and at checkout before you pay. All prices include taxes.</p>
      <h2>Timelines</h2>
      <p>We pack orders within 1–2 working days of payment. Most orders arrive within 3–7 working days of dispatch, depending on your PIN code. Remote areas can take longer.</p>
      <h2>Tracking</h2>
      <p>Use the <a href="/track" className="text-leaf-700 underline">Track order</a> page with your order number and mobile number. You&apos;ll see when your order is packed, shipped and delivered.</p>
      <h2>Where we deliver</h2>
      <p>We deliver across India. If we can&apos;t deliver to your PIN code, we&apos;ll contact you and refund your payment in full.</p>
    </InfoPage>
  );
}
