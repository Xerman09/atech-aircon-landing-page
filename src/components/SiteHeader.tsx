"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Snowflake } from "lucide-react";
import { navLinks } from "@/lib/site";
import { buttonClasses } from "./ui/ButtonLink";
import { ThemeToggle } from "./ThemeToggle";

function isActive(pathname: string, href: string): boolean {
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the menu on route change.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="hidden border-b border-border/20 bg-primary text-on-primary sm:block">
        <div className="mx-auto flex h-9 w-full max-w-6xl items-center justify-between px-4 caption-5 sm:px-6">
          <p className="opacity-90">
            ATech Aircon Philippines • Servicing Directory &amp; Shop Workspace
          </p>
          <p className="opacity-85">
            RA 10173 Privacy Ready • Asia/Manila • PHP Peso Billing
          </p>
        </div>
      </div>
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-lg title-3 font-bold text-fg" aria-label="ATech Aircon home">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Snowflake aria-hidden="true" className="size-4 text-accent" />
          </span>
          <span className="whitespace-nowrap">ATech Aircon</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-lg px-3.5 title-4 transition-colors duration-200 ease-base hover:bg-surface-muted ${active ? "text-accent-strong" : "text-fg-muted hover:text-fg"}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle className="shrink-0" />
          <Link href="/register" className={buttonClasses("primary", "sm", "max-sm:hidden")}>
            Register your business
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-fg hover:bg-surface-muted md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-4 w-5">
              <span className={`absolute left-0 block h-0.5 w-5 rounded bg-current transition-transform duration-500 ease-base ${open ? "top-[7px] rotate-45" : "top-0"}`} />
              <span className={`absolute top-[7px] left-0 block h-0.5 w-5 rounded bg-current transition-opacity duration-300 ease-base ${open ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 block h-0.5 w-5 rounded bg-current transition-transform duration-500 ease-base ${open ? "top-[7px] -rotate-45" : "top-[14px]"}`} />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-0 top-0 -z-10 bg-[color-mix(in_oklab,var(--canvas)_94%,transparent)] px-4 pt-24 pb-8 backdrop-blur-xl md:hidden"
      >
        <ul className="flex flex-col gap-2">
          {[...navLinks, { href: "/register", label: "Register your business" }].map((link, i) => (
            <li
              key={link.href}
              className="motion-safe:animate-[menu-in_500ms_var(--ease-base)_both]"
              style={{ animationDelay: `${Math.min(i * 60, 340)}ms` }}
            >
              <Link
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className="flex min-h-12 items-center rounded-lg px-3 heading-6 text-fg hover:bg-surface-muted aria-[current=page]:text-accent-strong"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
