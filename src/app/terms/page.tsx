import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply to businesses and users of the ATech Aircon platform.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={<p>These terms govern access to and use of the ATech Aircon platform and website. By creating an account or using the service you agree to them on behalf of yourself and the business you represent.</p>}
      sections={[
        { heading: "The service", body: <p>ATech Aircon provides software for aircon businesses to publish a booking page, manage inquiries, customers, AC units, service history, invoices, payments, expenses and reports. ATech does not perform aircon services, does not process payments and is not a party to agreements between a business and its customers.</p> },
        { heading: "Accounts", body: <p>You must give accurate information, keep your password confidential and be at least 18 years old. You are responsible for activity under your account and for the access you grant to staff. Tell us right away if you suspect unauthorized access.</p> },
        {
          heading: "Your data and customer data",
          body: (
            <p>
              You own the data you put into the platform. You are the personal information controller for your customers&apos; data and must have a lawful basis to collect it. We process it only to provide the service, as described in our{" "}
              <Link href="/privacy" className="text-accent-strong underline underline-offset-4">
                Privacy Policy
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Acceptable use",
          body: (
            <ul className="list-disc pl-6">
              <li>No false listings, fake reviews or misleading prices on your booking page.</li>
              <li>No unlawful content, spam, or attempts to access another business&apos;s data.</li>
              <li>No probing, scanning or overloading the service, and no automated scraping of the directory.</li>
            </ul>
          ),
        },
        {
          heading: "Fees and billing",
          body: (
            <p>
              Paid plans are billed in advance in Philippine pesos at the price shown on the{" "}
              <Link href="/pricing" className="text-accent-strong underline underline-offset-4">
                pricing page
              </Link>{" "}
              when you subscribe, inclusive of applicable taxes as stated there. We give at least 30 days&apos; notice before any price change takes effect for you.
            </p>
          ),
        },
        { heading: "Suspension and termination", body: <p>You may cancel at any time; access continues until the end of the paid period. We may suspend accounts that breach these terms or put the platform or other users at risk, and will tell you why unless the law prevents it. After termination you may request an export of your data within 30 days.</p> },
        { heading: "Availability", body: <p>We work to keep the service available and secure but do not guarantee uninterrupted operation. Planned maintenance will be announced in advance where possible.</p> },
        { heading: "Liability", body: <p>To the extent allowed by Philippine law, ATech is not liable for indirect or consequential losses, and our total liability for any claim is limited to the fees you paid in the 12 months before the claim. Nothing in these terms limits liability that cannot be limited by law.</p> },
        { heading: "Governing law", body: <p>These terms are governed by the laws of the Republic of the Philippines. Disputes will be brought before the proper courts of the Philippines.</p> },
        { heading: "Changes and contact", body: <p>We will post changes on this page and notify account owners of material changes before they apply. Questions: <ContactLine kind="general" />.</p> },
      ]}
    />
  );
}
