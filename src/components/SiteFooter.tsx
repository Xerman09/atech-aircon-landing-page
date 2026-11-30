import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, Snowflake } from "lucide-react";
import { legalLinks, navLinks, siteConfig } from "@/lib/site";

/** Current year in Manila, cached for a day so the footer stays prerenderable. */
async function copyrightYear(): Promise<string> {
  "use cache";
  cacheLife("days");
  return new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "Asia/Manila" }).format(new Date());
}

export async function SiteFooter() {
  const year = await copyrightYear();
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex min-h-11 items-center gap-2 self-start title-3 text-fg">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-on-primary">
              <Snowflake aria-hidden="true" className="size-5" />
            </span>
            ATech Aircon
          </Link>
          <p className="max-w-xs body-6 text-fg-muted">Sales and servicing software for aircon businesses in the Philippines.</p>
          {siteConfig.contactEmail ? (
            <a href={`mailto:${siteConfig.contactEmail}`} className="inline-flex min-h-11 items-center gap-2 self-start body-5 text-accent-strong underline-offset-4 hover:underline">
              <Mail aria-hidden="true" className="size-4" />
              {siteConfig.contactEmail}
            </a>
          ) : null}
        </div>
        <nav aria-label="Product">
          <h2 className="caption-3 text-fg-muted">Product</h2>
          <ul className="mt-2 flex flex-col">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center body-6 text-fg hover:text-accent-strong">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/register" className="inline-flex min-h-11 items-center body-6 text-fg hover:text-accent-strong">
                Register your business
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <h2 className="caption-3 text-fg-muted">Legal</h2>
          <ul className="mt-2 flex flex-col">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center body-6 text-fg hover:text-accent-strong">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto w-full max-w-6xl px-4 py-6 caption-5 text-fg-muted sm:px-6">
          {`© ${year} ATech. All rights reserved.`}
        </p>
      </div>
    </footer>
  );
}
