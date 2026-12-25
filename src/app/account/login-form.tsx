"use client";

import { AnimatePresence, motion } from "motion/react";
import { useActionState } from "react";
import { type LoginState, sendCode, verifyCode } from "./actions";

export function LoginForm({ local }: { local: boolean }) {
  const [emailState, sendAction, sending] = useActionState(sendCode, { step: "email", email: "" } as LoginState);
  const [codeState, verifyAction, verifying] = useActionState(verifyCode, { step: "code", email: "" } as LoginState);
  const onCode = emailState.step === "code";

  return (
    <div className="mt-8 overflow-hidden rounded-[2rem] bg-white p-7 shadow-soft">
      <AnimatePresence mode="wait" initial={false}>
        {!onCode ? (
          <motion.form key="email" action={sendAction} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <input id="email" name="email" type="email" required autoComplete="email" defaultValue={emailState.email} className="field" placeholder="you@example.com" />
            </div>
            {emailState.error && <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">{emailState.error}</p>}
            <button className="btn btn-primary w-full" disabled={sending}>{sending ? "Sending…" : local ? "Sign in (development)" : "Email me a code"}</button>
            <p className="text-center text-xs text-muted">
              {local ? "Development mode: no email is sent and you are signed in straight away." : "No password needed. We'll email you a one-time code."}
            </p>
          </motion.form>
        ) : (
          <motion.form key="code" action={verifyAction} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
            <p className="text-sm text-muted">{emailState.info}</p>
            <input type="hidden" name="email" value={emailState.email} />
            <div>
              <label htmlFor="code" className="label">6-digit code</label>
              <input id="code" name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={8} className="field text-center text-2xl tracking-[0.5em]" />
            </div>
            {codeState.error && <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">{codeState.error}</p>}
            <button className="btn btn-primary w-full" disabled={verifying}>{verifying ? "Checking…" : "Sign in"}</button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
