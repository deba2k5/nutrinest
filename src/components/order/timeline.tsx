"use client";

import { motion } from "motion/react";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

const LABEL: Record<string, string> = { new: "Order placed", packed: "Packed", shipped: "Shipped", delivered: "Delivered" };

export function Timeline({ status }: { status: OrderStatus }) {
  const at = ORDER_STATUSES.indexOf(status as (typeof ORDER_STATUSES)[number]);
  return (
    <ol className="relative grid grid-cols-4 gap-2" aria-label="Order progress">
      <div className="absolute left-[12.5%] right-[12.5%] top-4 h-1 rounded bg-leaf-100" aria-hidden />
      <motion.div
        aria-hidden
        className="absolute left-[12.5%] top-4 h-1 origin-left rounded bg-leaf-500"
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, at) * 25}%` }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
      {ORDER_STATUSES.map((s, i) => {
        const done = at >= i;
        return (
          <li key={s} className="relative flex flex-col items-center text-center" aria-current={at === i ? "step" : undefined}>
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.15, type: "spring", damping: 14 }}
              className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${done ? "bg-leaf-500 text-white" : "bg-white text-muted ring-2 ring-leaf-100"}`}
            >
              {done ? "✓" : i + 1}
            </motion.span>
            <span className={`mt-2 text-xs font-bold sm:text-sm ${done ? "text-leaf-700" : "text-muted"}`}>{LABEL[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}
