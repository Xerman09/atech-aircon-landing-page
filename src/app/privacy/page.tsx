import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ATech Aircon collects, uses, shares and protects personal data under the Philippine Data Privacy Act of 2012 (RA 10173).",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          This policy explains how ATech (&ldquo;we&rdquo;) processes personal data on this website and on the ATech Aircon platform, in line with the Data Privacy Act of 2012 (Republic Act No. 10173), its Implementing Rules and Regulations, and issuances of the National Privacy Commission (NPC).
        </p>
      }
      sections={[
        {
          heading: "Who we are and our roles",
          body: (
            <>
              <p>For accounts of aircon businesses that subscribe to ATech Aircon (&ldquo;tenants&rdquo;) and for visitors of this marketing website, ATech is the personal information controller.</p>
              <p>For the records a tenant keeps about its own customers (for example inquiries, addresses, AC units, service history, invoices and payments), the tenant is the personal information controller and ATech acts as its personal information processor, processing that data only on the tenant&apos;s instructions.</p>
            </>
          ),
        },
        {
          heading: "Data we collect",
          body: (
            <ul className="list-disc pl-6">
              <li>Business account data: business name, page address (slug), contact person, email, phone, address and coverage areas.</li>
              <li>User account data: name, email, role, hashed password, sign in times and the device and IP address used to sign in.</li>
              <li>Customer data entered by tenants or submitted through booking forms: name, phone, email, address, barangay, city, optional map location, AC unit details, service records and billing records.</li>
              <li>Technical data: request identifiers, error logs without request contents, and security events such as failed sign in attempts.</li>
            </ul>
          ),
        },
        {
          heading: "Why we process it and our lawful basis",
          body: (
            <ul className="list-disc pl-6">
              <li>To provide the service under our contract with tenants (accounts, records, invoices, reports).</li>
              <li>To act on booking requests, based on the explicit consent the customer gives on the booking form.</li>
              <li>To keep the platform secure and prevent abuse (rate limiting, audit logs, fraud prevention), as a legitimate interest.</li>
              <li>To comply with legal obligations, including tax and record keeping rules and lawful orders.</li>
            </ul>
          ),
        },
        {
          heading: "Consent",
          body: (
            <p>
              Booking forms never pre tick consent. A request cannot be sent until the customer actively agrees to the stated purpose, and we record the time, consent wording version and IP address as proof. Consent can be withdrawn at any time by contacting the business or us; withdrawal does not affect processing done before it.
            </p>
          ),
        },
        {
          heading: "Sharing",
          body: (
            <>
              <p>A booking request is shared only with the business it was sent to. We do not sell personal data and we do not share it for advertising.</p>
              <p>We use service providers for hosting and infrastructure under written data processing agreements. The registration form uses Cloudflare Turnstile to block automated sign ups, which processes the visitor&apos;s IP address and browser signals. Map tiles are loaded from OpenStreetMap servers when a map is shown, which exposes the viewer&apos;s IP address to the OpenStreetMap Foundation. If you choose &quot;Use my current location&quot; on the registration form, your browser asks your permission, then sends your approximate position (rounded to about 10 metres) to our server, which looks up the matching address through OpenStreetMap Nominatim. The position is used once to fill in the address and is not stored.</p>
            </>
          ),
        },
        {
          heading: "Retention and disposal",
          body: <p>We keep account and business records while the subscription is active and for the period required by law afterwards. Booking inquiries that never become customers are deleted or anonymized after a retention period set by the tenant. Data is disposed of securely so it cannot be recovered.</p>,
        },
        {
          heading: "Security",
          body: <p>We apply organizational, physical and technical measures including encryption in transit (TLS/HTTPS), Argon2id password hashing and SHA-256 hashed access tokens, strict tenant-level separation of each business&apos;s data, role-based access control, rate limiting, and tamper-evident hash-chained audit logs.</p>,
        },
        {
          heading: "Your rights",
          body: (
            <>
              <p>Under RA 10173 you have the right to be informed, to access, to object, to erasure or blocking, to rectification, to data portability, to file a complaint and to damages. Customers of a tenant should first contact that business; we will help the business respond.</p>
              <p>
                You may file a complaint with the National Privacy Commission at{" "}
                <a href="https://privacy.gov.ph" className="text-accent-strong underline underline-offset-4">
                  privacy.gov.ph
                </a>
                .
              </p>
            </>
          ),
        },
        {
          heading: "Personal data breaches",
          body: <p>If a breach is likely to put people at real risk of serious harm, we notify the NPC and affected data subjects within 72 hours of knowing about it, as required by NPC Circular 16 03, and we inform affected tenants without delay.</p>,
        },
        {
          heading: "Cookies",
          body: (
            <p>
              See our{" "}
              <Link href="/cookie-policy" className="text-accent-strong underline underline-offset-4">
                Cookie Policy
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Contact our Data Protection Officer",
          body: (
            <p>
              Send privacy requests and questions to <ContactLine kind="privacy" />.
            </p>
          ),
        },
      ]}
    />
  );
}
