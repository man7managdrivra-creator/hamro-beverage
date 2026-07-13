# HAMRO Beverage

A production-quality e-commerce + Admin/POS platform for a Nepal-based beverage retailer, built with Next.js 15, TypeScript, Tailwind, shadcn/ui, Supabase (Postgres, Auth, Realtime), and a real inventory + order pipeline.

> ⚠️ **Environment note:** this project was generated in a sandboxed environment with no access to the npm or PyPI registries, so `npm install` / `npm run build` could not be executed here to verify a clean compile. The code follows correct Next.js 15 / Supabase / TypeScript patterns throughout, but **you should run a local build immediately after setup** (`npm run typecheck` and `npm run build`) and fix anything environment-specific (package version drift, etc.) before deploying.
>
> One specific thing to watch: the original `next-pwa` package has had App Router compatibility gaps in the past. If `npm run build` complains about `next-pwa`, swap it for the actively maintained fork `@ducanh2912/next-pwa` (same config shape, drop-in replacement in `next.config.mjs`).

---

## 1. What's included

- **Storefront** (18 pages): home, shop, category, product detail, search, offers, cart, checkout, order confirmation, order tracking (+ lookup), account dashboard, login/signup, delivery info, responsible drinking/18+ policy, privacy policy, terms, contact, FAQ.
- **Admin + POS** (21 pages): dashboard, POS counter, orders (list + detail + printable invoice), delivery board, products (list + create/edit), categories, brands, inventory (levels + locations + transfers), offers & promotions, coupons, customers, riders, delivery zones, homepage content, store settings, payment settings, staff & roles, reports, activity log.
- **Rider dashboard**: assigned deliveries, call/map links, Arrived → ID Checked → Delivered flow, Delivery Refused (reason required), Customer Unavailable, Return to Stock — all with automatic inventory release/commit.
- **Database**: 13 SQL migrations covering 35+ tables, full Row Level Security for every role, triggers (order numbering, status history, low-stock alerts, auto-provisioning on signup), and seed data (30 products, 4 delivery zones, 5 promotions, 9 demo staff/customer accounts, sample orders).
- **Real-time**: new orders push live to the Admin dashboard via Supabase Realtime (toast + optional sound); the Delivery Board refreshes live; customer order tracking polls for live status.
- **Payments**: a provider-agnostic adapter (`lib/payments`) with COD, manual QR, bank transfer, and mock-mode implementations, plus clearly TODO-marked eSewa/Khalti/Fonepay adapters ready for real credentials.

## 2. Local setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables and fill them in (see section 4)
cp .env.example .env.local

# 3. Run the Supabase migrations (see section 3) against your project

# 4. Start the dev server
npm run dev
```

Visit `http://localhost:3000`. The age-gate will appear first (this is expected — confirm 18+ to continue).

## 3. Supabase setup

### Option A — local Supabase (recommended for development)

```bash
npx supabase init        # if you don't already have a supabase/ project config
npx supabase start       # starts local Postgres, Auth, Realtime, Studio
npx supabase db reset    # applies every file in supabase/migrations, in order, including seed data
```

`supabase start` prints your local `API URL` and `anon key` — put those into `.env.local`.

### Option B — hosted Supabase project

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push     # applies supabase/migrations/*.sql in order
```

> The seed migration (`0012_seed_data.sql`) inserts demo rows **directly into `auth.users`**. This only works against a database you have direct SQL access to (local Supabase, or a hosted project via the SQL editor / `db push`) — it will not work through the public Auth API. Skip or edit that migration if you don't want demo accounts in a shared environment.

After migrating, also do the following in the Supabase dashboard:
- **Storage**: create a public bucket named `product-images` if you want to upload real photos instead of using the seeded Unsplash URLs (the Admin product form accepts any image URL, so Storage is optional).
- **Auth → URL Configuration**: set your site URL and redirect URLs once deployed.
- **Realtime**: confirm Realtime is enabled for the `orders` table (it is by default on new projects).

## 4. Environment variables

See `.env.example` for the full list. Required to run at all:

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings → API (server-only — never expose to the browser) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally, your production URL after deploy |

Payment provider variables are optional — the app runs fully in **mock payment mode** until you add real credentials (see section 7).

## 5. Demo login credentials (development only)

All seeded accounts use the password `Password123!` — **change or remove these before going anywhere near production.**

| Role | Email |
|---|---|
| Owner | owner@hamrobeverage.test |
| Manager | manager@hamrobeverage.test |
| Cashier | cashier@hamrobeverage.test |
| Packer | packer@hamrobeverage.test |
| Rider | rider1@hamrobeverage.test / rider2@hamrobeverage.test |
| Viewer | viewer@hamrobeverage.test |
| Customer | customer1@hamrobeverage.test / customer2@hamrobeverage.test |

Staff/riders land on `/admin` or `/rider` after login (routed by role); customers land on `/account`.

## 6. Deploying

See `DEPLOYMENT.md` for the full Vercel + Supabase deployment walkthrough.

## 7. Features that need real credentials before going live

| Feature | Status | What to do |
|---|---|---|
| eSewa payments | Stubbed adapter, throws a clear error if used without credentials | Add `ESEWA_MERCHANT_ID` / `ESEWA_SECRET_KEY`, implement the signed-form flow per eSewa's docs in `lib/payments/esewa.ts` |
| Khalti payments | Stubbed adapter | Add `KHALTI_SECRET_KEY`, wire up KPG-2 initiate/lookup in `lib/payments/khalti.ts` |
| Fonepay payments | Stubbed adapter | Add `FONEPAY_MERCHANT_CODE` / `FONEPAY_SECRET_KEY`, implement dynamic QR generation in `lib/payments/fonepay.ts` |
| Bank transfer | Functional (manual verification) | Fill in account details in Admin → Payment Settings |
| Contact/WhatsApp/support/emergency numbers | Blank by design | Fill in via Admin → Store Settings |
| Push/email notifications | Not implemented | Wire up a provider (e.g. Resend, Twilio) in the contact form and order notification triggers |
| Real product photography | Seeded with Unsplash placeholder URLs | Replace via Admin → Products, or wire up Supabase Storage |
| PWA icons & notification sound | Placeholder slots only (`public/icons/`, `public/sounds/`) | Add real `icon-192.png`, `icon-512.png`, and `new-order.mp3` |

## 8. Test checklist

**Customer checkout**
- [ ] Age gate blocks the site until 18+ is confirmed
- [ ] Add items to cart as a guest, then as a logged-in customer — both persist correctly
- [ ] Cart shows the correct free-delivery and minimum-order messaging
- [ ] Checkout: selecting a zone updates delivery fee / COD fee / minimum-order validation live
- [ ] Placing an order with insufficient minimum order is blocked with a clear message
- [ ] Order confirmation page shows correct totals and timeline

**Admin order handling**
- [ ] New order appears on the Admin dashboard live (toast) without a refresh
- [ ] Order detail page shows items, payment, and delivery info correctly
- [ ] Status can be advanced New → Confirmed → Packing → Ready for Pickup
- [ ] Rider can be assigned once an order is Ready for Pickup

**POS sale**
- [ ] Starting a shift requires an opening cash amount
- [ ] Scanning/typing a SKU adds the right product to the cart
- [ ] Charging a sale deducts Physical Store stock and prints a receipt
- [ ] Ending a shift shows a correct cash/digital summary

**Inventory movement**
- [ ] Manual stock-in/out/adjustment changes the displayed quantity and logs a movement
- [ ] Transferring stock between locations moves quantity correctly and logs both legs

**Promotion**
- [ ] An active "Free Delivery Above X" promotion is reflected in checkout pricing
- [ ] A coupon code applies the correct discount and is rejected once past its usage limit

**Rider delivery**
- [ ] Rider only sees orders assigned to them
- [ ] Arrived → ID Checked → Delivered updates the order status and commits inventory
- [ ] Delivery Refused requires a reason and releases the inventory reservation

**Order tracking**
- [ ] A guest can look up an order by order number + phone
- [ ] The tracking page updates status without a manual refresh (polling)

---

Built to the "HAMRO Beverage" brief: Next.js 15 App Router, TypeScript, Tailwind, shadcn/ui, Framer Motion, Supabase (Postgres/Auth/Realtime/RLS), React Hook Form + Zod, TanStack Table, Recharts, and PWA-ready configuration.
