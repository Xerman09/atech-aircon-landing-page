import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "When and how ATech Aircon subscription fees are refunded.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      intro={<p>This policy covers subscription fees paid to ATech for the ATech Aircon platform. Payments that customers make to aircon businesses are between the customer and that business; ATech does not collect or refund them.</p>}
      sections={[
        { heading: "Cancelling a subscription", body: <p>You can cancel at any time from your account or by contacting us. Your plan stays active until the end of the period you already paid for, and you will not be charged again.</p> },
        { heading: "When we refund", body: <ul className="list-disc pl-6"><li>You were charged twice or charged after cancelling.</li><li>The service was unavailable for a significant part of the billing period because of a fault on our side.</li><li>A refund is required by Philippine consumer protection law.</li></ul> },
        { heading: "How refunds are paid", body: <p>Approved refunds go back to the original payment method within 30 days of approval. We will confirm the amount and expected date in writing.</p> },
        { heading: "Requesting a refund", body: <p>Email <ContactLine kind="general" /> with your business name, the payment date and the reason. We reply within 5 business days.</p> },
      ]}
    />
  );
}
