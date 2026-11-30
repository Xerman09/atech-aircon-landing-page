import { ArrowLeft, Search, Snowflake } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-4 pt-40 pb-24 text-center sm:px-6">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-on-primary">
        <Snowflake aria-hidden="true" className="size-7" />
      </span>
      <p className="caption-3 text-accent-strong">Error 404</p>
      <h1 className="heading-4 text-fg">This page went out for a service call</h1>
      <p className="body-3 text-fg-muted">The link may be old or mistyped. Head back home or search the provider directory.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <ButtonLink href="/" variant="primary">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to home
        </ButtonLink>
        <ButtonLink href="/providers" variant="secondary">
          <Search aria-hidden="true" className="size-4" />
          Find a provider
        </ButtonLink>
      </div>
    </div>
  );
}
