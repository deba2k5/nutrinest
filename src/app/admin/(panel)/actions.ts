"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATEGORIES } from "@/config/store";
import { requireAdmin } from "@/lib/admin";
import { repo, SetupError } from "@/lib/db";
import { ORDER_STATUSES, type ProductInput } from "@/lib/types";

const rupeesToPaise = z.coerce.number().min(0).max(1_000_000).transform((n) => Math.round(n * 100));

const ProductForm = z
  .object({
    name: z.string().trim().min(2, "Enter a product name.").max(120),
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can use lowercase letters, numbers and dashes.").max(80),
    category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]]),
    size: z.string().trim().min(1, "Enter the size, for example 500 g.").max(40),
    mrp: rupeesToPaise,
    price: rupeesToPaise,
    description: z.string().trim().min(10, "Write a short description.").max(8000),
    ingredients: z.string().trim().min(2, "List the ingredients or materials.").max(8000),
    stock: z.coerce.number().int().min(0).max(100000),
    lowStockThreshold: z.coerce.number().int().min(0).max(1000),
    bestseller: z.boolean(),
    active: z.boolean(),
    isSample: z.boolean(),
  })
  .refine((p) => p.price > 0, { message: "Selling price must be more than ₹0.", path: ["price"] })
  .refine((p) => p.price <= p.mrp, { message: "Selling price cannot be more than the MRP.", path: ["price"] });

export type ProductFormState = { error?: string; saved?: boolean };

const MAX_BYTES = 4 * 1024 * 1024;

export async function saveProduct(id: string | null, _: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = ProductForm.safeParse({
    ...Object.fromEntries(["name", "slug", "category", "size", "mrp", "price", "description", "ingredients", "stock", "lowStockThreshold"].map((k) => [k, form.get(k)])),
    bestseller: form.get("bestseller") === "on",
    active: form.get("active") === "on",
    isSample: form.get("isSample") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };

  try {
    const keep = form.getAll("keepImage").map(String).filter((s) => s.startsWith("/") || s.startsWith("https://"));
    const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.reduce((n, f) => n + f.size, 0) > MAX_BYTES) return { error: "Photos are too large. Upload up to 4 MB at a time." };
    const uploaded: string[] = [];
    for (const f of files) uploaded.push(await repo().uploadImage(f));
    const images = [...keep, ...uploaded].slice(0, 8);

    const input = { ...parsed.data, images } as ProductInput;
    const r = repo();
    if (id) await r.updateProduct(id, input);
    else {
      if (await r.getProduct(input.slug)) return { error: "Another product already uses that slug." };
      await r.createProduct(input);
    }
  } catch (err) {
    if (err instanceof SetupError) return { error: err.message };
    console.error("save product failed", err);
    return { error: "Couldn't save the product. Please try again." };
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (id) await repo().deleteProduct(id);
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function quickStock(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const stock = z.coerce.number().int().min(0).max(100000).safeParse(form.get("stock"));
  if (id && stock.success) await repo().updateProduct(id, { stock: stock.data });
  revalidatePath("/", "layout");
}

export async function setOrderStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const status = z.enum(ORDER_STATUSES).safeParse(form.get("status"));
  if (id && status.success) await repo().setStatus(id, status.data);
  revalidatePath("/admin", "layout");
}

/** For WhatsApp orders: record the payment the team received, which also takes the items out of stock. */
export async function markWhatsAppPaid(form: FormData) {
  await requireAdmin();
  const number = String(form.get("orderNumber") ?? "");
  const order = await repo().getOrderByNumber(number);
  if (order && order.channel === "whatsapp" && order.paymentStatus !== "paid") {
    await repo().markPaid(order.id, `manual_${order.orderNumber}`);
  }
  revalidatePath("/", "layout");
}
