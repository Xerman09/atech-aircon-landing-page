import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Globe, Search, ShieldCheck, Snowflake } from "lucide-react";
import { Faq } from "@/components/Faq";
import { HeroPreview } from "@/components/HeroPreview";
import { PricingCards } from "@/components/PricingCards";
import { Reveal } from "@/components/Reveal";
import { TaglineReveal } from "@/components/TaglineReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import {
  benefits,
  faqs,
  features,
  platformGuarantees,
  roleHighlights,
  steps,
  tagline,
  trustPoints,
  workflowStages,
} from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "ATech Aircon | Run your aircon business from booking to payment" },
  alternates: { canonical: "/" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Hero with subtle bounded grid backdrop */}
      <section aria-labelledby="hero-heading" className="relative overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(60% 60% at 70% 20%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 70%), linear-gradient(to right, color-mix(in oklab, var(--border) 65%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--border) 65%, transparent) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 48px 48px, 48px 48px",
            maskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
          }}
        />
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-32 pb-16 sm:px-6 md:pt-40 lg:grid-cols-2 lg:pb-24">
          <div className="flex flex-col items-start gap-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 caption-1 text-fg-muted">
              <Snowflake aria-hidden="true" className="size-3.5 text-accent" />
              For aircon sales and service businesses in the Philippines
            </p>
            <h1 id="hero-heading" className="max-w-[680px] heading-1 hero-gradient-text [text-wrap:initial]">
              <span className="block">Run your </span>
              <span className="block">aircon business </span>
              <span className="block">from booking </span>
              <span className="block">to net profit</span>
            </h1>
            <p className="max-w-[680px] body-lead text-fg-muted">
              Accept web bookings with built in privacy consent, geotag customers on OpenStreetMap, track every unit&apos;s PMS schedule, issue peso invoices, record partial payments and read clear profit reports.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/register" variant="primary">
                Register your business
                <ArrowRight aria-hidden="true" className="size-4" />
              </ButtonLink>
              <ButtonLink href="/providers" variant="secondary">
                <Search aria-hidden="true" className="size-4" />
                Find a provider
              </ButtonLink>
            </div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 caption-5 text-fg-muted">
              <Globe aria-hidden="true" className="size-3.5 shrink-0 text-accent" />
              <span>Your dedicated page:</span>
              <code className="font-mono font-medium text-accent-strong">yourshop.aircon.atech.com</code>
            </div>
            <ul className="flex flex-col gap-2" aria-label="Highlights">
              {trustPoints.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2 body-6 text-fg-muted">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <HeroPreview />
        </div>
      </section>

      {/* Connected End-to-End Lifecycle */}
      <section aria-labelledby="lifecycle-heading" className="border-y border-border bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16">
          <Reveal className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="caption-3 text-accent-strong">One connected workflow</p>
              <h2 id="lifecycle-heading" className="mt-1 heading-5 text-fg">
                Every stage feeds the next with zero retyping
              </h2>
            </div>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center gap-1.5 body-5 text-accent-strong underline-offset-4 hover:underline"
            >
              Claim your shop workspace
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Reveal>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {workflowStages.map(({ step, icon: Icon, title, detail }) => (
              <li
                key={step}
                className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface-muted p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-surface text-accent">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="caption-3 text-fg-muted tabular-nums">{step}</span>
                </div>
                <h3 className="body-1 text-fg">{title}</h3>
                <p className="caption-5 text-fg-muted">{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Problem to solution */}
      <section aria-labelledby="problem-heading" className="bg-surface-muted">
        <Reveal className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <p className="caption-3 text-fg-muted">Without ATech Aircon</p>
            <h2 id="problem-heading" className="heading-4 text-fg">
              Bookings in chat, unit history in notebooks, balances in your head
            </h2>
            <p className="body-6 text-fg-muted">
              When leads sit in Messenger threads, technician notes live on paper job orders and collections live in separate spreadsheets, cleaning reminders get missed and unpaid balances slip through.
            </p>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-accent/40 bg-surface p-6 sm:p-8">
            <div className="flex flex-col gap-4">
              <p className="caption-3 text-accent-strong">With one tenant workspace</p>
              <h3 className="heading-4 text-fg">
                Bookings, units, invoices and collections linked in one place
              </h3>
              <p className="body-6 text-fg-muted">
                Every customer profile carries its map pin, AC unit registry, PMS dates, peso bills, partial payments and supplier receipts in one shared record for your office and field team.
              </p>
            </div>
            <Link
              href="#features"
              className="inline-flex min-h-11 items-center gap-1.5 self-start body-5 text-accent-strong underline-offset-4 hover:underline"
            >
              See all 9 built in modules
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Full Platform Features (9 modules) */}
      <section id="features" aria-labelledby="features-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="flex max-w-[680px] flex-col gap-4">
          <p className="caption-3 text-accent-strong">Platform capabilities</p>
          <h2 id="features-heading" className="heading-3 text-fg">
            Everything an aircon team needs from dispatch to P&amp;L
          </h2>
          <p className="body-3 text-fg-muted">
            Built step by step for aircon installation, cleaning, freon charging and unit sales.
          </p>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, pillar, title, body }) => (
            <li key={title}>
              <Reveal className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-muted text-accent">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 caption-5 font-medium text-fg-muted">
                    {pillar}
                  </span>
                </div>
                <h3 className="title-2 text-fg">{title}</h3>
                <p className="body-6 text-fg-muted">{body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Role-Specific Highlights */}
      <section aria-labelledby="roles-heading" className="bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="flex max-w-[680px] flex-col gap-4">
            <p className="caption-3 text-accent-strong">Built for your whole operation</p>
            <h2 id="roles-heading" className="heading-3 text-fg">
              Clear screens for owners, technicians and customers
            </h2>
          </Reveal>
          <ul className="mt-12 grid gap-4 lg:grid-cols-3">
            {roleHighlights.map(({ icon: Icon, role, headline, points }) => (
              <li key={role}>
                <Reveal className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-surface p-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
                      <Icon aria-hidden="true" className="size-5 text-accent" />
                    </span>
                    <span className="caption-3 text-accent-strong">{role}</span>
                  </div>
                  <h3 className="title-2 text-fg">{headline}</h3>
                  <ul className="flex flex-col gap-3 border-t border-border pt-4">
                    {points.map((point) => (
                      <li key={point} className="flex items-start gap-2 body-6 text-fg-muted">
                        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tagline reveal */}
      <section aria-label="Our promise" className="px-4 py-24 sm:px-6 md:py-32">
        <TaglineReveal
          text={tagline}
          lines={[
            "Every unit, every visit",
            "and every peso owed, kept in one place",
            "your whole team can trust.",
          ]}
        />
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="flex max-w-[680px] flex-col gap-4">
            <p className="caption-3 text-accent-strong">How it works</p>
            <h2 id="how-heading" className="heading-3 text-fg">
              Set up once, then run every job from it
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Reveal className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary title-3 text-on-primary tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="title-2 text-fg">{s.title}</h3>
                  <p className="body-6 text-fg-muted">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Outcomes + Platform Security & Privacy Guarantees */}
      <section aria-labelledby="outcomes-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="grid gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <p className="caption-3 text-accent-strong">What changes</p>
            <h2 id="outcomes-heading" className="heading-3 text-fg">
              Fewer missed jobs, clearer collections
            </h2>
            <p className="body-3 text-fg-muted">
              Reports read straight from your invoices, payments and expenses, so the numbers match what happened in the field.
            </p>
          </div>
          <ul className="flex flex-col gap-6">
            {benefits.map((b) => (
              <li key={b.title} className="flex flex-col gap-1">
                <p className="body-1 text-fg">{b.title}</p>
                <p className="body-6 text-fg-muted">{b.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-16 border-t border-border pt-12">
          <p className="caption-3 text-accent-strong">Security and privacy</p>
          <h3 className="mt-2 heading-5 text-fg">Built for multi tenant separation and RA 10173</h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {platformGuarantees.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-5">
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-surface-muted text-accent">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <p className="body-1 text-fg">{title}</p>
                <p className="caption-5 text-fg-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pricing teaser */}
      <section aria-labelledby="pricing-heading" className="bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="flex max-w-[680px] flex-col gap-4">
            <p className="caption-3 text-accent-strong">Plans</p>
            <h2 id="pricing-heading" className="heading-3 text-fg">
              Start small, add reports as you grow
            </h2>
          </Reveal>
          <div className="mt-12">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* Directory teaser */}
      <section aria-labelledby="directory-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="flex flex-col items-start gap-6 rounded-3xl bg-primary p-8 text-on-primary sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-xl flex-col gap-3">
            <h2 id="directory-heading" className="heading-4">
              Looking for an aircon technician?
            </h2>
            <p className="body-3 opacity-90">
              Search listed businesses by city and barangay, then book straight from their page.
            </p>
          </div>
          <Link
            href="/providers"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-surface px-4 py-2 button-md text-fg transition-colors duration-300 ease-base hover:bg-surface-muted active:scale-[0.98]"
          >
            <Search aria-hidden="true" className="size-4" />
            Find a provider
          </Link>
        </Reveal>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6 md:pb-24">
        <Reveal className="flex flex-col gap-4">
          <h2 id="faq-heading" className="heading-3 text-fg">
            Questions
          </h2>
          <Faq items={faqs} />
        </Reveal>
      </section>

      {/* Final CTA with risk reversal */}
      <section aria-labelledby="final-heading" className="border-t border-border bg-surface">
        <Reveal className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 md:py-24">
          <h2 id="final-heading" className="heading-3 text-fg">
            Put your next booking
            <br />
            on a page you own
          </h2>
          <p className="max-w-xl body-3 text-fg-muted">
            Your records stay yours. You can request a full export or deletion of your business data at any time.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/register" variant="primary">
              Register your business
              <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <ButtonLink href="/providers" variant="secondary">
              Browse directory
            </ButtonLink>
          </div>
          <p className="flex items-center gap-2 caption-1 text-fg-muted">
            <ShieldCheck aria-hidden="true" className="size-4 text-accent" />
            Data handled under the Philippine Data Privacy Act of 2012
          </p>
        </Reveal>
      </section>
    </>
  );
}
