import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const MARK = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#1e4d2b"/><path d="M11 25c3.5 5 14.5 5 18 0" stroke="#e9a23b" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M20 23c0-7 4-11 9-12 0 6-3 11-9 12Z" fill="#a9cba9"/><path d="M20 23c0-6-3-9.5-8-10.5 0 5 3 9.5 8 10.5Z" fill="#e9a23b"/></svg>').toString("base64")}`;

// Home-screen and search-result icon as a PNG, for places that do not read SVG.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffcf5" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={MARK} width={160} height={160} alt="" />
      </div>
    ),
    size,
  );
}
