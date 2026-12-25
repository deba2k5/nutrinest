import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { SAMPLE_PRODUCTS } from "../sample-products";
import type { FulfilmentStatus, NewOrder, Order, Product } from "../types";
import { type Repo, SetupError } from "./repo";

// Development-only store: one JSON file in .data/, so the whole shop works on this computer before
// Supabase is connected. Never used in production.

type Data = { products: Product[]; orders: Order[] };
const FILE = path.join(process.cwd(), ".data", "store.json");
let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Data> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Data;
  } catch {
    return { products: structuredClone(SAMPLE_PRODUCTS), orders: [] };
  }
}

async function save(data: Data) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(data, null, 2));
}

/** Serialises writes so two requests never overwrite each other's changes. */
function mutate<T>(fn: (data: Data) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const data = await load();
    const result = await fn(data);
    await save(data);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

const find = <T extends { id: string }>(list: T[], id: string) => {
  const item = list.find((x) => x.id === id);
  if (!item) throw new SetupError("Not found");
  return item;
};

export const localRepo: Repo = {
  kind: "local",
  async listProducts(opts) {
    const { products } = await load();
    return products.filter((p) => opts?.includeInactive || p.active);
  },
  async getProduct(slug) {
    return (await load()).products.find((p) => p.slug === slug) ?? null;
  },
  async getProductById(id) {
    return (await load()).products.find((p) => p.id === id) ?? null;
  },
  async getProductsByIds(ids) {
    return (await load()).products.filter((p) => ids.includes(p.id));
  },
  createProduct: (input) =>
    mutate((d) => {
      if (d.products.some((p) => p.slug === input.slug)) throw new SetupError("A product with this URL already exists.");
      const product = { ...input, id: randomUUID() };
      d.products.push(product);
      return product;
    }),
  updateProduct: (id, input) =>
    mutate((d) => {
      const product = find(d.products, id);
      if (input.slug && d.products.some((p) => p.slug === input.slug && p.id !== id)) throw new SetupError("A product with this URL already exists.");
      Object.assign(product, input);
      return product;
    }),
  deleteProduct: (id) =>
    mutate((d) => {
      d.products = d.products.filter((p) => p.id !== id);
    }),
  async uploadImage(file) {
    const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[file.type];
    if (!ext) throw new SetupError("Upload a JPG, PNG or WebP photo.");
    const name = `${randomUUID()}.${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    return `/uploads/${name}`;
  },

  createOrder: (order: NewOrder) =>
    mutate((d) => {
      const created: Order = { ...order, id: randomUUID(), createdAt: new Date().toISOString(), paidAt: null, razorpayPaymentId: null, stockShort: false };
      d.orders.push(created);
      return created;
    }),
  async getOrderByNumber(orderNumber) {
    return (await load()).orders.find((o) => o.orderNumber === orderNumber) ?? null;
  },
  async getOrderByRazorpayId(id) {
    return (await load()).orders.find((o) => o.razorpayOrderId === id) ?? null;
  },
  async listOrders() {
    return (await load()).orders.slice().reverse();
  },
  async listOrdersForUser(userId) {
    return (await load()).orders.filter((o) => o.userId === userId).reverse();
  },
  markPaid: (orderId, paymentId) =>
    mutate((d) => {
      const order = find(d.orders, orderId);
      if (order.paymentStatus === "paid") return order;
      for (const item of order.items) {
        const product = d.products.find((p) => p.id === item.productId);
        if (!product) continue;
        if (product.stock < item.quantity) order.stockShort = true;
        product.stock = Math.max(0, product.stock - item.quantity);
      }
      Object.assign(order, {
        paymentStatus: "paid",
        status: order.status === "pending_payment" ? "new" : order.status,
        razorpayPaymentId: paymentId,
        paidAt: new Date().toISOString(),
      });
      return order;
    }),
  setStatus: (orderId, status: FulfilmentStatus) =>
    mutate((d) => {
      const order = find(d.orders, orderId);
      if (order.status === "pending_payment" || order.status === "cancelled") throw new SetupError("Only confirmed orders can move through fulfilment.");
      order.status = status;
      return order;
    }),
  setPaymentFailed: (orderId) =>
    mutate((d) => {
      const order = find(d.orders, orderId);
      if (order.paymentStatus === "pending") order.paymentStatus = "failed";
    }),
};
