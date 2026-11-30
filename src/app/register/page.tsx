import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Register your business",
  description: "Create an ATech Aircon workspace for your aircon business and claim your booking page address.",
  alternates: { canonical: "/register" },
};

export default function RegisterPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 pt-32 pb-24 sm:px-6 md:pt-40 lg:grid-cols-[1fr_minmax(0,40rem)]">
      <header className="flex flex-col gap-4 lg:sticky lg:top-32 lg:self-start">
        <p className="caption-3 text-accent-strong">Register</p>
        <h1 className="heading-3 text-fg">Create your aircon business workspace</h1>
        <p className="body-3 text-fg-muted">Claim your booking page address, then sign in to add your services, rates and coverage areas.</p>
        <ul className="mt-2 flex flex-col gap-3">
          {[
            "Your page goes live in the directory after a quick review by ATech.",
            "You can sign in and set up right away while the review is pending.",
            "Your records stay yours. Request an export or deletion any time.",
          ].map((t) => (
            <li key={t} className="flex items-start gap-2 body-6 text-fg-muted">
              <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
              {t}
            </li>
          ))}
        </ul>
      </header>
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-8">
        <Suspense fallback={<div className="skeleton h-[60rem] rounded-xl" aria-hidden="true" />}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
