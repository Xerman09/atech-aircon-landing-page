import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/LegalPage";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "The cookies and browser storage ATech Aircon uses and how to change your choice.",
  alternates: { canonical: "/cookie-policy" },
};

const rows = [
  { name: "atech-theme", type: "Local storage", purpose: "Remembers light or dark theme", duration: "Until you clear it", category: "Essential" },
  { name: "atech-cookie-consent", type: "Local storage", purpose: "Remembers your cookie choice", duration: "Until you clear it", category: "Essential" },
];

export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro={<p>This website uses as little browser storage as possible. We do not use advertising, analytics or tracking cookies, and no third party trackers load on this site.</p>}
      sections={[
        {
          heading: "What we store",
          body: (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[560px] text-left body-6">
                <caption className="sr-only">Browser storage used by this site</caption>
                <thead className="bg-surface-muted">
                  <tr>
                    {["Name", "Type", "Purpose", "Duration", "Category"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 title-4 text-fg">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.name}>
                      <td className="px-4 py-3 font-mono text-fg">{r.name}</td>
                      <td className="px-4 py-3 text-fg-muted">{r.type}</td>
                      <td className="px-4 py-3 text-fg-muted">{r.purpose}</td>
                      <td className="px-4 py-3 text-fg-muted">{r.duration}</td>
                      <td className="px-4 py-3 text-fg-muted">{r.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        },
        { heading: "Signed in areas", body: <p>The tenant admin app keeps a sign in token so you stay signed in. It is essential for that feature and is removed when you sign out.</p> },
        { heading: "Bot protection on sign up", body: <p>The registration form uses Cloudflare Turnstile to block automated sign ups. It runs only on that page, is needed for security, and processes your IP address and browser signals under Cloudflare&apos;s privacy policy. It is not used for advertising.</p> },
        { heading: "Maps", body: <p>Pages that show a map load tiles from OpenStreetMap servers. This sends your IP address to the OpenStreetMap Foundation but does not set tracking cookies from this site.</p> },
        {
          heading: "Changing your choice",
          body: (
            <div className="flex flex-col items-start gap-3">
              <p>You can reopen the cookie banner at any time. If we ever add non essential cookies, they will only load after you accept them.</p>
              <CookieSettingsButton />
            </div>
          ),
        },
        { heading: "Contact", body: <p>Questions about this policy: <ContactLine kind="privacy" />.</p> },
      ]}
    />
  );
}
