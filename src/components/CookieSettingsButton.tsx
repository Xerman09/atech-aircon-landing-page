"use client";

import { Settings2 } from "lucide-react";
import { resetConsent } from "./CookieBanner";
import { buttonClasses } from "./ui/ButtonLink";

export function CookieSettingsButton() {
  return (
    <button type="button" onClick={resetConsent} className={buttonClasses("secondary", "md")}>
      <Settings2 aria-hidden="true" className="size-4" />
      Open cookie settings
    </button>
  );
}
