import "server-only";
import { hasSupabase, localMode } from "../env";
import { localRepo } from "./local";
import { type Repo, SetupError } from "./repo";
import { supabaseRepo } from "./supabase";

export { SetupError } from "./repo";

const notConnected = async (): Promise<never> => {
  throw new SetupError("The store is not connected to its database yet. Add the Supabase keys to the environment.");
};

/** A deployed site without Supabase shows the pages with no products and takes no orders. */
const sampleRepo: Repo = {
  kind: "sample",
  listProducts: async () => [],
  getProduct: async () => null,
  getProductById: async () => null,
  getProductsByIds: async () => [],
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
