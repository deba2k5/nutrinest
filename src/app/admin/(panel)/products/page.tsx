import Image from "next/image";
import Link from "next/link";
import { categoryName } from "@/config/store";
import { repo } from "@/lib/db";
import { rupees } from "@/lib/pricing";
import { quickStock } from "../actions";

export default async function Products({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const products = await repo().listProducts({ includeInactive: true });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl text-leaf-800">Products</h1>
        <Link href="/admin/products/new" className="btn btn-primary">+ Add product</Link>
      </div>
      {saved && <p role="status" className="mt-4 rounded-2xl bg-leaf-50 p-3 text-sm font-semibold text-leaf-700">Saved.</p>}
      <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-soft">
        <ul className="divide-y divide-black/5">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-turmeric-50">
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/products/${p.id}`} className="font-bold hover:text-leaf-700">{p.name}</Link>
                  {!p.active && <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-bold text-muted">Hidden</span>}
                  {p.isSample && <span className="rounded-full bg-turmeric-100 px-2 py-0.5 text-xs font-bold text-turmeric-600">Sample</span>}
                </div>
                <p className="text-sm text-muted">{categoryName(p.category)} · {p.size} · {rupees(p.price)}{p.price < p.mrp && <> (MRP {rupees(p.mrp)})</>}</p>
              </div>
              <form action={quickStock} className="flex items-center gap-2">
                <input type="hidden" name="id" value={p.id} />
                <label htmlFor={`stock-${p.id}`} className={`text-sm font-bold ${p.stock <= p.lowStockThreshold ? "text-chilli-600" : "text-muted"}`}>Stock</label>
                <input key={p.stock} id={`stock-${p.id}`} name="stock" type="number" min={0} defaultValue={p.stock} className="field !min-h-10 w-20 !rounded-xl !py-1.5" />
                <button className="btn btn-ghost !min-h-10 !px-3 text-sm">Save</button>
              </form>
              <Link href={`/admin/products/${p.id}`} className="btn btn-ghost !min-h-10 !px-4 text-sm">Edit</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
