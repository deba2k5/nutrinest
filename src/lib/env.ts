import "server-only";

// Which backends are connected. Secrets are read only here, on the server, from environment variables.
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  auth0Domain: process.env.AUTH0_DOMAIN ?? "",
  auth0ClientId: process.env.AUTH0_CLIENT_ID ?? "",
  auth0ClientSecret: process.env.AUTH0_CLIENT_SECRET ?? "",
  auth0Secret: process.env.AUTH0_SECRET ?? "",
  /** Comma-separated emails of the Auth0 users who may open /admin. */
  adminEmails: (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean),
  production: process.env.NODE_ENV === "production",
  onVercel: !!process.env.VERCEL,
};

/** Supabase stores products, orders and photos. The server reaches it with the service-role key only. */
export const hasSupabase = () => !!(env.supabaseUrl && env.supabaseServiceKey);
/** Auth0 signs in customers and admins. */
export const hasAuth0 = () => !!(env.auth0Domain && env.auth0ClientId && env.auth0ClientSecret && env.auth0Secret);
export const hasRazorpay = () => !!(env.razorpayKeyId && env.razorpayKeySecret);
/** The local file store, simulated payments and password sign-in exist only for development on this computer. */
export const localMode = () => !hasSupabase() && !env.onVercel && !env.production;
export const localAuth = () => !hasAuth0() && !env.onVercel && !env.production;
export const simulatedPayments = () => !hasRazorpay() && !env.production;
