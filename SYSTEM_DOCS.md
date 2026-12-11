# ATech Aircon — Marketing Site — System Documentation

**Version:** 0.6.0

## Overview
SaaS landing page, pricing, provider directory, legal policies and self-service business registration. Deployed to Vercel (https://aircon-atech.vercel.app, later https://aircon.atech.com).

Part of the ATech Aircon Multi-Tenant Sales & Servicing SaaS Platform (`api/`, `marketing-site/`, `tenant-app/`).

## Stack
- Next.js 16 (App Router, TypeScript, `src/` directory, Cache Components enabled)
- Tailwind CSS 4 (tokens in `src/app/globals.css`, class-based dark mode)
- Lucide icons (`lucide-react`), Plus Jakarta Sans via `next/font`
- Vitest + Testing Library (jsdom)
- ESLint 9 (`eslint-config-next`)

## Design system
`design-system/aircon/MASTER.md` (generated with `ui-ux-pro-max`, curated to the mandated Dark Blue tokens) is the source of truth for colours, type, spacing, motion and component rules. Page overrides go in `design-system/aircon/pages/`. Phase 5 syncs it into `tenant-app/`.

## Routes
| Route | Purpose |
| :--- | :--- |
| `/` | Landing page: top utility bar + sticky nav (`SiteHeader`), daylight-first photo-led hero (`public/images/hero-ac-service.jpg`) with quick city links (`Makati`, `Pasig`, `Quezon City`, `Cebu City`, `Davao City`), supported AC unit types strip, 3-card service showcase (`cleaning`, `repair`, `install`), Homeowners vs. Aircon Shops comparison, 3-step onboarding + interactive 4-tab `HeroPreview`, 9 modules matrix, RA 10173 security strip, plans, FAQ (with FAQPage JSON-LD), final CTA |
| `/pricing` | Plan comparison (prices unpublished: shows "Price to be announced") + pricing FAQ |
| `/providers` | Provider directory: name search (300ms debounce), searchable City/Barangay comboboxes, pagination, URL-synced filters, skeleton/empty/error states |
| `/register` | Business registration: slug suggested from the name with live availability (300ms debounce), optional **Business logo** image upload (`JPEG`/`PNG`/`WebP <= 5MB`) with live thumbnail preview and clear control, a **Business address** section (optional street address, required province, city or municipality and barangay as linked searchable dropdowns from the PSGC lists in `public/ph-address/` (rebuild with `python scripts/build-ph-address.py --fetch RAW_DIR` from the workspace root), automatic postal code from the barangay or city (GeoNames, CC BY 4.0, PSGC fallback) that the owner can override, and a "Use my current location" button that fills all of these from the device's position through the API's `/public/geo/reverse` (OpenStreetMap Nominatim; position used once, not saved)), the owner's name as First, optional Middle, Last and an optional searchable Suffix, field validation on blur, focused error summary, password toggle with a live checklist (12+ characters, uppercase, lowercase, number, symbol, not your name or email), plan picker (`?plan=` preselects), unticked RA 10173 consent, Turnstile, submit button held back (`aria-disabled`) with a "Still needed" list until the form is complete and the terms are accepted, success state then redirect to the shop's admin sign in (`{shop site}/admin/login`, see Shop addresses below) |
| `/privacy`, `/terms`, `/refund-policy`, `/cookie-policy` | Legal pages (drafts, see ISSUES.md) |
| `/opengraph-image`, `/icon.svg`, `/robots.txt`, `/sitemap.xml` | Metadata |
| 404 | Branded `not-found.tsx` |

## Key modules
- `src/lib/api.ts` — typed client for `GET /v1/public/providers` and `/v1/public/providers/locations` (envelope parsing, friendly errors for 429/network).
- `src/lib/format.ts` — `formatDate`, `formatDateTime` (timezone aware, default Asia/Manila), `formatMoney` (default PHP).
- `src/lib/content.ts` — all marketing copy; no invented prices, stats or testimonials.
- `src/lib/registration.ts` — client rules mirroring the API (slug, password, phone, email), `checkSlug`, `submitRegistration`, `adminLoginUrl`.
- `src/components/RegisterForm.tsx`, `src/components/Turnstile.tsx` (renders only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set).
- `src/components/ui/Combobox.tsx` — searchable select used for every dropdown.
- `src/components/CookieBanner.tsx` — equal-weight accept/reject; non-essential scripts must check consent first.
- Theme: inline script in `layout.tsx` applies `.dark` and `.js` before paint; `ThemeToggle` persists to `localStorage`.

## Shop addresses

- `shopSiteUrl(slug)` in `src/lib/site.ts` builds every link to a shop (directory "View booking page", the post-sign-up redirect, the sign-up form hint).
- `NEXT_PUBLIC_TENANT_SITE_URL` empty (default): `${NEXT_PUBLIC_TENANT_APP_URL}/sites/{slug}`.
- `NEXT_PUBLIC_TENANT_SITE_URL` set to a pattern with `{slug}`, such as `https://{slug}.aircon.atech.com`: each shop's own subdomain. Turn this on only after wildcard DNS and the wildcard domain on the tenant-app Vercel project are live. Locally: `http://{slug}.localhost:3012`.

## Environment Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and adjust values.
3. `npm run dev` (port 3000)

## Checks
- `npm run lint`
- `npm run typecheck`
- `npm test` (Vitest)
- `npm run test:e2e` (Playwright: registration, directory, cookie banner on desktop 1440 and mobile 375; needs the API on :8000 with a migrated dev DB and `RATE_LIMIT_REGISTER_PER_HOUR` raised in `api/.env`)
- `npm run build`

The directory needs the API running (`NEXT_PUBLIC_API_URL`). For local data, load the fictional seed in `api/database/seeds/dev_directory.sql`.

## Accessibility & UX guarantees
Skip link, visible focus rings, 44x44px targets, `prefers-reduced-motion` support, no emojis, light/dark verified at 375 / 768 / 1440px, sticky header and cookie banner never cover content.

## Shop address rules sync

The API's `api/src/Registration/SlugPolicy.php` is the source of truth for shop addresses (3-40 characters, lowercase letters, numbers and single hyphens, 34 reserved names). This app keeps its own copy; `src/lib/slug-policy-sync.test.ts` fails if the copy drifts. Run it with the api repo checked out next to this one, or set `SLUG_POLICY_PATH`.
