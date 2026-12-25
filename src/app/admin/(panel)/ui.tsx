import type { Order } from "@/lib/types";

export function StatusPill({ order }: { order: Order }) {
  const map: Record<string, string> = {
    pending_payment: "bg-black/5 text-muted",
    new: "bg-turmeric-100 text-turmeric-600",
    packed: "bg-blue-50 text-blue-700",
    shipped: "bg-leaf-50 text-leaf-700",
    delivered: "bg-leaf-500 text-white",
    cancelled: "bg-chilli-500/10 text-chilli-600",
  };
  const label: Record<string, string> = { pending_payment: "Awaiting payment", new: "New", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${map[order.status]}`}>{label[order.status]}</span>;
}

export function PaymentPill({ order }: { order: Order }) {
  const cls = order.paymentStatus === "paid" ? "text-leaf-700" : order.paymentStatus === "failed" ? "text-chilli-600" : "text-muted";
  return <span className={`text-xs font-bold ${cls}`}>{order.paymentStatus === "paid" ? "Paid" : order.paymentStatus === "failed" ? "Failed" : "Unpaid"} · {order.channel === "whatsapp" ? "WhatsApp" : "Razorpay"}</span>;
}
