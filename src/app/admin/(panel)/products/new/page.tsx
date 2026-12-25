import Link from "next/link";
import { ProductForm } from "../product-form";

export default function NewProduct() {
  return (
    <div>
      <Link href="/admin/products" className="text-sm font-bold text-leaf-700">← Products</Link>
      <h1 className="mb-6 mt-2 text-4xl text-leaf-800">Add product</h1>
      <ProductForm />
    </div>
  );
}
