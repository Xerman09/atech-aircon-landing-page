# ATech Aircon — Marketing Site — System Documentation

**Version:** 0.2.0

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
| `/` | Landing page: hero, problem, features, tagline reveal, how it works, outcomes, plans, directory teaser, FAQ (with FAQPage JSON-LD), final CTA |
| `/pricing` | Plan comparison (prices unpublished: shows "Price to be announced") + pricing FAQ |
| `/providers` | Provider directory: name search (300ms debounce), searchable City/Barangay comboboxes, pagination, URL-synced filters, skeleton/empty/error states |
| `/register` | Placeholder until Phase 4 (noindex) |
| `/privacy`, `/terms`, `/refund-policy`, `/cookie-policy` | Legal pages (drafts, see ISSUES.md) |
| `/opengraph-image`, `/icon.svg`, `/robots.txt`, `/sitemap.xml` | Metadata |
| 404 | Branded `not-found.tsx` |

## Key modules
- `src/lib/api.ts` — typed client for `GET /v1/public/providers` and `/v1/public/providers/locations` (envelope parsing, friendly errors for 429/network).
- `src/lib/format.ts` — `formatDate`, `formatDateTime` (timezone aware, default Asia/Manila), `formatMoney` (default PHP).
- `src/lib/content.ts` — all marketing copy; no invented prices, stats or testimonials.
- `src/components/ui/Combobox.tsx` — searchable select used for every dropdown.
- `src/components/CookieBanner.tsx` — equal-weight accept/reject; non-essential scripts must check consent first.
- Theme: inline script in `layout.tsx` applies `.dark` and `.js` before paint; `ThemeToggle` persists to `localStorage`.

## Environment Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and adjust values.
3. `npm run dev` (port 3000)

## Checks
- `npm run lint`
- `npm run typecheck`
- `npm test` (Vitest)
- `npm run build`

The directory needs the API running (`NEXT_PUBLIC_API_URL`). For local data, load the fictional seed in `api/database/seeds/dev_directory.sql`.

## Accessibility & UX guarantees
Skip link, visible focus rings, 44x44px targets, `prefers-reduced-motion` support, no emojis, light/dark verified at 375 / 768 / 1440px, sticky header and cookie banner never cover content.
