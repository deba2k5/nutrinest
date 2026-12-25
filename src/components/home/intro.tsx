"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Typewriter } from "../typewriter";

const KEY = "nn-intro-seen";
const DONE_EVENT = "nn:intro-done";
const ease = [0.76, 0, 0.24, 1] as const;

const LINES = ["Every day starts with a small choice.", "What goes into it should be clear."];

/** True once the intro has finished (or was skipped, or already seen this session). */
export function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const finish = () => setDone(true);
    const c = document.documentElement.classList;
    if (c.contains("intro-seen") || c.contains("intro-skip")) finish();
    window.addEventListener(DONE_EVENT, finish);
    return () => window.removeEventListener(DONE_EVENT, finish);
  }, []);
  return done;
}

/**
 * A short cinematic opening on the home page: two lines typed on a dark curtain, the name, then the curtain lifts.
 * Plays once per browser session, can be skipped, and is skipped for visitors who prefer reduced motion.
 */
export function Intro() {
  const [phase, setPhase] = useState<"lines" | "brand" | "done">("lines");
  const [line, setLine] = useState(0);

  const finish = useCallback(() => {
    setPhase("done");
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    document.documentElement.classList.add("intro-seen");
    document.body.style.overflow = "";
    window.dispatchEvent(new Event(DONE_EVENT));
  }, []);

  useEffect(() => {
    const seen = ["intro-skip", "intro-seen"].some((c) => document.documentElement.classList.contains(c));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- session storage is only readable after hydration
    if (seen || reduce) { finish(); return; }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  useEffect(() => {
    if (phase !== "brand") return;
    const t = setTimeout(finish, 1500);
    return () => clearTimeout(t);
  }, [phase, finish]);

  // Each line advances once, even if the typewriter reports "done" twice (React dev mode runs effects twice).
  const handled = useRef(-1);
  const nextLine = useCallback(() => {
    if (handled.current === line) return;
    handled.current = line;
    setTimeout(() => {
      if (line < LINES.length - 1) setLine((l) => l + 1);
      else setPhase("brand");
    }, 650);
  }, [line]);

  return (
    <>
      {/* Runs before paint: hides the curtain at once for visitors who have already seen it this session. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-skip")}catch(e){}`,
        }}
      />
      <AnimatePresence>
        {phase !== "done" && (
          <motion.div
            key="intro"
            className="intro-overlay fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-leaf-900 text-leaf-50"
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            initial={{ clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: 1.1, ease }}
            role="dialog"
            aria-label="Welcome to NutriNest"
          >
            <div aria-hidden className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-turmeric-500/20 blur-[120px]" />
            <div aria-hidden className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-leaf-500/30 blur-[120px]" />

            <div className="relative w-full max-w-3xl px-6 text-center">
              <AnimatePresence mode="wait">
                {phase === "lines" ? (
                  <motion.p
                    key={line}
                    className="font-display text-[2rem] leading-tight text-leaf-50 sm:text-5xl"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                    transition={{ duration: 0.5 }}
                  >
                    <Typewriter words={[LINES[line]]} loop={false} typeMs={42} startDelay={line === 0 ? 350 : 0} onDone={nextLine} caretClassName="bg-turmeric-300" />
                  </motion.p>
                ) : (
                  <motion.div key="brand" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <motion.p
                      className="font-display text-6xl text-white sm:text-8xl"
                      initial={{ letterSpacing: "0.3em", opacity: 0, filter: "blur(10px)" }}
                      animate={{ letterSpacing: "-0.02em", opacity: 1, filter: "blur(0px)" }}
                      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Nutri<span className="italic text-turmeric-300">Nest</span>
                    </motion.p>
                    <motion.p className="eyebrow mt-5 !text-leaf-200" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }}>
                      Everyday nutrition, thoughtfully kept
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* progress */}
            <div aria-hidden className="absolute bottom-10 left-1/2 flex -translate-x-1/2 gap-2">
              {[0, 1, 2].map((k) => {
                const on = phase === "brand" ? true : k <= line;
                return <span key={k} className={`h-1 rounded-full transition-all duration-500 ${on ? "w-8 bg-turmeric-300" : "w-3 bg-white/25"}`} />;
              })}
            </div>
            <button onClick={finish} className="absolute right-5 top-5 rounded-full px-4 py-2 text-sm font-bold text-leaf-100/80 ring-1 ring-white/20 transition hover:bg-white/10 hover:text-white">
              Skip intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
