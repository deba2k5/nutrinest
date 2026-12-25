import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { STORE } from "@/config/store";
import { repo, SetupError } from "./db";
import { hasRazorpay, simulatedPayments } from "./env";
import { deliveryFee, MAX_QTY_PER_ITEM, rupees } from "./pricing";
import { createRazorpayOrder } from "./razorpay";
import { randomToken } from "./session";
import type { Channel, Order, OrderItem } from "./types";

export const CheckoutSchema = z.object({
  items: z
    .array(z.object({ productId: z.string().min(1).max(64), quantity: z.number().int().min(1).max(MAX_QTY_PER_ITEM) }))
    .min(1, "Your cart is empty.")
    .max(30),
  customer: z.object({
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
    email: z.union([z.literal(""), z.string().trim().email("Enter a valid email or leave it empty.")]).optional(),
    address: z.string().trim().min(10, "Enter your full address: house, street and area.").max(300),
    city: z.string().trim().min(2, "Enter your city.").max(60),
    state: z.string().trim().min(2, "Enter your state.").max(60),
    pin: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code."),
  }),
  channel: z.enum(["razorpay", "whatsapp"]),
});

export type CheckoutInput = z.infer<typeof CheckoutSchema>;

/** Prices a cart from the database, never from the browser, and checks stock. */
export async function priceCart(lines: CheckoutInput["items"]) {
  const merged = new Map<string, number>();
  for (const l of lines) merged.set(l.productId, Math.min(MAX_QTY_PER_ITEM, (merged.get(l.productId) ?? 0) + l.quantity));
  const products = await repo().getProductsByIds([...merged.keys()]);
  const items: OrderItem[] = [];
  const problems: string[] = [];
  for (const [productId, quantity] of merged) {
    const p = products.find((x) => x.id === productId);
    if (!p || !p.active) {
      problems.push("An item in your cart is no longer available.");
      continue;
    }
    if (p.stock < quantity) {
      problems.push(p.stock === 0 ? `${p.name} is out of stock.` : `Only ${p.stock} of ${p.name} left.`);
      continue;
    }
    items.push({ productId, slug: p.slug, name: p.name, size: p.size, price: p.price, quantity, image: p.images[0] });
  }
  if (problems.length) throw new SetupError(problems.join(" "));
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const fee = deliveryFee(subtotal);
  return { items, subtotal, deliveryFee: fee, total: subtotal + fee };
}

function orderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear() % 100}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const tail = [...randomBytes(5)].map((b) => alphabet[b % alphabet.length]).join("");
  return `NN${ymd}${tail}`;
}

export function whatsappLink(order: Order) {
  const lines = [
    `Hello ${STORE.name}! I'd like to place this order.`,
    `Order: ${order.orderNumber}`,
    "",
    ...order.items.map((i) => `• ${i.name} (${i.size}) × ${i.quantity} = ${rupees(i.price * i.quantity)}`),
    "",
    `Subtotal: ${rupees(order.subtotal)}`,
    `Delivery: ${order.deliveryFee ? rupees(order.deliveryFee) : "Free"}`,
    `Total: ${rupees(order.total)} (incl. of all taxes)`,
    "",
    "Deliver to:",
    order.customerName,
    order.address,
    `${order.city}, ${order.state} – ${order.pin}`,
    `Mobile: ${order.phone}`,
  ];
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export type CheckoutResult =
  | { kind: "razorpay"; orderNumber: string; token: string; razorpayOrderId: string; keyId: string; amount: number; name: string; phone: string; email: string }
  | { kind: "simulated"; orderNumber: string; token: string; amount: number }
  | { kind: "whatsapp"; orderNumber: string; token: string; url: string };

export async function startCheckout(input: CheckoutInput, userId: string | null, keyId: string): Promise<CheckoutResult> {
  const priced = await priceCart(input.items);
  const number = orderNumber();
  const token = randomToken();
  const channel: Channel = input.channel;
  const c = input.customer;

  let razorpayOrderId: string | null = null;
  let simulated = false;
  if (channel === "razorpay") {
    if (hasRazorpay()) {
      razorpayOrderId = (await createRazorpayOrder(priced.total, number, { order_number: number })).id;
    } else if (simulatedPayments()) {
      razorpayOrderId = `sim_${randomToken(9)}`;
      simulated = true;
    } else {
      throw new SetupError("Online payment is not set up yet. Please order on WhatsApp.");
    }
  }

  const order = await repo().createOrder({
    orderNumber: number,
    accessToken: token,
    userId,
    customerName: c.name,
    phone: c.phone,
    email: c.email || null,
    address: c.address,
    city: c.city,
    state: c.state,
    pin: c.pin,
    items: priced.items,
    subtotal: priced.subtotal,
    deliveryFee: priced.deliveryFee,
    total: priced.total,
    channel,
    paymentStatus: "pending",
    // A WhatsApp order is confirmed in the chat; the team sees it straight away.
    status: channel === "whatsapp" ? "new" : "pending_payment",
    razorpayOrderId,
  });

  if (channel === "whatsapp") return { kind: "whatsapp", orderNumber: number, token, url: whatsappLink(order) };
  if (simulated) return { kind: "simulated", orderNumber: number, token, amount: priced.total };
  return { kind: "razorpay", orderNumber: number, token, razorpayOrderId: razorpayOrderId!, keyId, amount: priced.total, name: c.name, phone: c.phone, email: c.email || "" };
}
