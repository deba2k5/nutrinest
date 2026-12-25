import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

/** Service role: bypasses row-level security. Only trusted server code uses it, after checking who is asking. */
export function supabaseService() {
  return createClient(env.supabaseUrl, env.supabaseServiceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
