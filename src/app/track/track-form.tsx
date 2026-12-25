"use client";

import { useActionState } from "react";
import { trackOrder } from "./actions";

export function TrackForm() {
  const [error, action, pending] = useActionState(trackOrder, null);
  return (
    <form action={action} className="mt-8 space-y-5 rounded-[2rem] bg-white p-7 shadow-soft">
      <div>
        <label htmlFor="number" className="label">Order number</label>
        <input id="number" name="number" required placeholder="NN250101ABCDE" autoCapitalize="characters" className="field uppercase" />
      </div>
      <div>
        <label htmlFor="phone" className="label">Mobile number</label>
        <input id="phone" name="phone" required inputMode="numeric" autoComplete="tel-national" maxLength={13} placeholder="10-digit number" className="field" />
      </div>
      {error && <p role="alert" className="rounded-2xl bg-chilli-500/10 p-3 text-sm font-semibold text-chilli-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Looking…" : "Track order"}</button>
    </form>
  );
}
