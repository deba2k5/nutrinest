import type { FulfilmentStatus, NewOrder, Order, Product, ProductInput } from "../types";

export class SetupError extends Error {}

/** Everything the store reads and writes. Supabase in production; a local file while developing. */
export interface Repo {
  readonly kind: "supabase" | "local" | "sample";
  listProducts(opts?: { includeInactive?: boolean }): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  createProduct(input: ProductInput): Promise<Product>;
  updateProduct(id: string, input: Partial<ProductInput>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  uploadImage(file: File): Promise<string>;

  createOrder(order: NewOrder): Promise<Order>;
  getOrderByNumber(orderNumber: string): Promise<Order | null>;
  getOrderByRazorpayId(razorpayOrderId: string): Promise<Order | null>;
  listOrders(): Promise<Order[]>;
  listOrdersForUser(userId: string): Promise<Order[]>;
  /** Marks a Razorpay order paid and takes its items out of stock, exactly once. */
  markPaid(orderId: string, paymentId: string): Promise<Order>;
  setStatus(orderId: string, status: FulfilmentStatus): Promise<Order>;
  setPaymentFailed(orderId: string): Promise<void>;
}
