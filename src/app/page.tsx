import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Search, ShieldCheck, Wrench } from "lucide-react";
import { Faq } from "@/components/Faq";
import { HeroPreview } from "@/components/HeroPreview";
import { PricingCards } from "@/components/PricingCards";
import { Reveal } from "@/components/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import {
  benefits,
  faqs,
  features,
  platformGuarantees,
  roleHighlights,
  serviceShowcases,
  steps,
  supportedUnitTypes,
  trustPoints,
  workflowStages,
} from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "ATech Aircon | Aircon Servicing Directory & Shop Operations Platform" },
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

      {/* Photo-led Hero */}
      <section aria-labelledby="hero-heading" className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-6">
            <p className="caption-3 text-accent-strong">
              Aircon servicing directory &amp; shop software • Philippines
            </p>
            <h1 id="hero-heading" className="heading-1 text-fg">
              Book trusted aircon care. Or run your entire shop here.
            </h1>
            <p className="max-w-xl body-lead text-fg-muted">
              Homeowners find active aircon teams by city and barangay. Shop owners get a booking storefront, unit PMS history, map dispatch, peso invoicing and profit reports in one place.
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
            <ul className="flex flex-col gap-2.5 border-t border-border pt-5 w-full" aria-label="Highlights">
              {trustPoints.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 body-6 text-fg-muted">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <figure className="overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-[0_8px_28px_rgb(15_41_74/0.10)] dark:shadow-none">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <Image
                  src="/images/hero-ac-service.jpg"
                  alt="Aircon technician inspecting a wall-mounted split inverter unit in a sunlit living room"
                  width={1200}
                  height={900}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-5 py-3.5 caption-5 text-fg-muted">
                <span className="font-semibold text-fg">
                  Cleaning • Repair • Freon Check • Installation
                </span>
                <span>Dedicated shop links: yourshop.aircon.atech.com</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Supported AC Unit Coverage Strip */}
      <section aria-label="Supported aircon unit types" className="border-b border-border bg-surface-muted">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <p className="flex items-center gap-2 caption-3 text-fg-muted">
            <Wrench aria-hidden="true" className="size-4 text-accent-strong" />
            Units supported across service logs
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            {supportedUnitTypes.map((unitType) => (
              <li
                key={unitType}
                className="rounded-lg border border-border bg-surface px-3 py-1.5 caption-5 font-medium text-fg"
              >
                {unitType}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Everyday Aircon Services Showcase (Photography-led) */}
      <section id="services" aria-labelledby="services-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="caption-3 text-accent-strong">What aircon teams deliver</p>
            <h2 id="services-heading" className="mt-1.5 heading-3 text-fg">
              Every cleaning, repair and unit install tracked cleanly
            </h2>
          </div>
          <Link
            href="/providers"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 body-5 text-accent-strong underline-offset-4 hover:underline"
          >
            Browse providers near you
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Reveal>

        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {serviceShowcases.map((svc) => (
            <li key={svc.title}>
              <Reveal className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                  <Image
                    src={`/images/service-${svc.id}.jpg`}
                    alt={svc.alt}
                    width={960}
                    height={720}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <p className="caption-3 text-accent-strong">{svc.subtitle}</p>
                  <h3 className="title-2 text-fg">{svc.title}</h3>
                  <ul className="mt-1 flex flex-col gap-2.5 border-t border-border pt-3">
                    {svc.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 body-6 text-fg-muted">
                        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-strong" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Dual Audience Split: Homeowners vs Aircon Shops */}
      <section aria-labelledby="paths-heading" className="border-y border-border bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <h2 id="paths-heading" className="sr-only">
            Choose how you use ATech Aircon
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-8">
              <div className="flex flex-col gap-3">
                <p className="caption-3 text-accent-strong">For homeowners and offices</p>
                <h3 className="heading-4 text-fg">Looking for an aircon technician today?</h3>
                <p className="body-3 text-fg-muted">
                  Filter active local providers by city and barangay, view their published cleaning and repair rates, and send a booking inquiry without creating an account.
                </p>
              </div>
              <ButtonLink href="/providers" variant="secondary" className="self-start">
                <Search aria-hidden="true" className="size-4" />
                Search local providers
              </ButtonLink>
            </Reveal>

            <Reveal className="flex flex-col justify-between gap-6 rounded-2xl bg-primary p-8 text-on-primary">
              <div className="flex flex-col gap-3">
                <p className="caption-3 text-accent">For aircon businesses and techs</p>
                <h3 className="heading-4">Stop juggling chats, notebooks and spreadsheets</h3>
                <p className="body-3 opacity-90">
                  Launch your public storefront, save customer map pins, track AC units and 30 day PMS schedules, issue peso invoices, log expenses and check live AR &amp; Net Profit.
                </p>
              </div>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg bg-surface px-4 py-2 button-md text-fg transition-colors duration-200 ease-base hover:bg-surface-muted"
              >
                Register your business
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Inside the Workspace: 6-Stage Flow + Interactive Walkthrough */}
      <section id="features" aria-labelledby="workspace-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <Reveal className="flex min-w-0 flex-col gap-6 lg:col-span-6">
            <div>
              <p className="caption-3 text-accent-strong">Built for daily operations</p>
              <h2 id="workspace-heading" className="mt-1.5 heading-3 text-fg">
                From web inquiry to paid receipt without retyping
              </h2>
              <p className="mt-3 body-3 text-fg-muted">
                Inspect how the shop workspace connects customer bookings, technician visits, invoicing and profit statements.
              </p>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {workflowStages.map(({ step, icon: Icon, title, detail }) => (
                <li
                  key={step}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg bg-surface-muted text-accent-strong">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="caption-3 text-fg-muted tabular-nums">{step}</span>
                  </div>
                  <h3 className="body-1 text-fg">{title}</h3>
                  <p className="caption-5 text-fg-muted">{detail}</p>
                </li>
              ))}
            </ol>
          </Reveal>

          <div className="min-w-0 lg:col-span-6">
            <HeroPreview />
          </div>
        </div>

        {/* Complete 9-Module Capabilities Matrix */}
        <div className="mt-16 border-t border-border pt-14">
          <div className="max-w-2xl">
            <p className="caption-3 text-accent-strong">Complete feature set</p>
            <h3 className="mt-1.5 heading-4 text-fg">Nine connected modules inside every workspace</h3>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, pillar, title, body }) => (
              <li
                key={title}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-surface-muted text-accent-strong">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="caption-5 font-medium text-fg-muted">{pillar}</span>
                </div>
                <h4 className="title-3 font-semibold text-fg">{title}</h4>
                <p className="body-6 text-fg-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Role-Specific Value */}
      <section aria-labelledby="roles-heading" className="border-y border-border bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="max-w-2xl">
            <p className="caption-3 text-accent-strong">Built for the whole team</p>
            <h2 id="roles-heading" className="mt-1.5 heading-3 text-fg">
              Clear screens for owners, technicians and customers
            </h2>
          </Reveal>
          <ul className="mt-10 grid gap-5 lg:grid-cols-3">
            {roleHighlights.map(({ icon: Icon, role, headline, points }) => (
              <li key={role} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
                    <Icon aria-hidden="true" className="size-5 text-accent" />
                  </span>
                  <span className="caption-3 text-accent-strong">{role}</span>
                </div>
                <h3 className="title-2 text-fg">{headline}</h3>
                <ul className="flex flex-col gap-2.5 border-t border-border pt-4">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2 body-6 text-fg-muted">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-strong" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How Setup Works + Outcomes + RA 10173 Guarantees */}
      <section aria-labelledby="how-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="max-w-2xl">
          <p className="caption-3 text-accent-strong">Getting started</p>
          <h2 id="how-heading" className="mt-1.5 heading-3 text-fg">
            Set up once, then run every service call from it
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary title-3 text-on-primary tabular-nums">
                {i + 1}
              </span>
              <h3 className="title-2 text-fg">{s.title}</h3>
              <p className="body-6 text-fg-muted">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-10 border-t border-border pt-14 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p className="caption-3 text-accent-strong">What changes</p>
            <h3 className="heading-4 text-fg">Fewer missed PMS visits, clearer collections</h3>
            <p className="body-3 text-fg-muted">
              Reports read straight from your invoices, payments and expenses, so your figures match what happened in the field.
            </p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {benefits.map((b) => (
              <li key={b.title} className="flex flex-col gap-1">
                <p className="body-1 text-fg">{b.title}</p>
                <p className="body-6 text-fg-muted">{b.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14 border-t border-border pt-12">
          <p className="caption-3 text-accent-strong">Security &amp; Philippine compliance</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {platformGuarantees.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-surface-muted text-accent-strong">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <p className="body-1 text-fg">{title}</p>
                <p className="caption-5 text-fg-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Plans */}
      <section aria-labelledby="pricing-heading" className="border-y border-border bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="max-w-2xl">
            <p className="caption-3 text-accent-strong">Plans</p>
            <h2 id="pricing-heading" className="mt-1.5 heading-3 text-fg">
              Start small, add reports as your team grows
            </h2>
          </Reveal>
          <div className="mt-10">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="flex flex-col gap-4">
          <h2 id="faq-heading" className="heading-3 text-fg">
            Frequently asked questions
          </h2>
          <Faq items={faqs} />
        </Reveal>
      </section>

      {/* Final CTA */}
      <section aria-labelledby="final-heading" className="border-t border-border bg-surface">
        <Reveal className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 md:py-20">
          <h2 id="final-heading" className="heading-3 text-fg">
            Put your next service booking on a page your shop owns
          </h2>
          <p className="max-w-xl body-3 text-fg-muted">
            Your customer records and invoices stay yours. Export or delete your workspace data whenever you choose.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/register" variant="primary">
              Register your business
              <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <ButtonLink href="/providers" variant="secondary">
              Find a provider
            </ButtonLink>
          </div>
          <p className="flex items-center gap-2 caption-1 text-fg-muted">
            <ShieldCheck aria-hidden="true" className="size-4 text-accent-strong" />
            Personal data handled under the Philippine Data Privacy Act of 2012
          </p>
        </Reveal>
      </section>
    </>
  );
}
