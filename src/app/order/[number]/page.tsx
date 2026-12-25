import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/icons";
import { Timeline } from "@/components/order/timeline";
import { Reveal } from "@/components/reveal";
import { whatsappLink } from "@/lib/checkout";
import { statusText, viewableOrder } from "@/lib/orders";
import { rupees } from "@/lib/pricing";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

type Props = { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  const { number } = await params;
  const { t } = await searchParams;
  const order = await viewableOrder(number, t);

  if (!order) {
    return (
      <div className="container-x pt-16">
        <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <h1 className="text-4xl text-leaf-800">Order not found</h1>
          <p className="mt-3 text-muted">Check the link, or look up your order with its number and your mobile number.</p>
          <Link href="/track" className="btn btn-primary mt-6">Track an order</Link>
        </div>
      </div>
    );
  }

  const placed = order.status !== "pending_payment" && order.status !== "cancelled";
  const whatsappPending = order.channel === "whatsapp" && order.paymentStatus !== "paid";
  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(order.createdAt));

  return (
    <div className="container-x pt-10 md:pt-14">
      <div className="mx-auto max-w-3xl">
        <Reveal className="text-center">
          {placed ? (
            <div className="relative mx-auto grid h-20 w-20 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-leaf-200 opacity-60 [animation-iteration-count:2]" />
              <span className="relative grid h-20 w-20 place-items-center rounded-full bg-leaf-500 text-4xl text-white shadow-lift">✓</span>
            </div>
          ) : (
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-turmeric-100 text-4xl">⏳</span>
          )}
          <p className="eyebrow mt-6">Order {order.orderNumber}</p>
          <h1 className="mt-2 text-4xl text-leaf-800 md:text-5xl">
            {order.status === "pending_payment" ? "Waiting for payment" : order.status === "cancelled" ? "Order cancelled" : whatsappPending ? "Order received" : `Thank you, ${order.customerName.split(" ")[0]}!`}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-muted">
            {order.status === "pending_payment"
              ? "We haven't received the payment for this order yet. If money was taken, it will update here shortly."
              : whatsappPending
                ? "Send the prefilled WhatsApp message if you haven't yet. Our team will confirm your order and how to pay."
                : "Your payment is confirmed and we're getting your order ready. Save this page to track it."}
          </p>
          {whatsappPending && (
            <a href={whatsappLink(order)} target="_blank" rel="noopener noreferrer" className="btn mt-6 bg-[#1f8f4e] text-white hover:bg-[#187a41]">
              <WhatsAppIcon /> Open WhatsApp
            </a>
          )}
        </Reveal>

        {placed && (
          <Reveal delay={0.1} className="mt-10 rounded-[2rem] bg-white p-6 shadow-soft md:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-sans text-lg font-bold">Status</h2>
              <span className="rounded-full bg-leaf-50 px-3 py-1 text-sm font-bold text-leaf-700">{statusText(order)}</span>
            </div>
            <Timeline status={order.status} />
          </Reveal>
        )}

        <Reveal delay={0.15} className="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[2rem] bg-white p-6 shadow-soft md:p-8">
            <h2 className="font-sans text-lg font-bold">Items</h2>
            <ul className="mt-4 divide-y divide-leaf-100">
              {order.items.map((i) => (
                <li key={i.productId} className="flex items-center gap-3 py-3">
                  <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-turmeric-50">
                    {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{i.name}</span>
                    <span className="text-xs text-muted">{i.size} · {i.quantity} × {rupees(i.price)}</span>
                  </span>
                  <span className="text-sm font-bold">{rupees(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-leaf-100 pt-4 text-[0.95rem]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.deliveryFee ? rupees(order.deliveryFee) : "Free"}</dd></div>
              <div className="flex justify-between pt-2 text-lg font-extrabold"><dt>Total</dt><dd>{rupees(order.total)}</dd></div>
            </dl>
            <p className="mt-1 text-xs text-muted">Incl. of all taxes</p>
          </div>
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-6 shadow-soft">
              <h2 className="font-sans text-lg font-bold">Delivering to</h2>
              <address className="mt-2 text-sm not-italic leading-relaxed text-muted">
                <span className="font-semibold text-ink">{order.customerName}</span>
                <br />
                {order.address}
                <br />
                {order.city}, {order.state} – {order.pin}
                <br />
                +91 {order.phone}
              </address>
            </div>
            <div className="rounded-[2rem] bg-white p-6 text-sm shadow-soft">
              <h2 className="font-sans text-lg font-bold">Payment</h2>
              <p className="mt-2 text-muted">{order.channel === "whatsapp" ? "Order on WhatsApp" : "Razorpay (UPI, card or net banking)"}</p>
              <p className="mt-1 font-semibold">{order.paymentStatus === "paid" ? "Paid" : order.paymentStatus === "failed" ? "Payment failed" : "Not paid yet"}</p>
              <p className="mt-3 text-xs text-muted">Placed {date}</p>
            </div>
          </div>
        </Reveal>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn btn-primary">Continue shopping</Link>
          <Link href="/contact" className="btn btn-ghost">Need help?</Link>
        </div>
      </div>
    </div>
  );
}
