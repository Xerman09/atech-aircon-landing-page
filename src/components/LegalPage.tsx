import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import { siteConfig } from "@/lib/site";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

/** Shared layout for policy pages: title, last updated date, table of contents, sections. */
export function LegalPage({ title, intro, sections }: { title: string; intro: ReactNode; sections: LegalSection[] }) {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/ /g, "-");
  return (
    <article className="mx-auto w-full max-w-3xl px-4 pt-32 pb-24 sm:px-6">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 body-5 text-accent-strong hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to home
      </Link>
      <header className="mt-6 flex flex-col gap-3">
        <h1 className="heading-3 text-fg">{title}</h1>
        <p className="body-6 text-fg-muted">
          Last updated <time dateTime={siteConfig.legalUpdated}>{formatDate(siteConfig.legalUpdated)}</time>
        </p>
        <div className="body-3 text-fg-muted">{intro}</div>
      </header>
      <nav aria-label="On this page" className="mt-8 rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <h2 className="caption-3 text-fg-muted">On this page</h2>
        <ol className="mt-2 flex list-decimal flex-col pl-6">
          {sections.map((s) => (
            <li key={s.heading} className="body-6">
              <a href={`#${slug(s.heading)}`} className="inline-flex min-h-11 items-center text-accent-strong hover:underline">
                {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="mt-12 flex flex-col gap-12">
        {sections.map((s, i) => (
          <section key={s.heading} id={slug(s.heading)} aria-labelledby={`${slug(s.heading)}-h`} className="flex flex-col gap-4">
            <h2 id={`${slug(s.heading)}-h`} className="heading-6 text-fg">
              {i + 1}. {s.heading}
            </h2>
            <div className="legal-body flex flex-col gap-3 body-3 text-fg">{s.body}</div>
          </section>
        ))}
      </div>
    </article>
  );
}

export function ContactLine({ kind }: { kind: "privacy" | "general" }) {
  const email = kind === "privacy" ? siteConfig.privacyEmail || siteConfig.contactEmail : siteConfig.contactEmail;
  return email ? (
    <a href={`mailto:${email}`} className="text-accent-strong underline underline-offset-4">
      {email}
    </a>
  ) : (
    <span>the contact details published on this page before launch</span>
  );
}
