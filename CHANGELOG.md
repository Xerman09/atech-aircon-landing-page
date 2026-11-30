# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/).

## [0.3.1] - 2026-11-30
### Security & Fixes
- `BUG-003`: Aligned `/privacy` Security section disclosures with active implemented controls.
- `BUG-004`: Added `Content-Security-Policy`, `Strict-Transport-Security` (production), `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` response headers in `next.config.ts`.
- `BUG-015`: Stored and cleared the post-registration redirect timer on `RegisterForm` unmount.

## [0.3.0] - 2026-11-30
### Added
- Phase 4: `/register` business registration form with live page address availability, inline and summary validation, plan picker, explicit consent, Cloudflare Turnstile support, success state and redirect to the tenant admin login.
- API client: POST support and per-field server errors (`ApiError.fields`).
- Playwright E2E suite (registration success, error summary, taken address, directory filter, cookie banner) on desktop and mobile Chromium; Vitest tests for registration rules and form (47 unit tests total).
- Cookie and Privacy policies disclose Turnstile on the sign up page.

### Changed
- `/register` is now indexed (sitemap + robots).
- `@playwright/test` pinned to 1.62.1 to match the locally installed Chromium build.

## [0.2.0] - 2026-11-30
### Added
- Phase 3: persisted master design system `design-system/aircon/MASTER.md` (ui-ux-pro-max, Dark Blue tokens, WCAG-checked roles).
- Landing page with hero, problem/solution, features, word-by-word tagline reveal, how it works, outcomes, plans, directory teaser, FAQ (FAQPage JSON-LD) and final CTA.
- `/pricing` with plan comparison; prices show "Price to be announced" until published.
- `/providers` searchable directory (name, city, barangay) backed by the API, with debounced search, URL-synced filters, pagination and skeleton/empty/error states.
- Legal pages: Privacy Policy (RA 10173), Terms of Service, Refund Policy, Cookie Policy; cookie consent banner with equal-weight choices.
- Floating header with active link state, animated full-height mobile menu, theme toggle (light/dark, no flash), footer with legal links, skip link, branded 404, `/register` placeholder.
- Metadata: title template, Open Graph image, SVG icon, robots, sitemap.
- Reusable `Combobox` (searchable select), `ButtonLink`, `Reveal`, `TaglineReveal`, `Faq`, `PricingCards`, `LegalPage`.
- Vitest + Testing Library suite (30 tests): formatting, API client, copy rules, combobox keyboard behaviour, directory states.

### Changed
- `@types/node` raised to v24 to match the Node 24 runtime.
- Removed create-next-app sample assets and favicon.

## [0.1.0] - 2026-11-30
### Added
- Initial Next.js 16 (App Router, TypeScript, Tailwind CSS 4, ESLint) scaffold.
- `AGENTS.md` / `CLAUDE.md` master agent checklist, `SYSTEM_DOCS.md`, `ISSUES.md`, `.env.example`.
