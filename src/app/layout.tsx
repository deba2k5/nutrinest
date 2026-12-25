import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { CartProvider } from "@/components/cart";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WhatsAppChat } from "@/components/whatsapp-chat";
import { SmoothScroll } from "@/components/smooth-scroll";
import { STORE } from "@/config/store";
import { SEO_DESCRIPTION, SEO_KEYWORDS, SEO_TITLE } from "@/lib/seo";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"], display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(STORE.url),
  title: { default: SEO_TITLE, template: `%s · ${STORE.name}` },
  description: SEO_DESCRIPTION,
  keywords: SEO_KEYWORDS,
  applicationName: STORE.name,
  category: "shopping",
  authors: [{ name: STORE.name, url: STORE.url }],
  creator: STORE.name,
  publisher: STORE.name,
  referrer: "origin-when-cross-origin",
  formatDetection: { telephone: true, email: false, address: false },
  appleWebApp: { capable: true, title: STORE.name, statusBarStyle: "default" },
  other: {
    "geo.region": "IN-WB",
    "geo.placename": "Kolkata",
    "geo.position": "22.5726;88.3639",
    ICBM: "22.5726, 88.3639",
    "content-language": "en-IN",
    rating: "general",
  },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: STORE.name, locale: "en_IN", title: SEO_TITLE, description: SEO_DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: SEO_TITLE, description: SEO_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || "USPqx9ZZnke2BzB-IAniXY9rzi1iPX25GDGtUKtqUM4", other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: [{ url: "/apple-icon", sizes: "180x180" }] },
};

export const viewport: Viewport = {
  themeColor: "#1e4d2b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body className="grain min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-leaf-700 focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <CartProvider>
          <SmoothScroll />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppChat />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
