import type { Metadata } from "next";
import { Faq } from "@/components/Faq";
import { PricingCards } from "@/components/PricingCards";
import { faqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Compare ATech Aircon plans for aircon sales and service businesses, from solo technicians to multi branch teams.",
  alternates: { canonical: "/pricing" },
};

const pricingFaqs = faqs.filter((f) => /cost|payment|partial|branding|separate/i.test(f.q));

export default function PricingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-32 pb-24 sm:px-6 md:pt-40">
      <header className="flex max-w-[680px] flex-col gap-4">
        <p className="caption-3 text-accent-strong">Pricing</p>
        <h1 className="heading-2 text-fg">Plans for every size of aircon shop</h1>
        <p className="body-lead text-fg-muted">Every plan includes your own booking page and customer records. Higher plans add invoicing, collections and reports.</p>
      </header>
      <div className="mt-12">
        <PricingCards />
      </div>
      <section aria-labelledby="pricing-faq" className="mx-auto mt-24 flex max-w-3xl flex-col gap-4">
        <h2 id="pricing-faq" className="heading-4 text-fg">
          Pricing questions
        </h2>
        <Faq items={pricingFaqs} />
      </section>
    </div>
  );
}
