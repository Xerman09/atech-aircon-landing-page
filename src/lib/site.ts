/** Public site configuration. Only NEXT_PUBLIC_* values are read here (safe for the client). */
export const siteConfig = {
  name: "ATech Aircon",
  description:
    "Booking, customer records, AC unit history, invoicing and collections in one place for aircon sales and service businesses in the Philippines.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tenantAppUrl: process.env.NEXT_PUBLIC_TENANT_APP_URL ?? "http://localhost:3001",
  /** Optional shop address pattern once wildcard DNS is live, e.g. `https://{slug}.aircon.atech.com`. Empty = `/sites/{slug}` links. */
  tenantSiteUrl: process.env.NEXT_PUBLIC_TENANT_SITE_URL ?? "",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/v1",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "",
  legalUpdated: "2026-11-30",
} as const;

export const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#features", label: "For shops" },
  { href: "/pricing", label: "Pricing" },
  { href: "/providers", label: "Find a provider" },
] as const;

export const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/cookie-policy", label: "Cookie Policy" },
] as const;

/**
 * Base URL of one shop's site, without a trailing slash.
 * With a `{slug}` pattern (wildcard DNS live) it is the shop's own subdomain, e.g. `https://cool-air.aircon.atech.com`;
 * otherwise it is the path form on the tenant app, e.g. `https://aircon-atech-app.vercel.app/sites/cool-air`.
 */
export function shopSiteUrl(
  slug: string,
  base: string = siteConfig.tenantAppUrl,
  pattern: string = siteConfig.tenantSiteUrl,
): string {
  const safe = encodeURIComponent(slug);
  if (pattern.includes("{slug}")) return pattern.replace("{slug}", safe).replace(/\/+$/, "");
  return `${base.replace(/\/+$/, "")}/sites/${safe}`;
}

/** Shop address as shown to people, without the protocol, e.g. `cool-air.aircon.atech.com`. */
export function shopSiteLabel(slug: string, base?: string, pattern?: string): string {
  return shopSiteUrl(slug, base, pattern).replace(/^https?:\/\//, "");
}

/** Public storefront URL for a tenant. */
export function storefrontUrl(slug: string, base?: string, pattern?: string): string {
  return shopSiteUrl(slug, base, pattern);
}
