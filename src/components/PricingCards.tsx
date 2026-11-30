import { Check, Info } from "lucide-react";
import Link from "next/link";
import { plans, pricingNotice, type Plan } from "@/lib/content";
import { formatMoney } from "@/lib/format";
import { buttonClasses } from "./ui/ButtonLink";

export function priceLabel(plan: Plan): string {
  return plan.price === null ? "Price to be announced" : `${formatMoney(plan.price)} / month`;
}

export function PricingCards() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <li key={plan.id} className={`flex flex-col gap-6 rounded-2xl border bg-surface p-6 ${plan.highlighted ? "border-accent" : "border-border"}`}>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="heading-6 text-fg">{plan.name}</h3>
                {plan.highlighted && <span className="rounded-md border border-accent px-2 py-0.5 caption-3 text-accent-strong">Most complete</span>}
              </div>
              <p className="body-6 text-fg-muted">{plan.audience}</p>
            </div>
            <p className={plan.price === null ? "title-2 text-fg-muted" : "heading-5 text-fg tabular-nums"}>{priceLabel(plan)}</p>
            <ul className="flex flex-col gap-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 body-6 text-fg">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href={`/register?plan=${plan.id}`} className={buttonClasses(plan.highlighted ? "primary" : "secondary", "md", "mt-auto")}>
              Register with {plan.name}
            </Link>
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2 rounded-xl border border-border bg-surface p-4 body-6 text-fg-muted">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
        {pricingNotice}
      </p>
    </div>
  );
}
