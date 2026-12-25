import { NextResponse } from "next/server";
import { repo } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";

/** Backup path: marks orders paid even if the shopper closed the tab before the browser could confirm. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }
  const event = JSON.parse(raw) as {
    event: string;
    payload?: { payment?: { entity?: { id: string; order_id: string } } };
  };
  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });
  const order = await repo().getOrderByRazorpayId(payment.order_id);
  if (!order) return NextResponse.json({ ok: true });
  if (event.event === "payment.captured" || event.event === "order.paid") await repo().markPaid(order.id, payment.id);
  else if (event.event === "payment.failed") await repo().setPaymentFailed(order.id);
  return NextResponse.json({ ok: true });
}
