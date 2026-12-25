import Link from "next/link";
import { repo } from "@/lib/db";
import { rupees } from "@/lib/pricing";
import { quickStock } from "./actions";
import { PaymentPill, StatusPill } from "./ui";

export default async function Dashboard() {
  const [orders, products] = await Promise.all([repo().listOrders(), repo().listProducts({ includeInactive: true })]);
  const confirmed = orders.filter((o) => o.status !== "pending_payment" && o.status !== "cancelled");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const todays = confirmed.filter((o) => new Date(o.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) === today);
  const revenue = orders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0);
  const toPack = confirmed.filter((o) => o.status === "new");
  const low = products.filter((p) => p.active && p.stock <= p.lowStockThreshold).sort((a, b) => a.stock - b.stock);
  const short = orders.filter((o) => o.stockShort && o.status !== "delivered");

  const stats = [
    { k: "Orders today", v: String(todays.length) },
    { k: "To pack", v: String(toPack.length) },
    { k: "Paid revenue", v: rupees(revenue) },
    { k: "Low stock", v: String(low.length) },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-4xl text-leaf-800">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.k} className="rounded-3xl bg-white p-5 shadow-soft">
            <p className="text-sm font-semibold text-muted">{s.k}</p>
            <p className="mt-1 text-3xl font-extrabold">{s.v}</p>
          </div>
        ))}
      </div>

      {short.length > 0 && (
        <div role="alert" className="rounded-3xl bg-chilli-500/10 p-5 text-chilli-600">
          <p className="font-bold">{short.length} paid {short.length === 1 ? "order has" : "orders have"} items that sold out before payment.</p>
          <p className="text-sm">Contact the customer to offer a replacement or a refund: {short.map((o) => o.orderNumber).join(", ")}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm font-bold text-leaf-700">All orders →</Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-6 text-muted">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-black/5">
              {orders.slice(0, 8).map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <Link href={`/admin/orders?q=${o.orderNumber}`} className="font-bold hover:text-leaf-700">{o.orderNumber}</Link>
                    <p className="text-sm text-muted">{o.customerName} · {o.city}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <PaymentPill order={o} />
                    <StatusPill order={o} />
                    <span className="font-bold">{rupees(o.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="font-sans text-lg font-bold">Low-stock alerts</h2>
          {low.length === 0 ? (
            <p className="mt-6 text-muted">Everything is well stocked.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {low.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#f6f4ec] p-3">
                  <div className="min-w-0">
                    <Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-semibold hover:text-leaf-700">{p.name}</Link>
                    <p className={`text-sm font-bold ${p.stock === 0 ? "text-chilli-600" : "text-turmeric-600"}`}>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</p>
                  </div>
                  <form action={quickStock} className="flex shrink-0 items-center gap-2">
                    <input type="hidden" name="id" value={p.id} />
                    <label className="sr-only" htmlFor={`s-${p.id}`}>New stock for {p.name}</label>
                    <input key={p.stock} id={`s-${p.id}`} name="stock" type="number" min={0} defaultValue={p.stock} className="field !min-h-10 w-20 !rounded-xl !py-1.5" />
                    <button className="btn btn-primary !min-h-10 !px-4 text-sm">Save</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
