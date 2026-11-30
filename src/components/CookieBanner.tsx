"use client";

import Link from "next/link";
import { Cookie } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { buttonClasses } from "./ui/ButtonLink";

export const CONSENT_KEY = "atech-cookie-consent";
export type ConsentChoice = "accepted" | "rejected";

const listeners = new Set<() => void>();

function readConsent(): ConsentChoice | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "accepted" || v === "rejected" ? v : null;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function saveConsent(choice: ConsentChoice): void {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Unavailable storage: the banner hides for this visit only.
  }
  sessionChoice = choice;
  listeners.forEach((l) => l());
}

let sessionChoice: ConsentChoice | null = null;
let reopened = false;

/** Clears the stored choice so the banner shows again (Cookie Policy "Open cookie settings"). */
export function resetConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // ignore
  }
  sessionChoice = null;
  reopened = true;
  listeners.forEach((l) => l());
}

/**
 * Consent banner. The site sets no analytics or advertising cookies today; it only stores the theme and this
 * choice. "Accept" and "Reject" carry equal visual weight (no dark pattern). Non-essential scripts added later
 * must check readConsent() === "accepted" before loading.
 */
export function CookieBanner() {
  const choice = useSyncExternalStore(subscribe, () => sessionChoice ?? (reopened ? null : readConsent()), () => "rejected" as ConsentChoice);
  const [height, setHeight] = useState(0);
  const visible = choice === null;

  useEffect(() => {
    // Reserve space so the banner never covers focused content at the end of the page.
    document.body.style.paddingBottom = visible ? `${height}px` : "";
    return () => {
      document.body.style.paddingBottom = "";
    };
  }, [visible, height]);

  if (!visible) return null;

  return (
    <section
      aria-label="Cookie preferences"
      ref={(el) => {
        if (el && el.offsetHeight + 16 !== height) setHeight(el.offsetHeight + 16);
      }}
      className="fixed inset-x-0 bottom-0 z-50 p-4"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[0_12px_32px_rgb(15_41_74/0.12)] sm:flex-row sm:items-center sm:p-6">
        <Cookie aria-hidden="true" className="hidden size-6 shrink-0 text-accent sm:block" />
        <p className="body-6 text-fg">
          We only use storage that the site needs to work, such as your theme and this choice. We do not use advertising or tracking cookies. Read the{" "}
          <Link href="/cookie-policy" className="text-accent-strong underline underline-offset-4">
            Cookie Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" className={buttonClasses("secondary", "sm", "flex-1 sm:flex-none")} onClick={() => saveConsent("rejected")}>
            Reject non essential
          </button>
          <button type="button" className={buttonClasses("secondary", "sm", "flex-1 sm:flex-none")} onClick={() => saveConsent("accepted")}>
            Accept all
          </button>
        </div>
      </div>
    </section>
  );
}
