import "server-only";

// Which backends are connected. Secrets are read only here, on the server, from environment variables.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  production: process.env.NODE_ENV === "production",
  onVercel: !!process.env.VERCEL,
};

export const hasSupabase = () => !!(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceKey);
export const hasRazorpay = () => !!(env.razorpayKeyId && env.razorpayKeySecret);
/** The local file store and simulated payments exist only for development on this computer. */
export const localMode = () => !hasSupabase() && !env.onVercel && !env.production;
export const simulatedPayments = () => !hasRazorpay() && !env.production;
