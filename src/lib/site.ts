/** Public site configuration. Only NEXT_PUBLIC_* values are read here (safe for the client). */
export const siteConfig = {
  name: "ATech Aircon",
  description:
    "Booking, customer records, AC unit history, invoicing and collections in one place for aircon sales and service businesses in the Philippines.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tenantAppUrl: process.env.NEXT_PUBLIC_TENANT_APP_URL ?? "http://localhost:3001",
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

/** Public storefront URL for a tenant (path routing until wildcard DNS is enabled). */
export function storefrontUrl(slug: string, base: string = siteConfig.tenantAppUrl): string {
  return `${base.replace(/\/+$/, "")}/sites/${encodeURIComponent(slug)}`;
}
