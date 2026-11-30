import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { Faq } from "@/components/Faq";
import { HeroPreview } from "@/components/HeroPreview";
import { PricingCards } from "@/components/PricingCards";
import { Reveal } from "@/components/Reveal";
import { TaglineReveal } from "@/components/TaglineReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { benefits, faqs, features, steps, tagline, trustPoints } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "ATech Aircon | Run your aircon business from booking to payment" },
  alternates: { canonical: "/" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <section aria-labelledby="hero-heading" className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-32 pb-16 sm:px-6 md:pt-40 lg:grid-cols-2 lg:pb-24">
        <div className="flex flex-col items-start gap-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 caption-1 text-fg-muted">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
            For aircon sales and service businesses in the Philippines
          </p>
          <h1 id="hero-heading" className="max-w-[680px] heading-1 hero-gradient-text [text-wrap:initial]">
            <span className="block">Run your</span>
            <span className="block">aircon business</span>
            <span className="block">from booking</span>
            <span className="block">to payment</span>
          </h1>
          <p className="max-w-[680px] body-lead text-fg-muted">
            Take bookings online, keep every unit&apos;s service history, bill in pesos and see who still owes you. One account for your whole team.
          </p>
          <ButtonLink href="/register" variant="primary">
            Register your business
            <ArrowRight aria-hidden="true" className="size-4" />
          </ButtonLink>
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
      </section>

      {/* Problem to solution */}
      <section aria-labelledby="problem-heading" className="bg-surface-muted">
        <Reveal className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div className="flex flex-col gap-4">
            <p className="caption-3 text-accent-strong">The problem</p>
            <h2 id="problem-heading" className="heading-4 text-fg">
              Bookings in chat, history in notebooks, balances in your head
            </h2>
          </div>
          <div className="flex flex-col gap-4 body-3 text-fg-muted">
            <p>Most aircon shops juggle Messenger threads for bookings, paper job orders for services and a spreadsheet for collections. Details get lost between the three, and nobody knows which units are due for cleaning.</p>
            <p className="text-fg">ATech Aircon puts inquiries, customers, units, services, invoices and payments in one connected record, so the next step is always on screen.</p>
          </div>
        </Reveal>
      </section>

      {/* Features */}
      <section id="features" aria-labelledby="features-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="flex max-w-[680px] flex-col gap-4">
          <p className="caption-3 text-accent-strong">Features</p>
          <h2 id="features-heading" className="heading-3 text-fg">
            Everything a service visit touches, in one account
          </h2>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <li key={title}>
              <Reveal className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-muted text-accent">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="title-2 text-fg">{title}</h3>
                <p className="body-6 text-fg-muted">{body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Tagline reveal */}
      <section aria-label="Our promise" className="px-4 py-24 sm:px-6 md:py-32">
        <TaglineReveal text={tagline} lines={["Every unit, every visit", "and every peso owed, kept in one place", "your whole team can trust."]} />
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
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary title-3 text-on-primary tabular-nums">{i + 1}</span>
                  <h3 className="title-2 text-fg">{s.title}</h3>
                  <p className="body-6 text-fg-muted">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Outcomes */}
      <section aria-labelledby="outcomes-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="grid gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <p className="caption-3 text-accent-strong">What changes</p>
            <h2 id="outcomes-heading" className="heading-3 text-fg">
              Fewer missed jobs, clearer collections
            </h2>
            <p className="body-3 text-fg-muted">Reports read straight from your invoices, payments and expenses, so the numbers match what happened in the field.</p>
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
            <p className="body-3 opacity-90">Search listed businesses by city and barangay, then book straight from their page.</p>
          </div>
          <Link
            href="/providers"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-surface px-3 py-2 button-md text-fg transition-colors duration-300 ease-base hover:bg-surface-muted active:scale-[0.98]"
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
          <p className="max-w-xl body-3 text-fg-muted">Your records stay yours. You can request a full export or deletion of your business data at any time.</p>
          <ButtonLink href="/register" variant="primary">
            Register your business
            <ArrowRight aria-hidden="true" className="size-4" />
          </ButtonLink>
          <p className="flex items-center gap-2 caption-1 text-fg-muted">
            <ShieldCheck aria-hidden="true" className="size-4 text-accent" />
            Data handled under the Philippine Data Privacy Act of 2012
          </p>
        </Reveal>
      </section>
    </>
  );
}
