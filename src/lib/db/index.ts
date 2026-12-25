import "server-only";
import { hasSupabase, localMode } from "../env";
import { SAMPLE_PRODUCTS } from "../sample-products";
import { localRepo } from "./local";
import { type Repo, SetupError } from "./repo";
import { supabaseRepo } from "./supabase";

export { SetupError } from "./repo";

const notConnected = async (): Promise<never> => {
  throw new SetupError("The store is not connected to its database yet. Add the Supabase keys to the environment.");
};

/** A deployed site without Supabase still shows the sample catalogue, but takes no orders. */
const sampleRepo: Repo = {
  kind: "sample",
  listProducts: async () => SAMPLE_PRODUCTS,
  getProduct: async (slug) => SAMPLE_PRODUCTS.find((p) => p.slug === slug) ?? null,
  getProductById: async (id) => SAMPLE_PRODUCTS.find((p) => p.id === id) ?? null,
  getProductsByIds: async (ids) => SAMPLE_PRODUCTS.filter((p) => ids.includes(p.id)),
  createProduct: notConnected,
  updateProduct: notConnected,
  deleteProduct: notConnected,
  uploadImage: notConnected,
  createOrder: notConnected,
  getOrderByNumber: async () => null,
  getOrderByRazorpayId: async () => null,
  listOrders: async () => [],
  listOrdersForUser: async () => [],
  markPaid: notConnected,
  setStatus: notConnected,
  setPaymentFailed: notConnected,
};

export function repo(): Repo {
  if (hasSupabase()) return supabaseRepo;
  if (localMode()) return localRepo;
  return sampleRepo;
}
