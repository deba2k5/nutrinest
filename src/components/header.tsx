"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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

export function Header() {
  const { count, setOpen, bump, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    setHidden(y > 240 && y > prev && !menu);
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
      <div className="bg-leaf-800 px-4 py-2 text-center text-[0.8rem] font-semibold tracking-wide text-leaf-50">
        Free delivery on orders above ₹799 · Prices include all taxes
      </div>
      <motion.header
        animate={{ y: hidden ? "-100%" : 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled ? "bg-cream/80 shadow-[0_1px_0_rgb(23_37_27/0.06)] backdrop-blur-xl" : "bg-cream"
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-3 md:h-20">
          <button className="-ml-2 grid h-11 w-11 place-items-center rounded-full md:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
            <MenuIcon />
          </button>
          <Link href="/" aria-label="NutriNest home" className="shrink-0">
            <Wordmark />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="group relative rounded-full px-4 py-2 text-[0.95rem] font-semibold text-ink/80 transition-colors hover:text-leaf-700">
                {n.label}
                <span className="absolute inset-x-4 bottom-1 h-[2px] origin-left scale-x-0 rounded bg-turmeric-400 transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>
          <div className="-mr-2 flex items-center">
            <Link href="/shop" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-leaf-50 sm:grid" aria-label="Search products">
              <SearchIcon />
            </Link>
            <Link href="/account" className="grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-50" aria-label="Your account">
              <UserIcon />
            </Link>
            <button onClick={() => setOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-50" aria-label={`Open cart, ${count} items`}>
              <motion.span key={bump} animate={bump ? { rotate: [0, -14, 10, -6, 0], scale: [1, 1.15, 1] } : undefined} transition={{ duration: 0.6 }}>
                <BagIcon />
              </motion.span>
              <AnimatePresence>
                {ready && count > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-chilli-500 px-1 text-[0.7rem] font-bold text-white"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-ink/40 backdrop-blur-sm" aria-label="Close menu" onClick={() => setMenu(false)} />
            <motion.nav
              aria-label="Mobile"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 260 }}
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-cream p-6 shadow-lift"
            >
              <div className="mb-8 flex items-center justify-between">
                <Wordmark />
                <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-leaf-50" onClick={() => setMenu(false)} aria-label="Close menu">
                  <CloseIcon />
                </button>
              </div>
              <ul className="space-y-1">
                {NAV.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                    <Link href={n.href} className="block rounded-2xl px-3 py-3 font-display text-2xl text-leaf-800 hover:bg-leaf-50">
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto space-y-2 border-t border-leaf-100 pt-6 text-[0.95rem]">
                <Link href="/track" className="block py-1.5 font-semibold text-muted">Track an order</Link>
                <Link href="/account" className="block py-1.5 font-semibold text-muted">Your account</Link>
                <Link href="/contact" className="block py-1.5 font-semibold text-muted">Contact us</Link>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
