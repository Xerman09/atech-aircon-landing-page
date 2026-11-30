import { CalendarCheck, CircleDollarSign, Inbox, MapPin } from "lucide-react";

/**
 * Illustrative product preview built in HTML (no screenshot exists yet). Names and figures are fictional
 * sample data and the figure is labelled as an illustration for assistive technology.
 */
const jobs = [
  { time: "9:00 AM", title: "Split type cleaning, 2 units", place: "Brgy. Malanday, Marikina", tag: "PMS due" },
  { time: "11:30 AM", title: "Window type repair", place: "Brgy. Kapitolyo, Pasig", tag: "Repair" },
  { time: "2:00 PM", title: "Inverter install, 1.5 HP", place: "Brgy. Bagumbayan, Quezon City", tag: "Install" },
];

export function HeroPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-xl">
      <div role="img" aria-label="Illustration of the ATech Aircon dashboard showing today's jobs, new inquiries and collections" className="rounded-3xl border border-border bg-surface p-2 shadow-[0_12px_32px_rgb(15_41_74/0.12)]">
        <div aria-hidden="true" className="rounded-2xl bg-surface-muted p-4 sm:p-6">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <Kpi icon={<CalendarCheck className="size-4" />} label="Jobs today" value="3" />
            <Kpi icon={<Inbox className="size-4" />} label="New inquiries" value="5" />
            <Kpi icon={<CircleDollarSign className="size-4" />} label="Collected" value={"₱18,450"} />
          </div>
          <div className="mt-3 rounded-xl border border-border bg-surface p-3 sm:mt-4 sm:p-4">
            <p className="caption-3 text-fg-muted">Today</p>
            <ul className="mt-2 flex flex-col divide-y divide-border">
              {jobs.map((j) => (
                <li key={j.time} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="body-5 text-fg">{j.title}</p>
                    <p className="mt-1 flex items-center gap-1 caption-5 text-fg-muted">
                      <MapPin className="size-3 shrink-0" />
                      <span className="truncate">{j.place}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="caption-5 text-fg-muted tabular-nums">{j.time}</span>
                    <span className="rounded-md border border-border px-2 py-0.5 caption-5 text-accent-strong">{j.tag}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center caption-5 text-fg-muted">Illustrative preview with sample data</figcaption>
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
