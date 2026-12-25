import type { Metadata } from "next";
import { TrackForm } from "./track-form";

export const metadata: Metadata = { title: "Track your order", description: "Track your NutriNest order with your order number and mobile number." };

export default function TrackPage() {
  return (
    <div className="container-x pt-14">
      <div className="mx-auto max-w-lg">
        <p className="eyebrow text-center">Order tracking</p>
        <h1 className="mt-3 text-center text-5xl text-leaf-800">Where&apos;s my order?</h1>
        <p className="mt-3 text-center text-muted">Your order number is on your confirmation page and in your WhatsApp message.</p>
        <TrackForm />
      </div>
    </div>
  );
}
