import "server-only";
import { randomUUID } from "node:crypto";
import { supabaseService } from "../supabase/server";
import type { FulfilmentStatus, NewOrder, Order, OrderItem, Product, ProductInput } from "../types";
import { type Repo, SetupError } from "./repo";

// Production store. Server code uses the service role (row-level security still guards every
// table for the public anon key); writes happen only after the caller has been checked.

type ProductRow = {
  id: string; slug: string; name: string; category: Product["category"]; size: string; mrp: number; price: number;
  description: string; ingredients: string; stock: number; low_stock_threshold: number; images: string[];
  bestseller: boolean; active: boolean; is_sample: boolean;
};

const toProduct = (r: ProductRow): Product => ({
  id: r.id, slug: r.slug, name: r.name, category: r.category, size: r.size, mrp: r.mrp, price: r.price,
  description: r.description, ingredients: r.ingredients, stock: r.stock, lowStockThreshold: r.low_stock_threshold,
  images: r.images ?? [], bestseller: r.bestseller, active: r.active, isSample: r.is_sample,
});

const fromProduct = (p: Partial<ProductInput>) => {
  const row: Record<string, unknown> = {};
  const map: Record<string, string> = { lowStockThreshold: "low_stock_threshold", isSample: "is_sample" };
  for (const [k, v] of Object.entries(p)) if (v !== undefined) row[map[k] ?? k] = v;
  return row;
};

type OrderRow = {
  id: string; order_number: string; access_token: string; user_id: string | null; customer_name: string; phone: string;
  email: string | null; address: string; city: string; state: string; pin: string; items: OrderItem[]; subtotal: number;
  delivery_fee: number; total: number; channel: Order["channel"]; payment_status: Order["paymentStatus"]; status: Order["status"];
  razorpay_order_id: string | null; razorpay_payment_id: string | null; stock_short: boolean; created_at: string; paid_at: string | null;
};

const toOrder = (r: OrderRow): Order => ({
  id: r.id, orderNumber: r.order_number, accessToken: r.access_token, userId: r.user_id, customerName: r.customer_name,
  phone: r.phone, email: r.email, address: r.address, city: r.city, state: r.state, pin: r.pin, items: r.items,
  subtotal: r.subtotal, deliveryFee: r.delivery_fee, total: r.total, channel: r.channel, paymentStatus: r.payment_status,
  status: r.status, razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, stockShort: r.stock_short,
  createdAt: r.created_at, paidAt: r.paid_at,
});

function check<T>(result: { data: T | null; error: { message: string; code?: string } | null }): T {
  if (result.error) {
    if (result.error.code === "23505") throw new SetupError("A product with this URL already exists.");
    throw new Error(result.error.message);
  }
  return result.data as T;
}

const db = () => supabaseService();

export const supabaseRepo: Repo = {
  kind: "supabase",
  async listProducts(opts) {
    let q = db().from("products").select("*").order("created_at", { ascending: true });
    if (!opts?.includeInactive) q = q.eq("active", true);
    return check<ProductRow[]>(await q).map(toProduct);
  },
  async getProduct(slug) {
    const row = check<ProductRow | null>(await db().from("products").select("*").eq("slug", slug).maybeSingle());
    return row ? toProduct(row) : null;
  },
  async getProductById(id) {
    const row = check<ProductRow | null>(await db().from("products").select("*").eq("id", id).maybeSingle());
    return row ? toProduct(row) : null;
  },
  async getProductsByIds(ids) {
    if (!ids.length) return [];
    return check<ProductRow[]>(await db().from("products").select("*").in("id", ids)).map(toProduct);
  },
  async createProduct(input) {
    return toProduct(check<ProductRow>(await db().from("products").insert(fromProduct(input)).select().single()));
  },
  async updateProduct(id, input) {
    return toProduct(check<ProductRow>(await db().from("products").update(fromProduct(input)).eq("id", id).select().single()));
  },
  async deleteProduct(id) {
    check(await db().from("products").delete().eq("id", id));
  },
  async uploadImage(file) {
    const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[file.type];
    if (!ext) throw new SetupError("Upload a JPG, PNG or WebP photo.");
    const name = `${randomUUID()}.${ext}`;
    const { error } = await db().storage.from("product-images").upload(name, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    return db().storage.from("product-images").getPublicUrl(name).data.publicUrl;
  },

  async createOrder(o: NewOrder) {
    const row = {
      order_number: o.orderNumber, access_token: o.accessToken, user_id: o.userId, customer_name: o.customerName, phone: o.phone,
      email: o.email, address: o.address, city: o.city, state: o.state, pin: o.pin, items: o.items, subtotal: o.subtotal,
      delivery_fee: o.deliveryFee, total: o.total, channel: o.channel, payment_status: o.paymentStatus, status: o.status,
      razorpay_order_id: o.razorpayOrderId,
    };
    return toOrder(check<OrderRow>(await db().from("orders").insert(row).select().single()));
  },
  async getOrderByNumber(orderNumber) {
    const row = check<OrderRow | null>(await db().from("orders").select("*").eq("order_number", orderNumber).maybeSingle());
    return row ? toOrder(row) : null;
  },
  async getOrderByRazorpayId(id) {
    const row = check<OrderRow | null>(await db().from("orders").select("*").eq("razorpay_order_id", id).maybeSingle());
    return row ? toOrder(row) : null;
  },
  async listOrders() {
    return check<OrderRow[]>(await db().from("orders").select("*").order("created_at", { ascending: false }).limit(500)).map(toOrder);
  },
  async listOrdersForUser(userId) {
    return check<OrderRow[]>(await db().from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false })).map(toOrder);
  },
  async markPaid(orderId, paymentId) {
    // One database transaction: lock the order, take stock, mark paid. Safe to call twice.
    check(await db().rpc("mark_order_paid", { p_order_id: orderId, p_payment_id: paymentId }));
    return toOrder(check<OrderRow>(await db().from("orders").select("*").eq("id", orderId).single()));
  },
  async setStatus(orderId, status: FulfilmentStatus) {
    const row = check<OrderRow | null>(
      await db().from("orders").update({ status }).eq("id", orderId).not("status", "in", "(pending_payment,cancelled)").select().maybeSingle(),
    );
    if (!row) throw new SetupError("Only confirmed orders can move through fulfilment.");
    return toOrder(row);
  },
  async setPaymentFailed(orderId) {
    check(await db().from("orders").update({ payment_status: "failed" }).eq("id", orderId).eq("payment_status", "pending"));
  },
};
