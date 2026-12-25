# NutriNest

A mobile-first online store for kitchen, body care and home products. Built with Next.js 16, Tailwind CSS 4, Motion, Supabase and Razorpay, ready to deploy on Vercel.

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
- **Security:**
  - Row-level security on every table.
  - Secrets are read only from environment variables.
  - Rate limits on checkout, sign-in and tracking.
- **SEO:** titles, descriptions, Product structured data, a sitemap and robots.txt.
- **Sample range:** 12 clearly marked sample products with original illustrations.

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # add ADMIN_PASSWORD if you want to use /admin locally
npm run dev
```

Without Supabase keys the store runs in development mode:
- Data is saved in `.data/store.json`.
- Sign-in needs no email.
- Payments are simulated, so no money moves.

## Go live

1. **Supabase**
   - Create a project.
   - In the SQL editor, run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql` (the sample products).
   - Under Authentication, create your admin user and turn on the email OTP template so customers get a 6-digit code.
   - Make that user an admin: `insert into public.admins (user_id) values ('<the user id>');`
2. **Razorpay**
   - Create API keys.
   - Add a webhook to `https://your-domain/api/razorpay/webhook` for `payment.captured`, `order.paid` and `payment.failed`, with a webhook secret.
3. **Vercel**
   - Import the repo.
   - Add every variable from `.env.example` under Project → Settings → Environment Variables.
   - Deploy.
4. **Your details**
   - Replace every `[bracketed]` value in `src/config/store.ts` with your registered business, seller and grievance officer details.
   - Replace the sample products with your real range. Untick "Mark as sample product" or delete the samples.

## Notes

- All money is stored in paise.
- The selling price can never be above the MRP.
- A struck-through MRP and "Save ₹…" appear only when the price is really lower.
- The site shows no reviews or ratings until real ones exist, and product text should avoid medical claims.
