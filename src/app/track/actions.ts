"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { repo } from "@/lib/db";
import { clientIp, limited } from "@/lib/ratelimit";

export async function trackOrder(_: string | null, form: FormData): Promise<string | null> {
  if (limited(`track:${clientIp(await headers())}`, 10)) return "Too many tries. Please wait a minute.";
  const number = String(form.get("number") ?? "").trim().toUpperCase();
  const phone = String(form.get("phone") ?? "").replace(/\D/g, "").slice(-10);
  if (!/^NN\d{6}[A-Z0-9]{5}$/.test(number) || phone.length !== 10) return "Enter your order number (it starts with NN) and the 10-digit mobile number you used.";
  const order = await repo().getOrderByNumber(number);
  if (!order || order.phone !== phone) return "We couldn't find an order with those details.";
  redirect(`/order/${order.orderNumber}?t=${encodeURIComponent(order.accessToken)}`);
}
