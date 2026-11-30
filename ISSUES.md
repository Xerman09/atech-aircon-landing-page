# Issues & Bug Tracker

| Date | Status | Issue | Workaround / Notes |
| :--- | :--- | :--- | :--- |
| 2026-11-30 | Open | Next.js 16 renamed `middleware.ts` to `proxy.ts`. | Use `src/proxy.ts` for Phase 5 routing; check `node_modules/next/dist/docs/` before implementing. |
| 2026-11-30 | Open | Plan prices, usage limits and the "all fees included" wording are not confirmed by ATech. | `plans[].price` is `null` and the UI says "Price to be announced". Set real prices in `src/lib/content.ts` before launch. |
| 2026-11-30 | Open | Legal pages are drafts written for RA 10173; not reviewed by counsel. Contact emails are unset. | Have counsel review; set `NEXT_PUBLIC_CONTACT_EMAIL` / `NEXT_PUBLIC_PRIVACY_EMAIL` (DPO). Until then the pages say details will be published before launch. |
| 2026-11-30 | Open | Hero visual is an HTML illustration with sample data (labelled as such). | Replace with real product screenshots once the tenant app exists. |
| 2026-11-30 | Fixed | Screen readers read "View booking pagefor Frost Co" (JSX dropped the space before an sr-only span). | Card actions now use `aria-label`; caught by the directory test. |
| 2026-11-30 | Fixed | Next 16 Cache Components refused to prerender `new Date()` in the footer. | Year comes from a `"use cache"` function with `cacheLife("days")`. |
| 2026-11-30 | Fixed | Header CTA `hidden sm:inline-flex` stayed visible on mobile (base `inline-flex` won) and icon buttons shrank below 44px. | Use `max-sm:hidden`; `shrink-0` on icon buttons. |
| 2026-11-30 | Open | `/register` is a placeholder. | Replaced in Phase 4. |
| 2026-11-30 | Open | No Playwright E2E yet. | Add with Phase 4 registration flow (first critical path). |
