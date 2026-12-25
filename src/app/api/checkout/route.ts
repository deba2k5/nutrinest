import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { CheckoutSchema, startCheckout } from "@/lib/checkout";
import { SetupError } from "@/lib/db";
import { env } from "@/lib/env";
import { clientIp, limited } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (limited(`checkout:${clientIp(req.headers)}`, 12)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }
  const parsed = CheckoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message ?? "Please check your details.", field: first?.path.join(".") }, { status: 400 });
  }
  // Online payment is switched off: orders are placed on WhatsApp only.
  if (parsed.data.channel !== "whatsapp") {
    return NextResponse.json({ error: "Online payment isn't available. Please order on WhatsApp." }, { status: 400 });
  }
  try {
    const customer = await getCustomer();
    return NextResponse.json(await startCheckout(parsed.data, customer?.id ?? null, env.razorpayKeyId));
  } catch (err) {
    if (err instanceof SetupError) return NextResponse.json({ error: err.message }, { status: 409 });
    console.error("checkout failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
