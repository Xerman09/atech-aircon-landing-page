"use client";

import { AlertTriangle, ArrowLeft, ArrowRight, ExternalLink, MapPin, Phone, RotateCcw, Search, SearchX, Store } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, fetchLocations, fetchProviders, type LocationGroup, type PageMeta, type Provider } from "@/lib/api";
import { storefrontUrl } from "@/lib/site";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { Combobox } from "./ui/Combobox";
import { buttonClasses } from "./ui/ButtonLink";

const PER_PAGE = 12;

type Status = "loading" | "ready" | "error";

export function ProviderDirectory() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [q, setQ] = useState(params.get("q") ?? "");
  const city = params.get("city") ?? "";
  const barangay = params.get("barangay") ?? "";
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const debouncedQ = useDebouncedValue(q, 300);

  const [locations, setLocations] = useState<LocationGroup[]>([]);
  const [locStatus, setLocStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  // Result is tagged with the request key it belongs to; a mismatch means a newer request is loading.
  const [result, setResult] = useState<{ key: string; items: Provider[]; meta: PageMeta | null; error: string | null } | null>(null);

  const setParams = useCallback(
    (next: Record<string, string | null>) => {
      const sp = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(next)) {
        if (v) sp.set(k, v);
        else sp.delete(k);
      }
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  // Keep the debounced search text in the URL (resets to page 1).
  useEffect(() => {
    if ((params.get("q") ?? "") !== debouncedQ.trim()) {
      setParams({ q: debouncedQ.trim() || null, page: null });
    }
  }, [debouncedQ, params, setParams]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchLocations({ signal: ctrl.signal })
      .then((data) => {
        setLocations(data);
        setLocStatus("ready");
      })
      .catch((err: unknown) => {
        if (!(err instanceof DOMException && err.name === "AbortError")) setLocStatus("error");
      });
    return () => ctrl.abort();
  }, [attempt]);

  const urlQ = params.get("q") ?? "";
  const requestKey = JSON.stringify([urlQ, city, barangay, page, attempt]);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchProviders({ q: urlQ, city, barangay, page, perPage: PER_PAGE }, { signal: ctrl.signal })
      .then(({ items: list, meta: m }) => setResult({ key: requestKey, items: list, meta: m, error: null }))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setResult({ key: requestKey, items: [], meta: null, error: err instanceof ApiError ? err.message : "Something went wrong while loading providers." });
      });
    return () => ctrl.abort();
  }, [requestKey, urlQ, city, barangay, page]);

  const current = result?.key === requestKey ? result : null;
  const status: Status = current === null ? "loading" : current.error ? "error" : "ready";
  const items = current?.items ?? [];
  const meta = current?.meta ?? null;
  const error = current?.error ?? "";

  const cities = useMemo(() => locations.map((l) => l.city), [locations]);
  const barangays = useMemo(() => {
    if (city) return locations.find((l) => l.city.toLowerCase() === city.toLowerCase())?.barangays ?? [];
    return Array.from(new Set(locations.flatMap((l) => l.barangays))).sort((a, b) => a.localeCompare(b));
  }, [locations, city]);

  const hasFilters = Boolean(urlQ || city || barangay);
  const clearAll = () => {
    setQ("");
    setParams({ q: null, city: null, barangay: null, page: null });
  };

  return (
    <div className="flex flex-col gap-8">
      <form role="search" aria-label="Find an aircon provider" onSubmit={(e) => e.preventDefault()} className="grid gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-6 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="provider-q" className="title-4 text-fg">
            Business name
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
            <input
              id="provider-q"
              type="search"
              value={q}
              maxLength={100}
              autoComplete="off"
              placeholder="Search by name"
              onChange={(e) => setQ(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-border-strong bg-surface py-2 pr-4 pl-10 body-3 text-fg placeholder:text-fg-muted"
            />
          </div>
        </div>
        <Combobox
          label="City"
          allLabel="All cities"
          options={cities}
          loading={locStatus === "loading"}
          value={city}
          onChange={(v) => setParams({ city: v || null, barangay: null, page: null })}
        />
        <Combobox
          label="Barangay"
          allLabel="All barangays"
          options={barangays}
          loading={locStatus === "loading"}
          value={barangay}
          onChange={(v) => setParams({ barangay: v || null, page: null })}
        />
        {locStatus === "error" && (
          <p className="flex items-center gap-2 body-6 text-warning md:col-span-3" role="status">
            <AlertTriangle aria-hidden="true" className="size-4" />
            City and barangay lists could not load. You can still search by name.
          </p>
        )}
      </form>

      <section aria-labelledby="results-heading" aria-busy={status === "loading"} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="results-heading" className="heading-6 text-fg">
            Providers
          </h2>
          <p className="body-6 text-fg-muted" aria-live="polite">
            {status === "ready" && meta ? `${meta.total} ${meta.total === 1 ? "provider" : "providers"} found` : ""}
          </p>
        </div>

        {status === "loading" && <ResultsSkeleton />}

        {status === "error" && (
          <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center">
            <AlertTriangle aria-hidden="true" className="size-8 text-destructive" />
            <div className="flex flex-col gap-1">
              <p className="title-2 text-fg">Providers could not load</p>
              <p className="max-w-md body-6 text-fg-muted">{error}</p>
            </div>
            <button type="button" onClick={() => setAttempt((a) => a + 1)} className={buttonClasses("primary", "md")}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </div>
        )}

        {status === "ready" && items.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center">
            {hasFilters ? <SearchX aria-hidden="true" className="size-8 text-fg-muted" /> : <Store aria-hidden="true" className="size-8 text-fg-muted" />}
            <div className="flex flex-col gap-1">
              <p className="title-2 text-fg">{hasFilters ? "No providers match these filters" : "No providers are listed yet"}</p>
              <p className="max-w-md body-6 text-fg-muted">
                {hasFilters ? "Try another city or barangay, or clear the filters to see every listed business." : "Run an aircon business? Be one of the first listed in your area."}
              </p>
            </div>
            {hasFilters ? (
              <button type="button" onClick={clearAll} className={buttonClasses("secondary", "md")}>
                Clear filters
              </button>
            ) : (
              <Link href="/register" className={buttonClasses("primary", "md")}>
                Register your business
              </Link>
            )}
          </div>
        )}

        {status === "ready" && items.length > 0 && (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <li key={p.slug}>
                  <ProviderCard provider={p} />
                </li>
              ))}
            </ul>
            {meta && meta.total_pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center justify-between gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setParams({ page: page - 1 > 1 ? String(page - 1) : null })} className={buttonClasses("secondary", "sm", "disabled:opacity-50")}>
                  <ArrowLeft aria-hidden="true" className="size-4" />
                  Previous
                </button>
                <p className="body-6 text-fg-muted">
                  Page {meta.page} of {meta.total_pages}
                </p>
                <button type="button" disabled={page >= meta.total_pages} onClick={() => setParams({ page: String(page + 1) })} className={buttonClasses("secondary", "sm", "disabled:opacity-50")}>
                  Next
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function ProviderCard({ provider: p }: { provider: Provider }) {
  const place = [p.barangay, p.city, p.province].filter(Boolean).join(", ");
  const coverage = p.coverage_areas.map((a) => a.city).filter((c) => c.toLowerCase() !== (p.city ?? "").toLowerCase());
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary title-3 text-on-primary">
          {p.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h3 className="title-2 [overflow-wrap:anywhere] text-fg">{p.name}</h3>
          {place && (
            <p className="mt-1 flex items-start gap-1 body-6 text-fg-muted">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {place}
            </p>
          )}
        </div>
      </div>
      {coverage.length > 0 && <p className="body-6 text-fg-muted">Also serves {coverage.join(", ")}</p>}
      <div className="mt-auto flex flex-wrap gap-2">
        <a href={storefrontUrl(p.slug)} aria-label={`View booking page for ${p.name}`} className={buttonClasses("primary", "sm")}>
          View booking page
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
        {p.phone && (
          <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${p.name}`} className={buttonClasses("secondary", "sm")}>
            <Phone aria-hidden="true" className="size-4" />
            Call
          </a>
        )}
      </div>
    </article>
  );
}

function ResultsSkeleton() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="flex h-48 flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
          <div className="flex gap-3">
            <div className="skeleton size-11 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          </div>
          <div className="mt-auto flex gap-2">
            <div className="skeleton h-11 w-40 rounded-lg" />
            <div className="skeleton h-11 w-20 rounded-lg" />
          </div>
        </li>
      ))}
    </ul>
  );
}
