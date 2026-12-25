"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { STORE } from "@/config/store";

/** The WhatsApp glyph (Simple Icons, CC0). */
function WhatsAppLogo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

const QUICK = [
  { label: "Help me choose a pack", text: "Hi NutriNest, could you help me choose the right pack?" },
  { label: "Track my order", text: "Hi NutriNest, I'd like to track my order. My order number is " },
  { label: "Delivery & returns", text: "Hi NutriNest, I have a question about delivery and returns." },
  { label: "Something else", text: "Hi NutriNest, " },
];

/**
 * A floating WhatsApp button that opens a small chat-style panel. Picking a quick reply or typing a message
 * opens WhatsApp with that message ready to send to the store.
 */
export function WhatsAppChat() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [text, setText] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hidden = pathname.startsWith("/admin");

  // A one-time hint bubble a little after the first visit.
  useEffect(() => {
    if (hidden) return;
    let seen = false;
    try { seen = sessionStorage.getItem("nn-wa-nudge") === "1"; } catch { /* private mode */ }
    if (seen) return;
    const t = window.setTimeout(() => setNudge(true), 9000);
    const off = window.setTimeout(() => setNudge(false), 17000);
    return () => { window.clearTimeout(t); window.clearTimeout(off); };
  }, [hidden]);

  useEffect(() => {
    if (!open) return;
    try { sessionStorage.setItem("nn-wa-nudge", "1"); } catch { /* private mode */ }
    panel.current?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); button.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (hidden) return null;

  const send = (message: string) => {
    const page = pathname.startsWith("/product/") ? `\n\n(Page: ${document.title.replace(/ · NutriNest$/, "")})` : "";
    window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message + page)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id="wa-chat"
            role="dialog"
            aria-label="Chat with NutriNest on WhatsApp"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "bottom right" }}
            className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-[1.6rem] bg-white shadow-lift ring-1 ring-ink/10"
          >
            <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3.5 text-white">
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15">
                <WhatsAppLogo width={22} height={22} />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#25d366] ring-2 ring-[#075e54]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-tight">NutriNest</p>
                <p className="text-xs text-white/75">Usually replies within a few hours</p>
              </div>
              <button onClick={() => { setOpen(false); button.current?.focus(); }} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>

            <div className="space-y-2.5 bg-[#efeae2] px-4 py-4">
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm"
              >
                Hi there 👋 Questions about a pack, an order or delivery? Pick one below or type your own, and we&apos;ll continue on WhatsApp.
              </motion.p>
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK.map((q, i) => (
                  <motion.button
                    key={q.label}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06 }}
                    onClick={() => send(q.text)}
                    className="rounded-full border border-[#25d366]/50 bg-white px-3 py-1.5 text-[0.8rem] font-semibold text-[#075e54] transition-colors hover:bg-[#dcf8c6]"
                  >
                    {q.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <form
              className="flex items-center gap-2 border-t border-ink/5 bg-white p-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                send(text.trim());
                setText("");
              }}
            >
              <label htmlFor="wa-message" className="sr-only">Your message</label>
              <input
                id="wa-message"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message"
                maxLength={500}
                className="h-11 min-w-0 flex-1 rounded-full bg-cream px-4 text-sm outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-[#25d366]"
              />
              <button type="submit" aria-label="Send on WhatsApp" disabled={!text.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25d366] text-white transition-opacity disabled:opacity-40">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M3.4 20.4 21 12 3.4 3.6l-.01 6.53L15 12 3.39 13.87z" /></svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative flex items-center gap-3">
        <AnimatePresence>
          {nudge && !open && (
            <motion.button
              onClick={() => setOpen(true)}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-lift ring-1 ring-ink/5 sm:block"
            >
              Questions? Chat with us
            </motion.button>
          )}
        </AnimatePresence>
        <motion.button
          ref={button}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="wa-chat"
          aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
          whileHover={reduce ? undefined : { scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,.7)]"
        >
          {!open && !reduce && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-30 [animation-duration:2.4s]" />}
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.svg key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </motion.svg>
            ) : (
              <motion.span key="wa" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="relative">
                <WhatsAppLogo width={30} height={30} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
