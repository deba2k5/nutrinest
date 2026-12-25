"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "./cart";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from "./icons";
import { Wordmark } from "./logo";

const NAV = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop?category=daily-nutrition", label: "Daily nutrition" },
  { href: "/shop?category=protein-gut", label: "Protein & fibre" },
  { href: "/shop?category=ayurveda", label: "Ayurvedic" },
  { href: "/about", label: "Our story" },
];

const ease = [0.22, 1, 0.36, 1] as const;

function useActiveHref() {
  const path = usePathname();
  const params = useSearchParams();
  const cat = params.get("category");
  if (path === "/shop") return cat ? `/shop?category=${cat}` : "/shop";
  return path;
}

function DesktopNav() {
  const active = useActiveHref();
  const [hover, setHover] = useState<string | null>(null);
  const lit = hover ?? active;
  return (
    <nav aria-label="Main" className="hidden items-center lg:flex" onPointerLeave={() => setHover(null)}>
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onPointerEnter={() => setHover(n.href)}
          aria-current={active === n.href ? "page" : undefined}
          className="relative rounded-full px-4 py-2 text-[0.92rem] font-semibold text-ink/80 transition-colors hover:text-leaf-800 aria-[current=page]:text-leaf-800"
        >
          {lit === n.href && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-leaf-700/[0.08]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className="relative">{n.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function Header() {
  const { count, setOpen, bump, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 520 && y > prev + 2 && !menu);
    if (y < prev - 2) setHidden(false);
  });

  // Close the menu when the page changes.
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setMenu(false);
  }
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  if (path.startsWith("/admin")) return null;

  return (
    <>
      <div className="relative z-30 bg-leaf-800 px-4 py-2 text-center text-[0.78rem] font-semibold tracking-wide text-leaf-50">
        <span className="sm:hidden">Free delivery above ₹799 · Taxes included</span>
        <span className="hidden sm:inline">Free delivery on orders above ₹799 · Prices include all taxes</span>
      </div>

      <motion.header
        initial={false}
        animate={{ y: hidden ? -120 : 0, top: scrolled ? 12 : 46 }}
        transition={{ duration: 0.5, ease }}
        className="pointer-events-none fixed inset-x-0 z-40 px-3 sm:px-5"
      >
        <div
          className={`glass pointer-events-auto relative mx-auto flex items-center justify-between gap-2 overflow-hidden rounded-full pl-2 pr-1.5 transition-[max-width,height] duration-500 ease-[cubic-bezier(.22,1,.36,1)] sm:pl-4 ${
            scrolled ? "h-14 max-w-5xl" : "h-16 max-w-7xl"
          }`}
        >
          <div className="flex items-center gap-1">
            <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-700/[0.08] lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}>
              <MenuIcon />
            </button>
            <Link href="/" aria-label="NutriNest home" className="shrink-0 rounded-full px-1">
              <Wordmark />
            </Link>
          </div>

          <Suspense fallback={null}>
            <DesktopNav />
          </Suspense>

          <div className="flex items-center">
            <Link href="/shop" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-leaf-700/[0.08] sm:grid" aria-label="Search products">
              <SearchIcon />
            </Link>
            <Link href="/account" className="grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-700/[0.08]" aria-label="Your account">
              <UserIcon />
            </Link>
            <button
              onClick={() => setOpen(true)}
              className="relative ml-1 flex h-11 items-center gap-2 rounded-full bg-leaf-800 pl-3.5 pr-4 text-sm font-bold text-white transition-colors hover:bg-leaf-700"
              aria-label={`Open cart, ${count} items`}
            >
              <motion.span key={bump} animate={bump ? { rotate: [0, -14, 10, -6, 0], scale: [1, 1.18, 1] } : undefined} transition={{ duration: 0.6 }}>
                <BagIcon width={18} height={18} />
              </motion.span>
              <span aria-hidden className="tabular-nums">{ready ? count : 0}</span>
            </button>
          </div>

          {/* reading progress along the bottom edge of the pill */}
          <motion.span aria-hidden style={{ scaleX: progress }} className="absolute inset-x-6 bottom-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-turmeric-400 to-leaf-500" />
        </div>
      </motion.header>

      {/* Pages start below the floating bar; a hero marked data-hero-under-nav runs underneath it instead.
          Decided in CSS so the server HTML and the browser always agree. */}
      <div aria-hidden className="h-[5.5rem] md:h-[6.25rem] [body:has([data-hero-under-nav])_&]:hidden" />

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-ink/40 backdrop-blur-sm" aria-label="Close menu" onClick={() => setMenu(false)} />
            <motion.nav
              aria-label="Mobile"
              initial={{ y: -24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -16, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.45, ease }}
              className="absolute inset-x-3 top-3 origin-top rounded-[2rem] bg-cream p-5 shadow-lift ring-1 ring-ink/5"
            >
              <div className="mb-4 flex items-center justify-between">
                <Wordmark />
                <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-50" onClick={() => setMenu(false)} aria-label="Close menu">
                  <CloseIcon />
                </button>
              </div>
              <ul>
                {NAV.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.05, duration: 0.5, ease }}>
                    <Link href={n.href} className="flex items-center justify-between rounded-2xl px-3 py-3 font-display text-[1.65rem] text-leaf-800 hover:bg-leaf-50">
                      {n.label}
                      <span aria-hidden className="text-base text-turmeric-500">→</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-leaf-100 pt-4 text-center text-[0.85rem] font-semibold text-muted">
                <Link href="/track" className="rounded-2xl bg-white px-2 py-3 shadow-soft">Track order</Link>
                <Link href="/account" className="rounded-2xl bg-white px-2 py-3 shadow-soft">Account</Link>
                <Link href="/contact" className="rounded-2xl bg-white px-2 py-3 shadow-soft">Contact</Link>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
