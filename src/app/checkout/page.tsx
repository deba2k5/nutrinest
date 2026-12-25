import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCustomer } from "@/lib/auth";
import { repo } from "@/lib/db";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const customer = await getCustomer();
  // Orders are placed on WhatsApp only; online payment is switched off.
  const payments = "off" as const;
  return <CheckoutForm payments={payments} ordersOpen={repo().kind !== "sample"} email={customer?.email ?? ""} />;
}
