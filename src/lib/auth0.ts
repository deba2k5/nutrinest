import { Auth0Client } from "@auth0/nextjs-auth0/server";

// Auth0 handles sign-in for customers and admins. Settings come from AUTH0_DOMAIN, AUTH0_CLIENT_ID,
// AUTH0_CLIENT_SECRET, AUTH0_SECRET and APP_BASE_URL. The SDK mounts /auth/login, /auth/logout and
// /auth/callback through the proxy.
export const auth0Configured = !!(process.env.AUTH0_DOMAIN && process.env.AUTH0_CLIENT_ID && process.env.AUTH0_CLIENT_SECRET && process.env.AUTH0_SECRET);

export const auth0 = auth0Configured
  ? new Auth0Client({
      authorizationParameters: { scope: "openid profile email" },
      session: { rolling: true, inactivityDuration: 7 * 24 * 60 * 60, absoluteDuration: 30 * 24 * 60 * 60 },
    })
  : null;
