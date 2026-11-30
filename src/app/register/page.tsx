import type { Metadata } from "next";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

// Placeholder until Phase 4 ships self-service registration.
export const metadata: Metadata = {
  title: "Register your business",
  description: "Create an ATech Aircon workspace for your aircon business.",
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-4 pt-40 pb-24 text-center sm:px-6">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-surface-muted text-accent">
        <ClipboardCheck aria-hidden="true" className="size-7" />
      </span>
      <h1 className="heading-4 text-fg">Registration opens soon</h1>
      <p className="body-3 text-fg-muted">
        Self service sign up is being finished. Once it opens you will claim your booking page address, add your details and go straight to your admin login.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <ButtonLink href="/pricing" variant="primary">
          Compare plans
        </ButtonLink>
        <ButtonLink href="/" variant="secondary">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to home
        </ButtonLink>
      </div>
    </div>
  );
}
