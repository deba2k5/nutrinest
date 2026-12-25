// All money is in paise (₹1 = 100 paise) so totals never drift through floating point.

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: "daily-nutrition" | "protein-gut" | "ayurveda";
  size: string;
  mrp: number;
  price: number;
  description: string;
  ingredients: string;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  bestseller: boolean;
  active: boolean;
  isSample: boolean;
};

export type ProductInput = Omit<Product, "id">;

export const ORDER_STATUSES = ["new", "packed", "shipped", "delivered"] as const;
export type FulfilmentStatus = (typeof ORDER_STATUSES)[number];
export type OrderStatus = "pending_payment" | FulfilmentStatus | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed";
export type Channel = "razorpay" | "whatsapp";

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  image?: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  accessToken: string;
  userId: string | null;
  customerName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  state: string;
  pin: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  channel: Channel;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  stockShort: boolean;
  createdAt: string;
  paidAt: string | null;
};

export type NewOrder = Omit<Order, "id" | "createdAt" | "paidAt" | "razorpayPaymentId" | "stockShort">;
