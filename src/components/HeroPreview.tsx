"use client";

import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  Compass,
  Inbox,
  MapPin,
  Navigation,
  ReceiptText,
  Snowflake,
  Wrench,
} from "lucide-react";
import { useState } from "react";

type PreviewTabId = "dashboard" | "units" | "map" | "finance";

const TABS: { id: PreviewTabId; label: string; icon: typeof CalendarCheck }[] = [
  { id: "dashboard", label: "Dashboard", icon: CalendarCheck },
  { id: "units", label: "Units & PMS", icon: Wrench },
  { id: "map", label: "CRM & Map", icon: MapPin },
  { id: "finance", label: "AR & P&L", icon: BarChart3 },
];

const TODAY_JOBS = [
  { time: "9:00 AM", title: "Split type cleaning, 2 units", place: "Brgy. Malanday, Marikina", tag: "PMS due" },
  { time: "11:30 AM", title: "Window type repair", place: "Brgy. Kapitolyo, Pasig", tag: "Repair" },
  { time: "2:00 PM", title: "Inverter install, 1.5 HP", place: "Brgy. Bagumbayan, Quezon City", tag: "Install" },
];

const SAMPLE_UNITS = [
  {
    brand: "Daikin Split Inverter",
    specs: "1.5 HP • Master Bedroom • SN-DK-998877",
    lastService: "Aug 12, 2026",
    pmsBadge: "PMS due in 7d",
    pmsTone: "warning" as const,
  },
  {
    brand: "Carrier Window Non-Inverter",
    specs: "1.0 HP • Studio Office • SN-CR-441209",
    lastService: "Jun 02, 2026",
    pmsBadge: "Overdue PMS",
    pmsTone: "destructive" as const,
  },
];

const MAP_PINS = [
  { id: "CUST-0041", name: "Ayala Triangle Tower", area: "Makati • 14.5572, 121.0235", units: "4 units", x: "28%", y: "42%" },
  { id: "CUST-0042", name: "Bianca Lim Residence", area: "Kapitolyo, Pasig • 14.5734, 121.0591", units: "2 units", x: "66%", y: "34%" },
  { id: "CUST-0043", name: "Ortigas Dental Clinic", area: "Mandaluyong • 14.5869, 121.0567", units: "3 units", x: "52%", y: "66%" },
];

/**
 * Interactive illustrative walkthrough of the ATech Aircon tenant workspace.
 * Displays sample data across the four primary operational views.
 */
export function HeroPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTabId>("dashboard");

  return (
    <figure className="relative mx-auto w-full min-w-0 max-w-xl">
      <div className="overflow-hidden rounded-3xl border border-border bg-surface p-2 shadow-[0_12px_32px_rgb(15_41_74/0.12)] dark:shadow-none">
        {/* Browser & Tenant URL Chrome */}
        <div className="flex min-w-0 items-center justify-between gap-2 rounded-t-2xl border-b border-border bg-surface px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
              <Snowflake aria-hidden="true" className="size-3.5 text-accent" />
            </span>
            <span className="truncate caption-5 font-medium text-fg-muted">
              yourshop.aircon.atech.com/admin
            </span>
          </div>
          <span className="shrink-0 rounded-full border border-border bg-surface-muted px-2 py-0.5 caption-5 font-medium text-accent-strong">
            Sample workspace
          </span>
        </div>

        {/* Interactive View Switcher */}
        <div
          role="tablist"
          aria-label="ATech Aircon workspace views"
          className="grid grid-cols-2 gap-1.5 border-b border-border bg-surface px-3 py-2 sm:grid-cols-4"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`preview-tab-${id}`}
                aria-selected={selected}
                aria-controls={`preview-panel-${id}`}
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 caption-5 font-semibold transition-colors duration-200 ease-base ${
                  selected
                    ? "bg-primary text-on-primary"
                    : "bg-surface-muted text-fg-muted hover:text-fg"
                }`}
              >
                <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Panel Body */}
        <div
          role="tabpanel"
          id={`preview-panel-${activeTab}`}
          aria-labelledby={`preview-tab-${activeTab}`}
          className="rounded-b-2xl bg-surface-muted p-4 sm:p-5"
        >
          {activeTab === "dashboard" && (
            <>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <Kpi icon={<CalendarCheck aria-hidden="true" className="size-4" />} label="Jobs today" value="3" />
                <Kpi icon={<Inbox aria-hidden="true" className="size-4" />} label="Web inquiries" value="5" />
                <Kpi icon={<CircleDollarSign aria-hidden="true" className="size-4" />} label="Collected" value="₱18,450" />
              </div>
              <div className="mt-3 rounded-xl border border-border bg-surface p-3 sm:mt-4 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="caption-3 text-fg-muted">Today&apos;s dispatch queue</p>
                  <span className="caption-5 text-accent-strong">Nov 30, 2026</span>
                </div>
                <ul className="mt-2 flex flex-col divide-y divide-border">
                  {TODAY_JOBS.map((j) => (
                    <li key={j.time} className="flex items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="body-5 text-fg">{j.title}</p>
                        <p className="mt-1 flex items-center gap-1 caption-5 text-fg-muted">
                          <MapPin aria-hidden="true" className="size-3 shrink-0" />
                          <span className="truncate">{j.place}</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="caption-5 text-fg-muted tabular-nums">{j.time}</span>
                        <span className="rounded-md border border-border px-2 py-0.5 caption-5 font-medium text-accent-strong">
                          {j.tag}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {activeTab === "units" && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
                <div>
                  <p className="caption-5 text-fg-muted">Customer unit registry</p>
                  <p className="body-1 text-fg">CUST-0042 • Bianca Lim</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 caption-5 font-medium text-accent-strong">
                  <Wrench aria-hidden="true" className="size-3.5" />
                  2 active units
                </span>
              </div>
              {SAMPLE_UNITS.map((unit) => (
                <div key={unit.brand} className="rounded-xl border border-border bg-surface p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="body-5 text-fg">{unit.brand}</p>
                      <p className="mt-0.5 caption-5 text-fg-muted">{unit.specs}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 caption-5 font-medium ${
                        unit.pmsTone === "destructive"
                          ? "border-destructive/30 text-destructive"
                          : "border-warning/30 text-warning"
                      }`}
                    >
                      {unit.pmsBadge}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 caption-5 text-fg-muted">
                    <span>Last service: {unit.lastService}</span>
                    <span className="font-medium text-accent-strong">History &amp; PMS due tracking</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "map" && (
            <div className="flex flex-col gap-3">
              {/* Stylized Geotag Map Canvas */}
              <div className="relative h-40 overflow-hidden rounded-xl border border-border bg-surface p-3">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 caption-5 font-medium text-fg">
                    <Compass aria-hidden="true" className="size-3.5 text-accent" />
                    OpenStreetMap pins • Metro Manila
                  </span>
                  <span className="rounded-lg border border-border bg-surface px-2 py-1 caption-5 text-fg-muted tabular-nums">
                    3 geotagged
                  </span>
                </div>
                {MAP_PINS.map((pin) => (
                  <div
                    key={pin.id}
                    style={{ left: pin.x, top: pin.y }}
                    className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 caption-5 font-medium text-on-primary shadow-sm">
                      <MapPin aria-hidden="true" className="size-3 text-accent" />
                      <span className="hidden sm:inline">{pin.id}</span>
                    </span>
                  </div>
                ))}
              </div>

              <ul className="flex flex-col gap-2">
                {MAP_PINS.slice(0, 2).map((pin) => (
                  <li key={pin.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate body-5 text-fg">{pin.name}</p>
                      <p className="truncate caption-5 text-fg-muted">{pin.area}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 py-1 caption-5 font-medium text-accent-strong">
                      <Navigation aria-hidden="true" className="size-3" />
                      Navigate
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === "finance" && (
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-border bg-surface p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ReceiptText aria-hidden="true" className="size-4 shrink-0 text-accent" />
                    <div>
                      <p className="body-5 text-fg tabular-nums">INV-2026-0042</p>
                      <p className="caption-5 text-fg-muted">1.5 HP Split Install + Copper Tubing</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 caption-5 font-medium text-accent-strong">
                    Partially paid
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-2.5 text-center">
                  <div>
                    <p className="caption-5 text-fg-muted">Total billed</p>
                    <p className="body-5 text-fg tabular-nums">₱14,500.00</p>
                  </div>
                  <div>
                    <p className="caption-5 text-fg-muted">GCash posted</p>
                    <p className="body-5 text-success tabular-nums">₱5,000.00</p>
                  </div>
                  <div>
                    <p className="caption-5 text-fg-muted">AR balance</p>
                    <p className="body-5 text-warning tabular-nums">₱9,500.00</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="caption-3 text-fg-muted">Net income statement</p>
                  <span className="inline-flex items-center gap-1 caption-5 font-medium text-success">
                    <CheckCircle2 aria-hidden="true" className="size-3.5" />
                    Cash &amp; Accrual toggle
                  </span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between border-t border-border pt-2.5">
                  <span className="body-6 text-fg-muted">Gross sales minus expenses</span>
                  <span className="title-2 font-semibold text-fg tabular-nums">₱46,200.00</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-3 text-center caption-5 text-fg-muted">
        Interactive walkthrough using illustrative sample data
      </figcaption>
    </figure>
  );
}

function Kpi({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-2 sm:p-3">
      <span className="inline-flex text-accent">{icon}</span>
      <p className="mt-1 caption-5 text-fg-muted">{label}</p>
      <p className="title-3 text-fg tabular-nums sm:title-2">{value}</p>
    </div>
  );
}
