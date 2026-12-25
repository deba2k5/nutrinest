import "server-only";
import { getCustomer, isAdmin } from "./auth";
import { repo } from "./db";
import { safeEqual } from "./session";
import type { Order } from "./types";

/** An order the visitor may see: they hold its private link, placed it while signed in, or are an admin. */
export async function viewableOrder(orderNumber: string, token: string | undefined): Promise<Order | null> {
  const order = await repo().getOrderByNumber(orderNumber.toUpperCase());
  if (!order) return null;
  if (token && safeEqual(token, order.accessToken)) return order;
  const customer = await getCustomer();
  if (customer && order.userId === customer.id) return order;
  if (await isAdmin()) return order;
  return null;
}

export function statusText(o: Order) {
  if (o.status === "cancelled") return "Cancelled";
  if (o.status === "pending_payment") return o.paymentStatus === "failed" ? "Payment failed" : "Awaiting payment";
  return { new: "Order placed", packed: "Packed", shipped: "Shipped", delivered: "Delivered" }[o.status];
}
