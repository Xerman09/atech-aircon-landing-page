# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/).

## [0.12.0] - 2026-12-11
### Added
- "Use my current location" on `/register`: asks the browser for its position once, sends it to the API (`GET /v1/public/geo/reverse`, API 0.30.0), and fills in the province, city or municipality, barangay and postal code it matched. A status line says what was filled in and what is left to choose; blocked permission, timeouts, points outside the Philippines and failed lookups each get a plain message, and the lists still work as before. The position is not saved.
### Changed
- `Permissions-Policy` now allows `geolocation=(self)` (was off everywhere).
- Privacy Policy explains the location lookup; the address caption credits Nominatim and OpenStreetMap contributors.

## [0.11.0] - 2026-12-11
### Changed
- "Create my workspace" on `/register` stays unavailable (dimmed, `aria-disabled`) until every required field is valid, the page address is confirmed free, the Terms of Service and Privacy Policy are accepted and, where Turnstile is on, the human check is done. A "Still needed" list next to it names what is missing and is read out with the button. The button stays focusable, so pressing it anyway still opens the focused error summary instead of submitting. Submitting while the address is still being checked is also blocked.

## [0.10.0] - 2026-12-11
### Added
- Live password checklist on `/register`: each rule shows a tick once it is met, as you type, with one screen-reader status line ("4 of 6 password requirements met").
### Changed
- Stronger password rules, matching API 0.29.0: at least 12 characters (was 10), an uppercase letter, a lowercase letter, a number, a symbol, and no part of your name or email (`PASSWORD_RULES` in `src/lib/registration.ts`).

## [0.9.0] - 2026-12-11
### Changed
- `/register` asks for the owner's name in parts: First name, Middle name (optional), Last name and Suffix (optional searchable list: Jr., Sr., II, III, IV, V). Each part allows letters (accents included), spaces, periods, apostrophes and hyphens, up to 60 characters. The form sends `owner_first_name`, `owner_middle_name`, `owner_last_name` and `owner_suffix` (API 0.28.0) instead of `owner_name`.
- `RegisterForm` tests get a 15-second timeout; typing a whole sign-up with user-event takes several seconds.

## [0.8.1] - 2026-12-11
### Changed
- Postal code on `/register` is now automatic. It fills in when the city or municipality is chosen, and switches to the barangay's own code where it has one (for example Malanday, Marikina is 1805). The field is read-only, with a "Use a different postal code" button for the rare case it is wrong. For the 31 towns with no code on file, the owner types it.
- Postal codes now come from GeoNames (CC BY 4.0), which covers 1,582 of 1,642 towns. PSGC's own codes are only a fallback because some are wrong (it lists Rosales as 2426; the right code is 2441). Metro Manila uses each city's main post office code, and barangay codes where GeoNames names the barangay. Manila barangays use their district's code. Credit line added under the address.
### Fixed
- 18 town names and 439 barangay names showed a garbled n-tilde ("Las PiÃ±as"). The build script repairs them.

## [0.8.0] - 2026-12-11
### Changed
- `/register` address: Province, City or municipality and Barangay are now linked, searchable dropdowns. Each list shows only places inside the one chosen above it, and changing a place clears the ones below. Lists come from the PSGC (Philippine Statistics Authority): 83 provinces including Metro Manila, 1,642 cities and municipalities, 42,027 barangays.
- Postal code fills in from the chosen city when PSGC has one; the owner can still change it, and a code they typed is kept.
- Loading and error states: the dropdowns show loading while lists download, and a "Try again" button appears if they fail.
### Added
- `public/ph-address/index.json` (provinces with their towns and postal codes, about 80 KB, loaded once) and `public/ph-address/barangays/{province}.json` (loaded when a province is picked).
- `scripts/build-ph-address.py` rebuilds those files and the API's `data/ph-address.json` from psgc.cloud (`--fetch RAW_DIR`).
- `src/lib/ph-address.ts`: loader with caching and the `usePhAddress` hook.
- Tests: lists narrow by the place above, postal code fill and keep, retry on load failure, chosen address sent (61 passing); e2e picks the address from the dropdowns.

## [0.7.1] - 2026-12-11
### Added
- `src/lib/slug-policy-sync.test.ts` checks that this app's shop-address rules match the API's `SlugPolicy.php`: the same reserved names, the same 3-40 character limit and the same allowed characters. It reads `../api/src/Registration/SlugPolicy.php` (or `SLUG_POLICY_PATH`) and is skipped when the api checkout is not next to this one. A mismatch could otherwise make a registered shop's subdomain show "not found". 58 tests passing.
- The reserved-name list is now exported as `RESERVED_SLUGS` from `src/lib/registration.ts` so the test can compare it.

## [0.7.0] - 2026-12-11
### Added
- Full business address on `/register`, in its own "Business address" section:
  - Street address (optional): house or unit number, street, building or purok. Shown on the booking page, so owners who work from home can leave it blank.
  - Barangay (now required) and City or municipality (required).
  - Province (required): searchable dropdown of the 82 provinces plus Metro Manila (`src/lib/provinces.ts`).
  - Postal code (optional): 4 digits only; letters are removed as you type.
- All five fields are sent to the API and saved on the business, so the booking page shows the full address from day one.
### Changed
- Registration E2E fills the new fields and accepts both shop address forms after sign-up (path or subdomain), so it passes whichever way the dev server is set up.

## [0.6.0] - 2026-12-08
### Added
- Shop subdomain links. New optional setting `NEXT_PUBLIC_TENANT_SITE_URL`, a pattern with `{slug}` such as `https://{slug}.aircon.atech.com`. When it is set:
  - the provider directory links to each shop's own subdomain;
  - after sign-up, new owners go to `{shop}.yourdomain.com/admin/login`;
  - the sign-up form hint reads "Customers will visit cool-air.aircon.atech.com".
- When the setting is empty, all links keep the `/sites/{slug}` form on `NEXT_PUBLIC_TENANT_APP_URL`, as before.
- New helpers `shopSiteUrl` and `shopSiteLabel` in `src/lib/site.ts`; `storefrontUrl` and `adminLoginUrl` now use them. Tests cover both forms (55 passing).
### Fixed
- `package-lock.json` version was still 0.2.0; now matches `package.json`.

## [0.5.1] - 2026-12-01
### Changed
- Upgraded the ATech Aircon brand emblem (`src/components/BrandLogo.tsx`, `src/app/icon.svg`, `src/app/opengraph-image.tsx`, and `public/images/atech-aircon-logo.jpg`) to Concept A: a bold `#0F294A` geometric `"A"` monogram with a negative-space 4-point frost spark intersected by twin aerodynamic ice-cyan cooling airflow ribbons (`#0284C7` / `#38BDF8`), framed on a clean high-contrast `#FFFFFF` rounded badge for crisp visibility in both Light and Dark modes and at `16px` favicon scale.

## [0.5.0] - 2026-12-01
### Added
- Business logo upload on `/register` (`src/components/RegisterForm.tsx`, `src/lib/registration.ts`, `src/lib/api.ts`):
  - Added an accessible optional **Business logo** file input (`JPEG`, `PNG`, `WebP` up to 5 MB) with live image preview (`URL.createObjectURL` with revocation cleanup), file size display, and **Remove** button.
  - Added `postFormData` in `src/lib/api.ts` and conditional `FormData` submission in `submitRegistration()` when a logo file is attached.
  - Added Vitest coverage (`registration.test.ts`, `RegisterForm.test.tsx` — 52 tests total) and Playwright E2E coverage (`e2e/registration.spec.ts`) uploading a PNG logo on registration.

## [0.4.3] - 2026-12-01
### Added
- Custom geometric ATech Aircon brand logo mark (`src/components/BrandLogo.tsx`, `src/app/icon.svg`, `src/app/opengraph-image.tsx`, and high-res brand emblem asset `public/images/atech-aircon-logo.jpg`) combining an architectural "A" frame with two-tone ice-cyan cooling louvers and a 6-point frost crystal.
- Replaced generic icon placeholders with `<BrandLogo />` / `<BrandMarkIcon />` in `SiteHeader.tsx`, `SiteFooter.tsx`, `HeroPreview.tsx`, and `not-found.tsx`, plus unit tests in `src/components/BrandLogo.test.tsx`.

## [0.4.2] - 2026-12-01
### Changed
- Refined landing page visual craft, density, and immediate above-the-fold usability:
  - Added a top Philippines trust/localization strip in `SiteHeader.tsx`.
  - Added one-click Popular City quick links (`Makati`, `Pasig`, `Quezon City`, `Cebu City`, `Davao City`) in the hero section linking directly to `/providers?city=...`.
  - Added a crisp 3-item operations strip (`30d PMS tracking`, `OpenStreetMap pins`, `Cash, GCash & AR`) under the hero photograph without truncation.
  - Updated `[data-reveal]` transitions in `globals.css` and consolidated repetitive landing sections into 7 purposeful visual blocks so no sections ever render invisible (`opacity: 0`) before scroll.

## [0.4.1] - 2026-12-01
### Changed
- Redesigned the landing page (`src/app/page.tsx`) away from generic dark SaaS template patterns into an authentic, photography-led Philippine aircon servicing landing page:
  - Switched initial unstored theme default in `ThemeToggle.tsx` (`themeScript`) to bright daylight Light Mode (Dark Mode remains available via the header switch).
  - Replaced the floating pill header (`SiteHeader.tsx`) with a grounded full-width sticky header (`Services`, `For shops`, `Pricing`, `Find a provider`) and docked the `CookieBanner.tsx` into a slim bottom bar that never overlaps hero CTAs.
  - Replaced the hero dashboard card and grid/gradient text effects with solid crisp typography paired with authentic HVAC technician photography (`public/images/hero-ac-service.jpg`), a supported unit types strip, and a 3-card photo showcase for Cleaning, Repair & Freon Diagnostics, and Unit Installation (`public/images/service-*.jpg`).
  - Added a Homeowners vs. Aircon Businesses split section and moved the interactive 4-tab `HeroPreview` into the shop operations walkthrough section (`#features`) with `min-w-0` grid bounds so `375px` mobile viewports render with zero horizontal overflow.

## [0.4.0] - 2026-11-30
### Changed
- Upgraded the landing page (`/`) in `src/app/page.tsx` and `src/lib/content.ts` to showcase the full end-to-end platform:
  - Added dual hero CTAs (`Register your business` + `Find a provider`), dedicated subdomain workspace indicator (`yourshop.aircon.atech.com`), and subtle semantic dark-blue grid hero backdrop.
  - Upgraded `HeroPreview` into an interactive 4-tab workspace walkthrough (`Dashboard`, `Units & PMS`, `CRM & Map`, `AR & P&L`) with accessible `tablist`/`tab`/`tabpanel` controls.
  - Added a 6-stage connected lifecycle strip (`workflowStages`), 9 modular platform capability cards across front desk, field ops, billing, collections, expenses, and reports, role-based highlights (`For shop owners`, `For field technicians`, `For local customers`), and a security & RA 10173 guarantees section (`platformGuarantees`).
  - Fixed hero `<h1>` block-span word spacing for screen readers.
- Added Vitest tests in `src/components/HeroPreview.test.tsx` (48 unit tests total) and Playwright E2E coverage in `e2e/landing.spec.ts` (12 E2E tests total across `1440px` desktop and `375px` mobile).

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
