# Shahi Darbar — White-Label Restaurant Storefront, Online Ordering & Discreet Admin Template

A reusable Next.js 15 + React 19 + Tailwind CSS v4 full-stack restaurant template, pre-configured for **Shahi Darbar** (authentic Lahori Mughlai & Karahi fine dining in **Gulberg III** and **DHA Phase 5, Lahore, Pakistan**), priced natively in **whole Pakistani Rupees (PKR — Rs., not paisas)**.

Built to run cleanly on the **Vercel Free Tier (Hobby)** with zero required external database dependencies for local development and optional Upstash Redis persistence in production.

---

## Features

- **Dark-Luxury Marketing Experience**: Preserved dark-and-gold design system (`#0D0D0D` canvas, `#D49653` brand gold, `Antic Didone` display headings, `Geist` UI typography) with parallax hero, featured dishes rail, story banners, gallery lightbox, catering highlights, reviews carousel, FAQs, and interactive Gulberg / DHA Lahore location switcher.
- **Full Online Ordering (`/menu/gulberg` & `/menu/dha`)**: 55 Lahori Mughlai & Karahi menu items priced in whole PKR rupees (with per-branch pricing, spice level / portion / ghee / side modifiers, cart drawer, group ordering, checkout, promo codes `SHAHI10` & `LAHORE500`, gift cards `SDGC-1998-GOLD` / `SDGC-2026-DEMO`, and loyalty points).
- **Dynamic Multi-Branch & Taxonomy Architecture**: Centralized `src/config/site.config.ts` drives location slugs (`/[location]`, `/menu/[location]`), currency formatting (`Rs.`), regional settings (`Asia/Karachi`, `+92`, `km`), promo codes, upsell items, and SEO food/drink collections (`/food/[slug]`, `/drinks/[slug]`, `/tags/[slug]`).
- **Secondary & Utility Pages**: `/story`, `/page/catering`, `/page/beverages`, `/page/press-recognition`, `/page/our-locations`, `/page/pdf-menus`, `/page/drinks-menu`, `/gulberg`, `/dha`, `/reservations`, `/gift-cards`, `/gift-cards/check`, `/careers`, `/login`, `/terms`, `/privacy`, `/accessibility`.
- **Discreet Admin Portal (`/admin`)**: Real-time site CMS, whole-PKR menu item/price/modifier editor, branch hours & delivery controls, live operations ledger (orders, group orders, reservations, catering, careers, gift cards, loyalty), JSON export/import, and factory reset.

---

## Rebranding for Another Restaurant

1. Update `src/config/site.config.ts` (location slugs, currency, regional defaults, promo codes, storage keys, city landmarks, and taxonomies).
2. Replace brand copy and default pages in `src/data/default-config.ts`.
3. Replace menu items and whole-unit prices in `src/data/menu-catalog.ts`.
4. Swap local assets in `public/images/` and `public/pdfs/`.

---

## Discreet Admin Access

The Admin Portal is intentionally hidden from primary navigation so guests experience an authentic restaurant storefront:

1. **Footer Lock Button**: Click the subtle `14×14` Lock icon in the bottom-left footer bar (links to `/admin`).
2. **Keyboard Shortcut**: Press `Ctrl+Shift+A` (Windows/Linux) or `Cmd+Shift+A` (macOS) from any page.

Sign in using the `ADMIN_KEY` configured in your environment variables.

---

## Local Development

1. Copy `.env.example` to `.env.local` (or verify `.env.local` is present):
   ```bash
   cp .env.example .env.local
   ```
2. Set `ADMIN_KEY` and `SESSION_SECRET` in `.env.local`.
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`.

---

## Deploying to Vercel Free Tier (Hobby)

This template is pre-configured for the Vercel Hobby tier (`images: { unoptimized: true }` in `next.config.ts` avoids Hobby image transformation quotas, and `vercel.json` declares `"framework": "nextjs"`).

1. **Push to GitHub / GitLab / Bitbucket** (ensure `.env.local` is ignored by Git).
2. **Import Project in Vercel** (Framework Preset auto-detects **Next.js**).
3. **Configure Environment Variables** in **Project Settings → Environment Variables**:
   - `ADMIN_KEY`: Required to unlock `/admin` and `/api/admin/*`.
   - `SESSION_SECRET`: *(Optional)* A strong random string (32+ characters) for signing session and cart cookies.
   - *(Optional)* `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`: Durable persistence across serverless cold starts (`data/runtime-store.json` locally when unset).
   - *(Optional)* `STRIPE_SECRET_KEY`: Live Stripe PaymentIntents for gift card purchases (automatically converts whole PKR to Stripe's smallest unit at the API boundary; runs in demo mode when unset).
4. **Deploy**: Click **Deploy**.
