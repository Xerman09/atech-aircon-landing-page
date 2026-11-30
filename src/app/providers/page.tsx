import type { Metadata } from "next";
import { Suspense } from "react";
import { ProviderDirectory } from "@/components/ProviderDirectory";

export const metadata: Metadata = {
  title: "Find an aircon provider",
  description: "Search aircon cleaning, repair and installation businesses by city and barangay, then book from their page.",
  alternates: { canonical: "/providers" },
};

export default function ProvidersPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-32 pb-24 sm:px-6 md:pt-40">
      <header className="flex max-w-[680px] flex-col gap-4">
        <p className="caption-3 text-accent-strong">Provider directory</p>
        <h1 className="heading-2 text-fg">Find an aircon provider near you</h1>
        <p className="body-lead text-fg-muted">Search active businesses by name, city or barangay. Each listing links to the business&apos;s own booking page.</p>
      </header>
      <div className="mt-12">
        <Suspense fallback={<div className="skeleton h-40 rounded-2xl" aria-hidden="true" />}>
          <ProviderDirectory />
        </Suspense>
      </div>
    </div>
  );
}
