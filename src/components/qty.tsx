"use client";

import { MinusIcon, PlusIcon } from "./icons";

export function QuantityStepper({ value, max, onChange, size = "md", label = "Quantity" }: { value: number; max: number; onChange: (n: number) => void; size?: "sm" | "md"; label?: string }) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-12";
  return (
    <div className={`inline-flex ${h} items-center rounded-full bg-white shadow-[inset_0_0_0_1.5px_#e3e0d4]`} role="group" aria-label={label}>
      <button type="button" className={`grid ${h} ${w} place-items-center rounded-full text-leaf-700 hover:bg-leaf-50 disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <MinusIcon width={18} height={18} />
      </button>
      <output className="min-w-8 text-center font-bold tabular-nums" aria-live="polite">{value}</output>
      <button type="button" className={`grid ${h} ${w} place-items-center rounded-full text-leaf-700 hover:bg-leaf-50 disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <PlusIcon width={18} height={18} />
      </button>
    </div>
  );
}
