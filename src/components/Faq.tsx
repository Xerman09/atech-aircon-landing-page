import { ChevronDown } from "lucide-react";

/** Native <details> accordion: keyboard accessible without JS, plain Q&A text for search engines. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
      {items.map((item) => (
        <details key={item.q} className="group px-4 sm:px-6">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 title-2 text-fg [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-fg-muted transition-transform duration-500 ease-base group-open:rotate-180" />
          </summary>
          <p className="max-w-prose pb-4 body-3 text-fg-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
