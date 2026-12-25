import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";
import { STORE } from "@/config/store";

export const metadata: Metadata = { title: "Terms of use", description: "The terms for buying from NutriNest." };

export default function Terms() {
  return (
    <InfoPage eyebrow="Legal" title="Terms of use" updated="25 December 2026">
      <h2>Who we are</h2>
      <p>This store, {STORE.seller.legalName}, {STORE.seller.address}, is run by an independent Amway Business Owner (ABO ID {STORE.seller.aboId}) (“we”). By placing an order you agree to these terms.</p>
      <h2>Prices</h2>
      <p>All prices are in Indian rupees (₹) and include all applicable taxes. The delivery fee is shown before you pay. We check prices and stock when you place the order; the amount you pay is the amount shown at checkout.</p>
      <h2>Orders</h2>
      <p>An order paid online is confirmed once the payment succeeds. An order placed on WhatsApp is confirmed when our team replies in the chat. We may cancel an order and refund you in full if an item is unavailable or a price was shown in error.</p>
      <h2>Products</h2>
      <p>We describe products as accurately as we can. Photos are for illustration; packaging can change. Products marked “sample” are placeholders that show how the store works. Our products are not intended to diagnose, treat or cure any condition. If you have allergies, read the ingredients before buying.</p>
      <h2>Delivery, returns and refunds</h2>
      <p>See our shipping and returns policies, which form part of these terms.</p>
      <h2>Complaints</h2>
      <p>Contact our grievance officer, {STORE.grievanceOfficer.name}, on {STORE.grievanceOfficer.email || STORE.grievanceOfficer.phone}. These terms are governed by the laws of India.</p>
    </InfoPage>
  );
}
