import { NextResponse } from "next/server";
import { z } from "zod";
import { repo } from "@/lib/db";
import { simulatedPayments } from "@/lib/env";

const Body = z.object({ orderNumber: z.string().max(32), token: z.string().max(64) });

/** Development only: stands in for Razorpay until its keys are added. Disabled in production. */
export async function POST(req: Request) {
  if (!simulatedPayments()) return NextResponse.json({ error: "Not available." }, { status: 404 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const order = await repo().getOrderByNumber(parsed.data.orderNumber);
  if (!order || order.accessToken !== parsed.data.token || !order.razorpayOrderId?.startsWith("sim_")) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const paid = await repo().markPaid(order.id, `sim_pay_${order.orderNumber}`);
  return NextResponse.json({ orderNumber: paid.orderNumber, token: paid.accessToken });
}
