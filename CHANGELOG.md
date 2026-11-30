# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/).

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
