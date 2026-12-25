"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/pricing";

export type CartLine = { productId: string; slug: string; name: string; size: string; price: number; mrp: number; image: string | null; stock: number; quantity: number };
type AddInput = Omit<CartLine, "quantity">;

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: AddInput, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  bump: number;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "nutrinest-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const synced = useRef(false);

  // Restore the saved cart, then refresh prices and stock from the server.
  useEffect(() => {
    let saved: CartLine[] = [];
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    } catch {}
    // localStorage exists only in the browser, so the saved cart is read after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(Array.isArray(saved) ? saved : []);
    setReady(true);
    if (!saved.length || synced.current) return;
    synced.current = true;
    fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: saved.map((l) => l.productId) }) })
      .then((r) => r.json())
      .then(({ products }: { products: Array<Omit<AddInput, "productId"> & { id: string }> }) => {
        setLines((current) =>
          current
            .map((l) => {
              const p = products.find((x) => x.id === l.productId);
              return p ? { ...l, name: p.name, size: p.size, price: p.price, mrp: p.mrp, image: p.image, stock: p.stock, quantity: Math.min(l.quantity, Math.max(p.stock, 0)) } : null;
            })
            .filter((l): l is CartLine => !!l && l.quantity > 0),
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((item: AddInput, qty = 1) => {
    setLines((current) => {
      const existing = current.find((l) => l.productId === item.productId);
      const limit = Math.min(MAX_QTY_PER_ITEM, item.stock);
      if (existing) return current.map((l) => (l.productId === item.productId ? { ...l, ...item, quantity: Math.min(limit, l.quantity + qty) } : l));
      return [...current, { ...item, quantity: Math.min(limit, qty) }];
    });
    setBump((b) => b + 1);
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((current) =>
      current.flatMap((l) => (l.productId !== productId ? [l] : qty <= 0 ? [] : [{ ...l, quantity: Math.min(qty, MAX_QTY_PER_ITEM, l.stock) }])),
    );
  }, []);

  const remove = useCallback((productId: string) => setLines((c) => c.filter((l) => l.productId !== productId)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Cart>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((s, l) => s + l.price * l.quantity, 0),
      ready,
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      bump,
    }),
    [lines, ready, open, add, setQty, remove, clear, bump],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
