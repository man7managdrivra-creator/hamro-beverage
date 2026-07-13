# Deployment Guide — Vercel + Supabase

## 1. Supabase (production project)

1. Create a new project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy the `Project URL`, `anon` public key, and `service_role` secret key.
3. Apply the schema:
   ```bash
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```
   This runs every file in `supabase/migrations/` in order, including RLS policies and seed data.
   - If you don't want the seeded demo staff/customer accounts in production, delete or comment out
     `supabase/migrations/0012_seed_data.sql` before pushing, or manually remove the seeded rows
     afterwards from **Table Editor**.
4. In **Authentication → URL Configuration**, set:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: `https://your-domain.com/**`
5. Confirm **Realtime** is enabled for the `orders` table (Database → Replication).

## 2. Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. In [vercel.com](https://vercel.com), **Add New Project** → import the repository.
3. Framework preset: Next.js (auto-detected).
4. Add environment variables (Project Settings → Environment Variables) — use the values from
   Supabase above, plus payment/notification variables as you enable them:

   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | from Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | from Supabase (mark as **Sensitive**) |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-domain.com` |
   | `PAYMENT_MODE` | `mock` until real merchant credentials are added, then `live` |
   | `ESEWA_MERCHANT_ID` / `ESEWA_SECRET_KEY` | from eSewa merchant dashboard (optional) |
   | `KHALTI_PUBLIC_KEY` / `KHALTI_SECRET_KEY` | from Khalti merchant dashboard (optional) |
   | `FONEPAY_MERCHANT_CODE` / `FONEPAY_SECRET_KEY` | from Fonepay / your bank (optional) |

5. Deploy. Vercel will run `npm run build` automatically.
6. Once deployed, update Supabase's Auth redirect URL and this project's `NEXT_PUBLIC_SITE_URL` to
   match the final Vercel domain (or your custom domain).

## 3. Post-deploy checklist

- [ ] Log in as `owner@hamrobeverage.test` (or your own owner account) and change the demo password,
      or delete the demo accounts entirely via Admin → Staff / Supabase Auth dashboard.
- [ ] Fill in Store Settings (contact number, WhatsApp, support email, emergency number) — these are
      blank by design until an operator sets them.
- [ ] Fill in Payment Settings with real merchant credentials, then set `PAYMENT_MODE=live`.
- [ ] Replace seeded Unsplash product images with real photography.
- [ ] Add real PWA icons (`public/icons/icon-192.png`, `icon-512.png`) and a notification sound
      (`public/sounds/new-order.mp3`).
- [ ] Update `public/robots.txt` with your real domain in the `Sitemap:` line.
- [ ] Smoke-test the checklist in `README.md` section 8 against the live deployment.

## 4. Scaling notes

- The `orders`, `inventory_levels`, and `inventory_movements` tables are the hottest tables — indexes
  are already in place on `order_number`, `status`, `created_at`, and inventory lookups.
- Supabase connection pooling (Supavisor) is recommended once you move beyond a handful of concurrent
  Admin/POS sessions; enable "Use connection pooling" in Supabase project settings if you introduce
  any direct Postgres connections outside of the supabase-js client.
