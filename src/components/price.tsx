import { rupees } from "@/lib/pricing";

/** Selling price, with the MRP struck through only when the price really is lower. */
export function Price({ price, mrp, size = "md", note = false }: { price: number; mrp: number; size?: "sm" | "md" | "lg"; note?: boolean }) {
  const lower = price < mrp;
  const big = size === "lg" ? "text-3xl" : size === "md" ? "text-lg" : "text-base";
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className={`${big} font-extrabold text-ink`}>{rupees(price)}</span>
        {lower && (
          <>
            <span className="text-sm text-muted line-through">
              <span className="sr-only">MRP </span>
              {rupees(mrp)}
            </span>
            <span className="text-sm font-bold text-leaf-500">Save {rupees(mrp - price)}</span>
          </>
        )}
      </div>
      {note && <p className="mt-0.5 text-xs text-muted">{lower ? "MRP " + rupees(mrp) + " · " : "MRP · "}incl. of all taxes</p>}
    </div>
  );
}
