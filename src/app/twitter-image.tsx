import { ImageResponse } from "next/og";
import { repo } from "@/lib/db";

export const alt = "NutriNest: genuine Nutrilite supplements online in India, sealed and sold at printed MRP";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

// Packs shown on link previews, in this order, if they are in the range.
const PREFERRED = ["nutrilite-all-plant-protein-powder-200-g", "nutrilite-daily-120-tablets", "nutrilite-cal-mag-d-plus-k2-90-tablets"];

const LOGO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#1e4d2b"/><path d="M11 25c3.5 5 14.5 5 18 0" stroke="#e9a23b" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M20 23c0-7 4-11 9-12 0 6-3 11-9 12Z" fill="#a9cba9"/><path d="M20 23c0-6-3-9.5-8-10.5 0 5 3 9.5 8 10.5Z" fill="#e9a23b"/></svg>').toString("base64")}`;

export default async function OpengraphImage() {
  const products = (await repo().listProducts()).filter((p) => p.active && p.images[0]);
  const picked = PREFERRED.map((s) => products.find((p) => p.slug === s)).filter((p) => !!p);
  const packs = (picked.length === 3 ? picked : products.slice(0, 3)).map((p) => p.images[0]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(120deg,#f3f7ef 0%,#fffcf5 45%,#fbe8c4 100%)", fontFamily: "serif", color: "#173d22" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "64px 0 56px 72px", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} width={48} height={48} alt="" />
            <span>Nutri</span>
            <span style={{ color: "#e9a23b", marginLeft: -14, fontStyle: "italic" }}>Nest</span>
          </div>
          <div style={{ marginTop: 56, fontSize: 60, lineHeight: 1.05, letterSpacing: -1.5, display: "flex", flexDirection: "column" }}>
            <span>Genuine Nutrilite</span>
            <span style={{ color: "#d98a1f", fontStyle: "italic" }}>supplements online</span>
          </div>
          <div style={{ marginTop: 26, fontSize: 27, lineHeight: 1.4, color: "#3c4a40", fontFamily: "sans-serif" }}>
            Sealed packs at printed MRP. Taxes included. Free delivery above ₹799. Order on WhatsApp.
          </div>
          <div style={{ marginTop: "auto", fontSize: 26, fontWeight: 700, fontFamily: "sans-serif", display: "flex", borderBottom: "3px solid #e9a23b", paddingBottom: 6, alignSelf: "flex-start" }}>nutrinest.store</div>
        </div>
        <div style={{ position: "relative", display: "flex", flex: 1 }}>
          <div style={{ position: "absolute", left: 40, top: 95, width: 460, height: 460, borderRadius: 230, background: "radial-gradient(circle at 50% 40%,#fff6e2,#f6d9a3)" }} />
          {packs.map((src, i) => (
            <div key={src} style={{ position: "absolute", left: [20, 190, 360][i], top: i === 1 ? 150 : 215, width: i === 1 ? 200 : 170, height: i === 1 ? 260 : 220, borderRadius: 28, background: "#ffffff", boxShadow: "0 24px 50px rgba(90,60,10,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" width={i === 1 ? 190 : 160} height={i === 1 ? 240 : 200} style={{ objectFit: "contain" }} />
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
