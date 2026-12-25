import { NextResponse } from "next/server";
import { z } from "zod";
import { repo } from "@/lib/db";
import { hasRazorpay } from "@/lib/env";
import { verifyPaymentSignature } from "@/lib/razorpay";

const Body = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
});

/** Called by the browser after Razorpay checkout. Nothing is trusted until the signature checks out. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !hasRazorpay()) return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }
  const order = await repo().getOrderByRazorpayId(razorpay_order_id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const paid = await repo().markPaid(order.id, razorpay_payment_id);
  return NextResponse.json({ orderNumber: paid.orderNumber, token: paid.accessToken });
}
