import Link from "next/link";
import { repo } from "@/lib/db";
import { rupees } from "@/lib/pricing";
import { ORDER_STATUSES } from "@/lib/types";
import { markWhatsAppPaid, setOrderStatus } from "../actions";
import { PaymentPill, StatusPill } from "../ui";

const FILTERS = [
  { v: "", l: "All" },
  { v: "new", l: "New" },
  { v: "packed", l: "Packed" },
  { v: "shipped", l: "Shipped" },
  { v: "delivered", l: "Delivered" },
  { v: "pending_payment", l: "Awaiting payment" },
];

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "", q = "" } = await searchParams;
  const term = q.trim().toLowerCase();
  const all = await repo().listOrders();
  const orders = all.filter((o) => (!status || o.status === status) && (!term || `${o.orderNumber} ${o.customerName} ${o.phone}`.toLowerCase().includes(term)));
  const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl text-leaf-800">Orders</h1>
        <form className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <label className="sr-only" htmlFor="q">Search orders</label>
          <input id="q" name="q" defaultValue={q} placeholder="Order no., name or mobile" className="field !min-h-11 w-64 !rounded-full" />
          <button className="btn btn-primary !min-h-11">Search</button>
        </form>
      </div>
      <nav className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Filter by status">
        {FILTERS.map((f) => {
          const n = f.v ? all.filter((o) => o.status === f.v).length : all.length;
          const on = status === f.v;
          return (
            <Link key={f.v} href={f.v ? `/admin/orders?status=${f.v}` : "/admin/orders"} aria-current={on ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${on ? "bg-leaf-700 text-white" : "bg-white text-ink shadow-soft hover:bg-leaf-50"}`}>
              {f.l} <span className="opacity-60">{n}</span>
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white p-10 text-center text-muted shadow-soft">No orders here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => {
            const confirmed = o.status !== "pending_payment" && o.status !== "cancelled";
            return (
              <li key={o.id} className="rounded-3xl bg-white p-5 shadow-soft md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/order/${o.orderNumber}`} className="text-lg font-extrabold hover:text-leaf-700">{o.orderNumber}</Link>
                      <StatusPill order={o} />
                      {o.stockShort && <span className="rounded-full bg-chilli-500 px-2.5 py-1 text-xs font-bold text-white">Stock short</span>}
                    </div>
                    <p className="mt-1 text-sm text-muted">{fmt.format(new Date(o.createdAt))}</p>
                    <PaymentPill order={o} />
                  </div>
                  <p className="text-2xl font-extrabold">{rupees(o.total)}</p>
                </div>
                <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
                  <ul className="space-y-1">
                    {o.items.map((i) => (
                      <li key={i.productId} className="flex justify-between gap-3">
                        <span>{i.quantity} × {i.name} <span className="text-muted">({i.size})</span></span>
                        <span className="font-semibold">{rupees(i.price * i.quantity)}</span>
                      </li>
                    ))}
                    <li className="flex justify-between gap-3 text-muted"><span>Delivery</span><span>{o.deliveryFee ? rupees(o.deliveryFee) : "Free"}</span></li>
                  </ul>
                  <address className="not-italic text-muted">
                    <span className="font-semibold text-ink">{o.customerName}</span> · <a className="font-semibold text-leaf-700" href={`tel:+91${o.phone}`}>+91 {o.phone}</a>
                    {o.email && <> · {o.email}</>}
                    <br />
                    {o.address}, {o.city}, {o.state} – {o.pin}
                  </address>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-black/5 pt-4">
                  {confirmed ? (
                    <form action={setOrderStatus} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={o.id} />
                      <label htmlFor={`st-${o.id}`} className="text-sm font-semibold">Status</label>
                      <select key={o.status} id={`st-${o.id}`} name="status" defaultValue={o.status} className="field !min-h-10 !w-40 !rounded-xl !py-1.5">
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
                      </select>
                      <button className="btn btn-primary !min-h-10 !px-4 text-sm">Update</button>
                    </form>
                  ) : (
                    <p className="text-sm text-muted">Waiting for Razorpay to confirm payment.</p>
                  )}
                  {o.channel === "whatsapp" && o.paymentStatus !== "paid" && (
                    <form action={markWhatsAppPaid}>
                      <input type="hidden" name="orderNumber" value={o.orderNumber} />
                      <button className="btn btn-gold !min-h-10 !px-4 text-sm">Mark payment received</button>
                    </form>
                  )}
                  <a href={`https://wa.me/91${o.phone}`} target="_blank" rel="noopener noreferrer" className="ml-auto text-sm font-bold text-[#1f8f4e]">Message on WhatsApp ↗</a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
