import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "Returns & refunds", description: "How to return a damaged or wrong item and get a refund from NutriNest." };

export default function Returns() {
  return (
    <InfoPage eyebrow="Help" title="Returns & refunds" updated="25 December 2026">
      <h2>Damaged, leaking or wrong items</h2>
      <p>If something arrives damaged, leaking, expired or isn&apos;t what you ordered, tell us within 48 hours of delivery. Send your order number and a photo on WhatsApp or by email. We&apos;ll send a replacement or refund you in full, including delivery.</p>
      <h2>Change of mind</h2>
      <p>Because many of our products are food or personal care, we can&apos;t take back opened items. Unopened, sealed home products can be returned within 7 days of delivery; return shipping is paid by you.</p>
      <h2>Refunds</h2>
      <ul>
        <li>Refunds go back to the original payment method (UPI, card or net banking).</li>
        <li>We start a refund within 2 working days of approving it. Your bank may take 5–7 working days to show it.</li>
        <li>If an item sells out after you&apos;ve paid, we&apos;ll contact you and refund that item in full.</li>
      </ul>
      <h2>Cancellations</h2>
      <p>You can cancel any order before it is shipped by contacting us. We refund the full amount.</p>
    </InfoPage>
  );
}
