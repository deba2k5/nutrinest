import { NextResponse } from "next/server";
import { z } from "zod";
import { repo } from "@/lib/db";

const Body = z.object({ ids: z.array(z.string().max(64)).max(40) });

/** Current price and stock for the items in a cart, straight from the database. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ products: [] });
  const products = (await repo().getProductsByIds(parsed.data.ids)).filter((p) => p.active);
  return NextResponse.json({
    products: products.map((p) => ({ id: p.id, slug: p.slug, name: p.name, size: p.size, mrp: p.mrp, price: p.price, stock: p.stock, image: p.images[0] ?? null })),
  });
}
