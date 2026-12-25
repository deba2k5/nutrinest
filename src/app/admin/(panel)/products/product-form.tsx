"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { CATEGORIES } from "@/config/store";
import type { Product } from "@/lib/types";
import { type ProductFormState, saveProduct } from "../actions";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct.bind(null, product?.id ?? null), {});
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);

  const money = (p?: number) => (p === undefined ? "" : (p / 100).toString());

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5 rounded-3xl bg-white p-6 shadow-soft">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" name="name" required className="field" value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
          </div>
          <div>
            <label className="label" htmlFor="slug">Web address (slug)</label>
            <input id="slug" name="slug" required className="field" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} />
            <p className="mt-1 text-xs text-muted">/product/{slug || "…"}</p>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={product?.category ?? "daily-nutrition"} className="field">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="size">Size</label>
            <input id="size" name="size" required placeholder="500 g" defaultValue={product?.size} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="stock">Stock</label>
            <input id="stock" name="stock" type="number" min={0} required defaultValue={product?.stock ?? 0} className="field" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="mrp">MRP (₹, incl. taxes)</label>
            <input id="mrp" name="mrp" type="number" min={0} step="0.01" required defaultValue={money(product?.mrp)} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="price">Selling price (₹)</label>
            <input id="price" name="price" type="number" min={0} step="0.01" required defaultValue={money(product?.price)} className="field" />
            <p className="mt-1 text-xs text-muted">Never more than the MRP.</p>
          </div>
          <div>
            <label className="label" htmlFor="lowStockThreshold">Low-stock alert at</label>
            <input id="lowStockThreshold" name="lowStockThreshold" type="number" min={0} required defaultValue={product?.lowStockThreshold ?? 5} className="field" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={10} required maxLength={8000} defaultValue={product?.description} className="field" />
          <p className="mt-1 text-xs text-muted">Start a line with &quot;## &quot; for a heading or &quot;- &quot; for a bullet. Rows like &quot;Energy | 9 kcal&quot; become a table.</p>
          <p className="mt-1 text-xs text-muted">Describe the product plainly. Avoid health or medical claims.</p>
        </div>
        <div>
          <label className="label" htmlFor="ingredients">Ingredients & nutrition</label>
          <textarea id="ingredients" name="ingredients" rows={8} required maxLength={8000} defaultValue={product?.ingredients} className="field" />
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="font-sans font-bold">Photos</h2>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {images.map((src) => (
              <div key={src} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-turmeric-50">
                <input type="hidden" name="keepImage" value={src} />
                <Image src={src} alt="" fill sizes="100px" className="object-cover" />
                <button type="button" onClick={() => setImages((l) => l.filter((x) => x !== src))} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-sm font-bold text-chilli-600 shadow" aria-label="Remove photo">×</button>
              </div>
            ))}
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="aspect-[4/5] w-full rounded-xl object-cover opacity-80 ring-2 ring-turmeric-300" />
            ))}
          </div>
          <label className="mt-3 block">
            <span className="label">Add photos</span>
            <input
              type="file"
              name="photos"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-leaf-50 file:px-4 file:py-2 file:font-bold file:text-leaf-700"
              onChange={(e) => setPreviews([...(e.target.files ?? [])].map((f) => URL.createObjectURL(f)))}
            />
          </label>
          <p className="mt-1 text-xs text-muted">JPG, PNG or WebP, up to 4 MB in total per save. The first photo is the main one.</p>
        </div>
        <div className="space-y-3 rounded-3xl bg-white p-6 shadow-soft">
          {[
            ["active", "Visible in the store", product?.active ?? true],
            ["bestseller", "Show as a bestseller", product?.bestseller ?? false],
            ["isSample", "Mark as sample product", product?.isSample ?? false],
          ].map(([n, l, d]) => (
            <label key={n as string} className="flex items-center gap-3 font-semibold">
              <input type="checkbox" name={n as string} defaultChecked={d as boolean} className="h-5 w-5 accent-leaf-700" />
              {l as string}
            </label>
          ))}
        </div>
        {state.error && <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">{state.error}</p>}
        <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Saving…" : product ? "Save changes" : "Add product"}</button>
      </div>
    </form>
  );
}
