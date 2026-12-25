import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { CartProvider } from "@/components/cart";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WhatsAppChat } from "@/components/whatsapp-chat";
import { SmoothScroll } from "@/components/smooth-scroll";
import { STORE } from "@/config/store";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"], display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(STORE.url),
  title: { default: `${STORE.name} · ${STORE.tagline}`, template: `%s · ${STORE.name}` },
  description: "Shop multivitamins, plant protein, fibre and Ayurvedic herbal supplements from NutriNest. Prices include all taxes. Free delivery above ₹799. Pay by UPI, card or net banking, or order on WhatsApp.",
  applicationName: STORE.name,
  openGraph: { type: "website", siteName: STORE.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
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
