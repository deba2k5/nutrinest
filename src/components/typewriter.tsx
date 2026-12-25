"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type Props = {
  /** Phrases typed one after another. */
  words: string[];
  /** Keep cycling through the phrases. When false, stops after the last one. */
  loop?: boolean;
  typeMs?: number;
  eraseMs?: number;
  holdMs?: number;
  startDelay?: number;
  className?: string;
  caretClassName?: string;
  onDone?: () => void;
};

/** Types each phrase letter by letter, holds, erases, then types the next. Screen readers hear the full list once. */
export function Typewriter({ words, loop = true, typeMs = 70, eraseMs = 35, holdMs = 1800, startDelay = 0, className, caretClassName, onDone }: Props) {
  const reduce = useReducedMotion();
  const [state, setState] = useState({ word: 0, chars: 0, erasing: false, started: startDelay === 0 });

  useEffect(() => {
    if (reduce) return;
    if (!state.started) {
      const t = setTimeout(() => setState((s) => ({ ...s, started: true })), startDelay);
      return () => clearTimeout(t);
    }
    const word = words[state.word];
    const last = state.word === words.length - 1;
    let delay = state.erasing ? eraseMs : typeMs + (Math.random() * 40 - 20);
    let next = state;

    if (!state.erasing && state.chars < word.length) next = { ...state, chars: state.chars + 1 };
    else if (!state.erasing) {
      if (last && !loop) { onDone?.(); return; }
      delay = holdMs;
      next = { ...state, erasing: true };
    } else if (state.chars > 0) next = { ...state, chars: state.chars - 1 };
    else {
      delay = 300;
      next = { ...state, erasing: false, word: (state.word + 1) % words.length };
    }
    const t = setTimeout(() => setState(next), delay);
    return () => clearTimeout(t);
  }, [state, words, loop, typeMs, eraseMs, holdMs, startDelay, reduce, onDone]);

  const shown = reduce ? words[0] : words[state.word].slice(0, state.chars);
  return (
    <span className={className}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden>
        {shown}
        {!reduce && <span className={`caret ${caretClassName ?? ""}`} />}
      </span>
    </span>
  );
}
