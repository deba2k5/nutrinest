# NutriNest

A mobile-first online store for kitchen, body care and home products. Built with Next.js 16, Tailwind CSS 4 and Motion. Auth0 handles sign-in, Supabase stores the data and photos, and Razorpay takes payments. Ready to deploy on Vercel.

## What's included

- **Storefront:** home, shop (search, category, price, sort), product pages, cart, checkout, order confirmation, order tracking, customer accounts with order history, and the About, Contact, Shipping, Returns, Privacy and Terms pages.
- **Payments:**
  - Razorpay for UPI, cards and net banking. Prices are recalculated on the server, and every payment is checked by its signature and by the webhook.
  - "Order on WhatsApp", with the items, total and address already filled in.
- **Delivery:** ₹49, free above ₹799.
- **Admin** at `/admin`:
  - Products: add, edit and delete, with photos, MRP, price and stock.
  - Orders: move each one through new → packed → shipped → delivered.
  - Mark WhatsApp payments as received.
  - Low-stock alerts.
  - Stock goes down automatically when an order is paid.
- **Sign-in (Auth0):** customers sign in or create an account on Auth0's hosted page and see their order history. Admins are Auth0 users whose verified email is listed in `ADMIN_EMAILS`.
- **Security:**
  - Row-level security on every table. The public role can only read active products; orders and all writes go through the server with the service-role key, after it checks the Auth0 session.
  - Secrets are read only from environment variables.
  - Rate limits on checkout, sign-in and tracking.
- **SEO:** titles, descriptions, Product structured data, a sitemap and robots.txt.
- **No products yet:** the store shows a “coming soon” message until you add products in the admin panel.

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # add ADMIN_PASSWORD if you want to use /admin locally
npm run dev
```

Anything not configured falls back to a development stand-in, so the whole store works on your computer:
- No Supabase keys: data is saved in `.data/store.json`.
- No Auth0 settings: customers sign in with just an email, and `/admin` uses `ADMIN_PASSWORD`.
- No Razorpay keys: payments are simulated, so no money moves.

None of these stand-ins run on Vercel or in a production build.

## Go live

1. **Auth0**
   - In the Auth0 dashboard, create an application of type **Regular Web Application**.
   - Allowed Callback URLs: `http://localhost:3000/auth/callback, https://your-domain/auth/callback`
   - Allowed Logout URLs: `http://localhost:3000, https://your-domain`
   - Copy the domain, client ID and client secret into `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID` and `AUTH0_CLIENT_SECRET`. Set `AUTH0_SECRET` to a random 32+ character string and `APP_BASE_URL` to your site address.
   - Put your own email in `ADMIN_EMAILS`, sign up on the site with it, and verify it from Auth0's email.
2. **Supabase**
   - Create a project.
   - In the SQL editor, run `supabase/migrations/0001_init.sql`.
   - Copy the project URL and the service-role key into `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Supabase Auth is not used.
3. **Razorpay**
   - Create API keys.
   - Add a webhook to `https://your-domain/api/razorpay/webhook` for `payment.captured`, `order.paid` and `payment.failed`, with a webhook secret.
4. **Vercel**
   - Import the repo.
   - Add every variable from `.env.example` under Project → Settings → Environment Variables.
   - Deploy.
5. **Your details**
   - Replace every `[bracketed]` value in `src/config/store.ts` with your registered business, seller and grievance officer details.
   - Add your products at `/admin/products`.

## Notes

- All money is stored in paise.
- The selling price can never be above the MRP.
- A struck-through MRP and "Save ₹…" appear only when the price is really lower.
- The site shows no reviews or ratings until real ones exist, and product text should avoid medical claims.
