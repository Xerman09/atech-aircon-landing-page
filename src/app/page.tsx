import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  MapPin,
  Search,
  ShieldCheck,
  Wallet,
  Wrench,
} from "lucide-react";
import { Faq } from "@/components/Faq";
import { HeroPreview } from "@/components/HeroPreview";
import { PricingCards } from "@/components/PricingCards";
import { ButtonLink } from "@/components/ui/ButtonLink";
import {
  faqs,
  features,
  platformGuarantees,
  popularServiceCities,
  serviceShowcases,
  steps,
  supportedUnitTypes,
  trustPoints,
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

      {/* Photo-Led Editorial Hero */}
      <section aria-labelledby="hero-heading" className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
          <div className="flex min-w-0 flex-col items-start gap-5 lg:col-span-6">
            <p className="inline-flex items-center gap-2 caption-3 text-accent-strong">
              <span aria-hidden="true" className="inline-block h-0.5 w-5 rounded bg-accent" />
              Aircon care &amp; field operations
            </p>
            <h1 id="hero-heading" className="heading-1 text-fg">
              Book trusted aircon care. Or run your entire shop here.
            </h1>
            <p className="max-w-xl body-lead text-fg-muted">
              Homeowners find active aircon providers by city and barangay. Servicing shops get a booking storefront, unit PMS history, map pins, peso invoicing and profit reports.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink href="/register" variant="primary">
                Register your business
                <ArrowRight aria-hidden="true" className="size-4" />
              </ButtonLink>
              <ButtonLink href="/providers" variant="secondary">
                <Search aria-hidden="true" className="size-4" />
                Find a provider
              </ButtonLink>
            </div>

            {/* Quick City Directory Links */}
            <div className="w-full rounded-xl border border-border bg-surface-muted p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 caption-5 font-semibold text-fg">
                  <MapPin aria-hidden="true" className="size-3.5 text-accent-strong" />
                  Browse shops by city:
                </span>
                {popularServiceCities.map((city) => (
                  <Link
                    key={city}
                    href={`/providers?city=${encodeURIComponent(city)}`}
                    className="inline-flex min-h-8 items-center rounded-md border border-border bg-surface px-2.5 py-1 caption-5 font-medium text-fg transition-colors duration-200 hover:border-accent hover:text-accent-strong"
                  >
                    {city}
                  </Link>
                ))}
                <Link
                  href="/providers"
                  className="inline-flex min-h-8 items-center gap-1 px-1.5 caption-5 font-semibold text-accent-strong underline-offset-4 hover:underline"
                >
                  All areas
                  <ArrowRight aria-hidden="true" className="size-3" />
                </Link>
              </div>
            </div>

            <ul className="flex w-full flex-col gap-2 pt-1" aria-label="Highlights">
              {trustPoints.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 body-6 text-fg-muted">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <figure className="overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-[0_14px_36px_rgb(15_41_74/0.10)] dark:shadow-none">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-muted">
                <Image
                  src="/images/hero-ac-service.jpg"
                  alt="Aircon technician inspecting a wall-mounted split inverter unit in a sunlit living room"
                  width={1200}
                  height={900}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-2 grid grid-cols-1 gap-2 rounded-xl border border-border bg-surface-muted p-3 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <CalendarCheck aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                  <div className="min-w-0">
                    <p className="caption-5 text-fg-muted">PMS reminders</p>
                    <p className="caption-5 font-semibold text-fg">30d PMS tracking</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                  <div className="min-w-0">
                    <p className="caption-5 text-fg-muted">Field dispatch</p>
                    <p className="caption-5 font-semibold text-fg">OpenStreetMap pins</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                  <div className="min-w-0">
                    <p className="caption-5 text-fg-muted">Collections</p>
                    <p className="caption-5 font-semibold text-fg">Cash, GCash &amp; AR</p>
                  </div>
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Supported AC Unit Coverage Strip */}
      <section aria-label="Supported aircon unit types" className="border-b border-border bg-surface-muted">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <p className="flex items-center gap-2 caption-3 text-fg-muted">
            <Wrench aria-hidden="true" className="size-4 text-accent-strong" />
            Units supported across service logs
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            {supportedUnitTypes.map((unitType) => (
              <li
                key={unitType}
                className="rounded-lg border border-border bg-surface px-3 py-1 caption-5 font-medium text-fg"
              >
                {unitType}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Everyday Aircon Services Showcase (3 Photographic Cards) */}
      <section id="services" aria-labelledby="services-heading" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="caption-3 text-accent-strong">Everyday aircon services</p>
            <h2 id="services-heading" className="mt-1.5 heading-3 text-fg">
              Cleaning, repair and installation tracked cleanly
            </h2>
          </div>
          <Link
            href="/providers"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 body-5 font-semibold text-accent-strong underline-offset-4 hover:underline"
          >
            Find a local shop for your unit
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {serviceShowcases.map((svc) => (
            <li
              key={svc.title}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors duration-200 hover:border-accent/60"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-surface-muted">
                <Image
                  src={`/images/service-${svc.id}.jpg`}
                  alt={svc.alt}
                  width={960}
                  height={600}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                <p className="caption-3 text-accent-strong">{svc.subtitle}</p>
                <h3 className="title-2 font-semibold text-fg">{svc.title}</h3>
                <ul className="mt-1 flex flex-1 flex-col gap-2.5 border-t border-border pt-3">
                  {svc.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 body-6 text-fg-muted">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-strong" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/providers"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 self-start body-6 font-semibold text-accent-strong underline-offset-4 hover:underline"
                >
                  Browse local providers
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Dual Audience Split */}
      <section aria-labelledby="paths-heading" className="border-y border-border bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-18">
          <h2 id="paths-heading" className="sr-only">
            Choose how you use ATech Aircon
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-7 sm:p-8">
              <div className="flex flex-col gap-3">
                <p className="caption-3 text-accent-strong">For homeowners &amp; offices</p>
                <h3 className="heading-4 text-fg">Need aircon cleaning or repair today?</h3>
                <p className="body-3 text-fg-muted">
                  Filter active local providers by city and barangay, review their published rates and coverage areas, and submit a booking request without creating an account.
                </p>
                <ul className="mt-1 flex flex-col gap-2">
                  <li className="flex items-center gap-2 body-6 text-fg-muted">
                    <Check aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                    Search by city and barangay across the Philippines
                  </li>
                  <li className="flex items-center gap-2 body-6 text-fg-muted">
                    <Check aria-hidden="true" className="size-4 shrink-0 text-accent-strong" />
                    Explicit RA 10173 consent on every inquiry form
                  </li>
                </ul>
              </div>
              <ButtonLink href="/providers" variant="secondary" className="self-start">
                <Search aria-hidden="true" className="size-4" />
                Search local providers
              </ButtonLink>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-2xl bg-primary p-7 text-on-primary sm:p-8">
              <div className="flex flex-col gap-3">
                <p className="caption-3 text-accent">For aircon businesses &amp; techs</p>
                <h3 className="heading-4">Run every job from lead to Net Profit</h3>
                <p className="body-3 opacity-90">
                  Launch your branded booking page, save GPS customer pins, track AC units and PMS reminders, issue peso invoices, log expenses and check Cash vs. Accrual profit.
                </p>
                <ul className="mt-1 flex flex-col gap-2 opacity-90">
                  <li className="flex items-center gap-2 body-6">
                    <Check aria-hidden="true" className="size-4 shrink-0 text-accent" />
                    1-click lead conversion with OpenStreetMap directions
                  </li>
                  <li className="flex items-center gap-2 body-6">
                    <Check aria-hidden="true" className="size-4 shrink-0 text-accent" />
                    AR aging brackets and partial GCash or cash payment posting
                  </li>
                </ul>
              </div>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg bg-surface px-4 py-2 button-md text-fg transition-colors duration-200 ease-base hover:bg-surface-muted"
              >
                Register your business
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Shop Workspace Walkthrough + 3 Steps + 9 Built-in Modules */}
      <section id="features" aria-labelledby="workspace-heading" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-6">
            <div>
              <p className="caption-3 text-accent-strong">Inside the shop workspace</p>
              <h2 id="workspace-heading" className="mt-1.5 heading-3 text-fg">
                From web inquiry to paid receipt without retyping
              </h2>
              <p className="mt-3 body-3 text-fg-muted">
                Every stage updates the next automatically — your office staff and field technicians always read from the same live record.
              </p>
            </div>

            <ol className="flex flex-col gap-3">
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  className="flex items-start gap-4 rounded-xl border border-border bg-surface p-4"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary title-4 font-semibold text-on-primary tabular-nums">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="body-1 text-fg">{s.title}</h3>
                    <p className="mt-0.5 body-6 text-fg-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <HeroPreview />
          </div>
        </div>

        {/* Complete 9-Module Matrix */}
        <div className="mt-14 border-t border-border pt-12">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="caption-3 text-accent-strong">Built-in shop tools</p>
              <h3 className="mt-1 heading-4 text-fg">Nine connected modules in every tenant account</h3>
            </div>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center gap-1.5 body-5 font-semibold text-accent-strong underline-offset-4 hover:underline"
            >
              Create your shop workspace
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, pillar, title, body }) => (
              <li
                key={title}
                className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-surface-muted text-accent-strong">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="rounded-md bg-surface-muted px-2 py-0.5 caption-5 font-medium text-fg-muted">
                    {pillar}
                  </span>
                </div>
                <h4 className="title-3 font-semibold text-fg">{title}</h4>
                <p className="body-6 text-fg-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Security & Compliance + Plans */}
      <section aria-labelledby="pricing-heading" className="border-y border-border bg-surface-muted">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <div className="grid gap-4 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
            {platformGuarantees.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-accent-strong">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="body-5 font-semibold text-fg">{title}</p>
                  <p className="mt-0.5 caption-5 text-fg-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 max-w-2xl">
            <p className="caption-3 text-accent-strong">Plans</p>
            <h2 id="pricing-heading" className="mt-1.5 heading-3 text-fg">
              Start small, add financial reports as you grow
            </h2>
          </div>
          <div className="mt-8">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-col gap-4">
          <h2 id="faq-heading" className="heading-3 text-fg">
            Frequently asked questions
          </h2>
          <Faq items={faqs} />
        </div>
      </section>

      {/* Final CTA */}
      <section aria-labelledby="final-heading" className="border-t border-border bg-surface">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6 md:py-20">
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
        </div>
      </section>
    </>
  );
}
