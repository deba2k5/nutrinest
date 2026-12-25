import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCustomer } from "@/lib/auth";
import { repo } from "@/lib/db";
import { hasRazorpay, simulatedPayments } from "@/lib/env";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const customer = await getCustomer();
  const payments = hasRazorpay() ? "razorpay" : simulatedPayments() ? "simulated" : "off";
  return <CheckoutForm payments={payments} ordersOpen={repo().kind !== "sample"} email={customer?.email ?? ""} />;
}
