import { LeafIcon } from "../icons";

const ITEMS = ["Free delivery above ₹799", "Prices include all taxes", "Pay by UPI, card or net banking", "Order on WhatsApp", "Packed with care", "Simple ingredients"];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative overflow-hidden border-y border-leaf-800 bg-leaf-700 py-4 text-leaf-50" aria-label="Store highlights">
      <ul className="animate-marquee flex w-max gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <li key={i} aria-hidden={i >= ITEMS.length} className="flex items-center gap-10 font-display text-xl italic sm:text-2xl">
            {t}
            <LeafIcon className="text-turmeric-300" />
          </li>
        ))}
      </ul>
    </div>
  );
}
