import Link from "next/link";
import { notFound } from "next/navigation";
import { repo } from "@/lib/db";
import { deleteProduct } from "../../actions";
import { ProductForm } from "../product-form";
import { DeleteButton } from "./delete-button";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const product = await repo().getProductById((await params).id);
  if (!product) notFound();
  return (
    <div>
      <Link href="/admin/products" className="text-sm font-bold text-leaf-700">← Products</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl text-leaf-800">{product.name}</h1>
        <div className="flex gap-2">
          <Link href={`/product/${product.slug}`} className="btn btn-ghost !min-h-10 text-sm">View in store ↗</Link>
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={product.id} />
            <DeleteButton name={product.name} />
          </form>
        </div>
      </div>
      <ProductForm product={product} />
    </div>
  );
}
