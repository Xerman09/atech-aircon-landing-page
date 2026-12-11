"use client";

import { AlertCircle, ArrowRight, Check, CheckCircle2, Circle, Eye, EyeOff, ImagePlus, Loader2, LocateFixed, Pencil, RotateCw, Trash2, X, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api";
import { plans } from "@/lib/content";
import {
  FIELD_ORDER,
  NAME_SUFFIXES,
  PASSWORD_RULES,
  adminLoginUrl,
  checkSlug,
  isPlanId,
  slugError,
  submitRegistration,
  suggestSlug,
  validateAll,
  validateField,
  type FieldErrors,
  type RegistrationField,
  type RegistrationValues,
  type SlugCheck,
} from "@/lib/registration";
import { shopSiteLabel } from "@/lib/site";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { Turnstile, turnstileSiteKey } from "./Turnstile";
import { buttonClasses } from "./ui/ButtonLink";
import { Combobox } from "./ui/Combobox";
import { currentPosition, LocationError, reverseGeocode } from "@/lib/geo";
import { postalCodeFor, usePhAddress } from "@/lib/ph-address";

const LABELS: Record<RegistrationField, string> = {
  business_name: "Business name",
  slug: "Page address",
  logo: "Business logo",
  address_line: "Street address",
  barangay: "Barangay",
  city: "City or municipality",
  province: "Province",
  postal_code: "Postal code",
  owner_first_name: "First name",
  owner_middle_name: "Middle name",
  owner_last_name: "Last name",
  owner_suffix: "Suffix",
  email: "Email",
  phone: "Mobile number",
  password: "Password",
  plan: "Plan",
  accept_terms: "Terms and privacy",
};

/** How each missing item reads in the "Still needed" list next to the submit button. */
const NEEDED: Partial<Record<RegistrationField, string>> = {
  slug: "A page address",
  logo: "A logo under 5 MB (or remove it)",
  password: "A password that meets every rule",
  accept_terms: "Agree to the Terms of Service and Privacy Policy",
};

const inputClass =
  "min-h-11 w-full rounded-lg border bg-surface px-4 py-2 body-3 text-fg placeholder:text-fg-muted transition-colors duration-300 ease-base aria-[invalid=true]:border-destructive border-border-strong";

type SlugStatus = { state: "idle" } | { state: "checking" } | { state: "available" } | { state: "unavailable"; reason: string } | { state: "error" };

/** Redirect hook, replaceable in tests. */
export const navigation = { assign: (url: string) => window.location.assign(url) };

export function RegisterForm() {
  const params = useSearchParams();
  const initialPlan = params.get("plan");
  const [values, setValues] = useState<RegistrationValues>({
    business_name: "",
    slug: "",
    logo: null,
    owner_first_name: "",
    owner_middle_name: "",
    owner_last_name: "",
    owner_suffix: "",
    email: "",
    phone: "",
    password: "",
    address_line: "",
    barangay: "",
    city: "",
    province: "",
    postal_code: "",
    plan: isPlanId(initialPlan) ? initialPlan : "free",
    accept_terms: false,
  });
  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoPreviewUrl = useMemo(() => {
    if (!values.logo || typeof URL.createObjectURL !== "function") return null;
    return URL.createObjectURL(values.logo);
  }, [values.logo]);

  useEffect(() => {
    return () => {
      if (logoPreviewUrl && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    };
  }, [logoPreviewUrl]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [slugTouched, setSlugTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ field: RegistrationField; message: string }[]>([]);
  const [botToken, setBotToken] = useState<string | null>(null);
  const [botReset, setBotReset] = useState(0);
  const [done, setDone] = useState<{ name: string; url: string } | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);
  const [focusSummaryTick, setFocusSummaryTick] = useState(0);

  // ---- live slug availability (debounced 300ms; result tagged by slug so stale answers are ignored)
  const debouncedSlug = useDebouncedValue(values.slug, 300);
  const [slugResult, setSlugResult] = useState<{ slug: string; check: SlugCheck | null } | null>(null);
  const localSlugError = values.slug ? slugError(values.slug) : null;
  useEffect(() => {
    if (!debouncedSlug || slugError(debouncedSlug)) return;
    const ctrl = new AbortController();
    checkSlug(debouncedSlug, { signal: ctrl.signal })
      .then((check) => setSlugResult({ slug: debouncedSlug, check }))
      .catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === "AbortError")) setSlugResult({ slug: debouncedSlug, check: null });
      });
    return () => ctrl.abort();
  }, [debouncedSlug]);

  let slugStatus: SlugStatus = { state: "idle" };
  if (values.slug && !localSlugError) {
    if (slugResult?.slug !== values.slug) slugStatus = { state: "checking" };
    else if (!slugResult.check) slugStatus = { state: "error" };
    else slugStatus = slugResult.check.available ? { state: "available" } : { state: "unavailable", reason: slugResult.check.reason ?? "This address is not available." };
  }

  useEffect(() => {
    if (focusSummaryTick > 0) summaryRef.current?.focus();
  }, [focusSummaryTick]);
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const set = <K extends RegistrationField>(field: K, value: RegistrationValues[K]) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "business_name" && !slugTouched) next.slug = suggestSlug(String(value));
      return next;
    });
    // Clear a shown error as soon as the field becomes valid.
    if (errors[field]) {
      setErrors((prev) => {
        const nextValues = { ...values, [field]: value };
        const e = validateField(field, nextValues);
        return { ...prev, [field]: e ?? undefined };
      });
    }
  };

  const blur = (field: RegistrationField) => {
    const e = validateField(field, values);
    setErrors((prev) => ({ ...prev, [field]: e ?? undefined }));
  };

  const address = usePhAddress(values.province, values.city);
  /** The owner chose to type the postal code instead of using the one from their city or barangay. */
  const [postalManual, setPostalManual] = useState(false);

  /** Picking a place clears the fields below it and any error shown for it. */
  const chooseAddress = (patch: Partial<RegistrationValues>) => {
    setValues((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(patch) as RegistrationField[]) next[k] = undefined;
      return next;
    });
  };
  // The postal code follows the chosen place: the barangay's own code when it has one, else the city's.
  const chooseProvince = (province: string) => {
    if (province === values.province) return;
    chooseAddress({ province, city: "", barangay: "", postal_code: "" });
    setPostalManual(false);
  };
  const chooseCity = (city: string) => {
    if (city === values.city) return;
    chooseAddress({ city, barangay: "", postal_code: address.zipFor(city) });
    setPostalManual(false);
  };
  const chooseBarangay = (barangay: string) => {
    chooseAddress({ barangay, postal_code: barangay ? address.barangayZipFor(barangay) : address.zipFor(values.city) });
    setPostalManual(false);
  };
  /** "Use my current location": fills province, city and barangay from the device's position. */
  const [locating, setLocating] = useState<{ state: "idle" | "busy" | "done" | "error"; message: string }>({ state: "idle", message: "" });
  async function fillFromLocation() {
    setLocating({ state: "busy", message: "Finding your location..." });
    try {
      const { lat, lng } = await currentPosition();
      const found = await reverseGeocode(lat, lng);
      if (!found.province) {
        setLocating({ state: "error", message: "We could not match your location to an address. Choose it from the lists." });
        return;
      }
      const city = found.city ?? "";
      const barangay = city ? (found.barangay ?? "") : "";
      const zip = city ? (await postalCodeFor(found.province, city, barangay)) || (found.postal_code ?? "") : "";
      chooseAddress({ province: found.province, city, barangay, postal_code: zip });
      setPostalManual(false);
      const place = [barangay, city, found.province].filter(Boolean).join(", ");
      const missing = !city ? "city or municipality and barangay" : !barangay ? "barangay" : "";
      setLocating({
        state: "done",
        message: missing
          ? `Filled in ${place}. Choose your ${missing} from the list.`
          : `Filled in ${place}. Check it and change anything that is wrong.`,
      });
    } catch (err) {
      setLocating({ state: "error", message: err instanceof LocationError ? err.message : "We could not look up your address. Choose it from the lists." });
    }
  }
  const postalKnown = values.city !== "" && address.zipFor(values.city) !== "";
  const postalLocked = !postalManual && (postalKnown || values.city === "");

  const onBotToken = useCallback((t: string | null) => setBotToken(t), []);

  function showErrors(next: FieldErrors) {
    setErrors(next);
    setSummary(FIELD_ORDER.filter((f) => next[f]).map((f) => ({ field: f, message: next[f] as string })));
    setFocusSummaryTick((t) => t + 1);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const next = validateAll(values);
    if (slugStatus.state === "unavailable") next.slug = slugStatus.reason;
    if (slugStatus.state === "checking" && !next.slug) next.slug = "Wait a moment while we check this page address.";
    if (turnstileSiteKey && !botToken) {
      setFormError("Please complete the human check before creating your account.");
    }
    if (Object.keys(next).length > 0) {
      showErrors(next);
      return;
    }
    if (turnstileSiteKey && !botToken) {
      setSummary([]);
      setFocusSummaryTick((t) => t + 1);
      return;
    }
    setSummary([]);
    setSubmitting(true);
    try {
      const result = await submitRegistration(values, botToken);
      const url = adminLoginUrl(result.business.slug);
      setDone({ name: result.business.name, url });
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = setTimeout(() => navigation.assign(url), 2500);
    } catch (err) {
      setBotReset((n) => n + 1);
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
        showErrors(err.fields as FieldErrors);
      } else {
        setFormError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
        setFocusSummaryTick((t) => t + 1);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center outline-none">
        <CheckCircle2 aria-hidden="true" className="size-10 text-success" />
        <h2 className="heading-5 text-fg">{done.name} is registered</h2>
        <p className="max-w-md body-3 text-fg-muted">Your workspace is ready. Taking you to your admin sign in page now. Your listing appears in the directory once ATech approves it.</p>
        <a href={done.url} className={buttonClasses("primary", "md")}>
          Go to admin sign in
          <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    );
  }

  const hasProblems = summary.length > 0 || formError;
  // The button stays unavailable until every required field is valid, the address is free and the terms are accepted.
  const fieldProblems = validateAll(values);
  const stillNeeded = FIELD_ORDER.filter((f) => fieldProblems[f]).map((f) => NEEDED[f] ?? LABELS[f]);
  if (!fieldProblems.slug && slugStatus.state === "checking") stillNeeded.unshift("Checking your page address");
  if (!fieldProblems.slug && slugStatus.state === "unavailable") stillNeeded.unshift("A page address that is not taken");
  if (turnstileSiteKey && !botToken) stillNeeded.push("Complete the human check");
  const ready = stillNeeded.length === 0;

  return (
    <form noValidate onSubmit={onSubmit} aria-describedby="required-note" className="flex flex-col gap-8">
      <p id="required-note" className="body-6 text-fg-muted">
        All fields are required unless marked optional.
      </p>

      {hasProblems && (
        <div ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby="error-summary-title" className="flex flex-col gap-2 rounded-xl border border-destructive bg-surface p-4 outline-none focus-visible:outline-3">
          <h2 id="error-summary-title" className="flex items-center gap-2 title-3 text-destructive">
            <AlertCircle aria-hidden="true" className="size-5" />
            {summary.length > 0 ? "Please fix the following" : "We could not create your account"}
          </h2>
          {formError && <p className="body-6 text-fg">{formError}</p>}
          {summary.length > 0 && (
            <ul className="flex flex-col gap-1 pl-7">
              {summary.map((s) => (
                <li key={s.field}>
                  <a href={`#reg-${s.field}`} className="body-6 text-accent-strong underline underline-offset-4">
                    {LABELS[s.field]}: {s.message}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Fieldset legend="Your business">
        <Field id="reg-business_name" label={LABELS.business_name} error={errors.business_name}>
          {(p) => <input {...p} type="text" autoComplete="organization" value={values.business_name} onChange={(e) => set("business_name", e.target.value)} onBlur={() => blur("business_name")} className={inputClass} />}
        </Field>
        <Field
          id="reg-slug"
          label={LABELS.slug}
          error={errors.slug}
          hint={`Customers will visit ${shopSiteLabel(values.slug || "your-business")}`}
          status={<SlugStatusLine status={slugStatus} localError={values.slug ? localSlugError : null} />}
        >
          {(p) => (
            <input
              {...p}
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={40}
              value={values.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"));
              }}
              onBlur={() => blur("slug")}
              className={`${inputClass} font-mono`}
            />
          )}
        </Field>
        <Field
          id="reg-logo"
          label={LABELS.logo}
          optional
          error={errors.logo}
          hint="PNG, JPEG or WebP up to 5 MB. Shown on your booking page and provider directory."
        >
          {(p) => (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-muted p-4 sm:flex-row sm:items-center">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface">
                {logoPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoPreviewUrl}
                    alt={`${values.business_name.trim() || "Business"} logo preview`}
                    className="size-full object-contain p-1"
                  />
                ) : (
                  <ImagePlus aria-hidden="true" className="size-6 text-fg-muted" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    {...p}
                    ref={logoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setValues((prev) => ({ ...prev, logo: file }));
                      const err = validateField("logo", { ...values, logo: file });
                      setErrors((prev) => ({ ...prev, logo: err ?? undefined }));
                    }}
                    className="block min-h-11 w-full text-sm text-fg-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-border-strong file:bg-surface file:px-3.5 file:py-2 file:text-sm file:font-semibold file:text-fg hover:file:bg-surface-muted sm:w-auto sm:flex-1"
                  />
                  {values.logo && (
                    <button
                      type="button"
                      onClick={() => {
                        setValues((prev) => ({ ...prev, logo: null }));
                        setErrors((prev) => ({ ...prev, logo: undefined }));
                        if (logoInputRef.current) {
                          logoInputRef.current.value = "";
                        }
                      }}
                      aria-label="Remove business logo"
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-2 body-6 font-medium text-fg hover:bg-surface-muted"
                    >
                      <Trash2 aria-hidden="true" className="size-4 text-destructive" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {values.logo && (
                  <p className="truncate caption-5 text-fg-muted">
                    {values.logo.name} ({Math.max(1, Math.round(values.logo.size / 1024))} KB)
                  </p>
                )}
              </div>
            </div>
          )}
        </Field>
      </Fieldset>

      <Fieldset legend="Business address">
        {address.status === "error" ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border border-destructive bg-surface p-4">
            <FieldError id="reg-address-load-error">We could not load the address list. Check your connection and try again.</FieldError>
            <button type="button" onClick={address.retry} className={buttonClasses("secondary", "sm")}>
              <RotateCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={fillFromLocation}
                disabled={locating.state === "busy" || address.status !== "ready"}
                aria-describedby="reg-locate-note"
                className={buttonClasses("secondary", "sm")}
              >
                {locating.state === "busy" ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <LocateFixed aria-hidden="true" className="size-4" />}
                {locating.state === "busy" ? "Finding your location..." : "Use my current location"}
              </button>
              <p id="reg-locate-note" className="caption-5 text-fg-muted">
                Your location is used once to look up your address and is not saved. You can also choose it from the lists.
              </p>
              <p
                role="status"
                data-state={locating.state}
                className={`body-6 ${locating.state === "error" ? "text-destructive" : "text-fg"} ${locating.state === "idle" || locating.state === "busy" ? "sr-only" : "flex items-start gap-1.5"}`}
              >
                {locating.state === "error" ? <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> : locating.state === "done" ? <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" /> : null}
                {locating.message}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="reg-province" error={errors.province}>
                <Combobox
                  label={LABELS.province}
                  allLabel="Choose your province"
                  placeholder="Type to search provinces"
                  options={address.provinceNames}
                  loading={address.status === "loading"}
                  value={values.province}
                  onChange={chooseProvince}
                />
              </SelectField>
              <SelectField id="reg-city" error={errors.city} hint={values.province ? undefined : "Choose a province first."}>
                <Combobox
                  label={LABELS.city}
                  allLabel="Choose your city or municipality"
                  placeholder="Type to search cities and towns"
                  options={address.cityNames}
                  disabled={!values.province}
                  value={values.city}
                  onChange={chooseCity}
                />
              </SelectField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="reg-barangay" error={errors.barangay} hint={values.city ? undefined : "Choose a city or municipality first."}>
                {address.barangayStatus === "error" ? (
                  <button type="button" onClick={address.retry} className={buttonClasses("secondary", "sm")}>
                    <RotateCw aria-hidden="true" className="size-4" />
                    Reload barangays
                  </button>
                ) : (
                  <Combobox
                    label={LABELS.barangay}
                    allLabel="Choose your barangay"
                    placeholder="Type to search barangays"
                    options={address.barangayNames}
                    loading={address.barangayStatus === "loading"}
                    disabled={!values.city}
                    value={values.barangay}
                    onChange={chooseBarangay}
                  />
                )}
              </SelectField>
              <Field
                id="reg-postal_code"
                label={LABELS.postal_code}
                optional
                error={errors.postal_code}
                hint={
                  values.city === ""
                    ? "Fills in when you choose your city or municipality."
                    : postalLocked
                      ? `Filled in from your ${values.barangay ? "barangay" : "city or municipality"}.`
                      : postalKnown
                        ? "Enter your postal code."
                        : "We do not have the postal code for this town yet. Enter it if you know it."
                }
                status={
                  postalLocked && values.postal_code ? (
                    <button type="button" onClick={() => setPostalManual(true)} className="inline-flex min-h-11 items-center gap-1.5 body-6 font-medium text-accent-strong underline underline-offset-4">
                      <Pencil aria-hidden="true" className="size-4" />
                      Use a different postal code
                    </button>
                  ) : undefined
                }
              >
                {(p) =>
                  postalLocked ? (
                    <input {...p} type="text" readOnly aria-readonly="true" value={values.postal_code} placeholder="Automatic" className={`${inputClass} bg-surface-muted text-fg-muted`} />
                  ) : (
                    <input {...p} type="text" inputMode="numeric" autoComplete="postal-code" placeholder="e.g. 2441" value={values.postal_code} onChange={(e) => set("postal_code", e.target.value.replace(/\D/g, "").slice(0, 4))} onBlur={() => blur("postal_code")} className={inputClass} />
                  )
                }
              </Field>
            </div>
          </>
        )}
        <Field
          id="reg-address_line"
          label={LABELS.address_line}
          optional
          hint="House or unit number, street, building or purok. Shown on your booking page, so leave it blank if you work from home."
          error={errors.address_line}
        >
          {(p) => <input {...p} type="text" autoComplete="address-line1" placeholder="e.g. 12 Rizal St., Purok 3" value={values.address_line} onChange={(e) => set("address_line", e.target.value)} onBlur={() => blur("address_line")} className={inputClass} />}
        </Field>
        <p className="caption-5 text-fg-muted">
          Places from the Philippine Statistics Authority (PSGC). Postal codes from{" "}
          <a href="https://www.geonames.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            GeoNames
          </a>{" "}
          (CC BY 4.0). Location lookup by{" "}
          <a href="https://nominatim.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Nominatim
          </a>
          , map data &copy;{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            OpenStreetMap contributors
          </a>
          .
        </p>
      </Fieldset>

      <Fieldset legend="Account owner">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="reg-owner_first_name" label={LABELS.owner_first_name} error={errors.owner_first_name}>
            {(p) => <input {...p} type="text" autoComplete="given-name" maxLength={60} value={values.owner_first_name} onChange={(e) => set("owner_first_name", e.target.value)} onBlur={() => blur("owner_first_name")} className={inputClass} />}
          </Field>
          <Field id="reg-owner_middle_name" label={LABELS.owner_middle_name} optional error={errors.owner_middle_name}>
            {(p) => <input {...p} type="text" autoComplete="additional-name" maxLength={60} value={values.owner_middle_name} onChange={(e) => set("owner_middle_name", e.target.value)} onBlur={() => blur("owner_middle_name")} className={inputClass} />}
          </Field>
          <Field id="reg-owner_last_name" label={LABELS.owner_last_name} error={errors.owner_last_name}>
            {(p) => <input {...p} type="text" autoComplete="family-name" maxLength={60} value={values.owner_last_name} onChange={(e) => set("owner_last_name", e.target.value)} onBlur={() => blur("owner_last_name")} className={inputClass} />}
          </Field>
          <SelectField id="reg-owner_suffix" error={errors.owner_suffix}>
            <Combobox label={`${LABELS.owner_suffix} (optional)`} allLabel="None" placeholder="Type to search suffixes" options={[...NAME_SUFFIXES]} value={values.owner_suffix} onChange={(v) => set("owner_suffix", v)} />
          </SelectField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="reg-email" label={LABELS.email} error={errors.email}>
            {(p) => <input {...p} type="email" autoComplete="email" inputMode="email" value={values.email} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} className={inputClass} />}
          </Field>
          <Field id="reg-phone" label={LABELS.phone} error={errors.phone} hint="For example 0917 123 4567">
            {(p) => <input {...p} type="tel" autoComplete="tel" inputMode="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} className={inputClass} />}
          </Field>
        </div>
        <Field id="reg-password" label={LABELS.password} error={errors.password} status={<PasswordChecklist password={values.password} context={values} />}>
          {(p) => (
            <div className="relative">
              <input
                {...p}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => set("password", e.target.value)}
                onBlur={() => blur("password")}
                className={`${inputClass} pr-14`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                aria-controls="reg-password"
                className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-lg text-fg-muted hover:text-fg"
              >
                {showPassword ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
              </button>
            </div>
          )}
        </Field>
      </Fieldset>

      <fieldset id="reg-plan" className="flex flex-col gap-3" aria-describedby="plan-note">
        <legend className="mb-2 heading-6 text-fg">Plan</legend>
        <p id="plan-note" className="body-6 text-fg-muted">
          You can change plans later. Prices are published before public launch.{" "}
          <Link href="/pricing" className="text-accent-strong underline underline-offset-4">
            Compare plans
          </Link>
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {plans.map((p) => (
            <label key={p.id} className="flex min-h-14 items-start gap-3 rounded-xl border border-border bg-surface p-4 transition-colors duration-300 ease-base has-[:checked]:border-accent has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ring hover:bg-surface-muted">
              <input type="radio" name="plan" value={p.id} checked={values.plan === p.id} onChange={() => set("plan", p.id)} className="mt-1 size-4 accent-[var(--accent-strong)]" />
              <span className="flex flex-col">
                <span className="title-3 text-fg">{p.name}</span>
                <span className="body-6 text-fg-muted">{p.audience}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="reg-accept_terms" className="flex items-start gap-3 body-6 text-fg">
          <input
            id="reg-accept_terms"
            type="checkbox"
            checked={values.accept_terms}
            onChange={(e) => set("accept_terms", e.target.checked)}
            aria-invalid={errors.accept_terms ? true : undefined}
            aria-describedby={errors.accept_terms ? "reg-accept_terms-error" : undefined}
            className="mt-0.5 size-5 shrink-0 accent-[var(--accent-strong)]"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" target="_blank" className="text-accent-strong underline underline-offset-4">
              Terms of Service
            </Link>{" "}
            and consent to ATech processing my and my business&apos;s data as described in the{" "}
            <Link href="/privacy" target="_blank" className="text-accent-strong underline underline-offset-4">
              Privacy Policy
            </Link>
            , in line with the Data Privacy Act of 2012 (RA 10173).
          </span>
        </label>
        {errors.accept_terms && <FieldError id="reg-accept_terms-error">{errors.accept_terms}</FieldError>}
      </div>

      <Turnstile onToken={onBotToken} resetKey={botReset} />

      {!ready && (
        <div id="reg-still-needed" className="flex flex-col gap-2 rounded-xl border border-border bg-surface-muted p-4">
          <p className="body-6 font-medium text-fg">Still needed before you can create your workspace:</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {stillNeeded.map((item) => (
              <li key={item} className="flex items-center gap-2 body-6 text-fg-muted">
                <Circle aria-hidden="true" className="size-3 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        aria-disabled={!ready || undefined}
        aria-describedby={ready ? undefined : "reg-still-needed"}
        aria-busy={submitting}
        className={buttonClasses("primary", "md", `w-full sm:w-auto sm:self-start disabled:opacity-60 ${ready ? "" : "cursor-not-allowed opacity-50"}`)}
      >
        {submitting ? (
          <>
            <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
            Creating your workspace
          </>
        ) : (
          <>
            Create my workspace
            <ArrowRight aria-hidden="true" className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}

function Fieldset({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-2 heading-6 text-fg">{legend}</legend>
      {children}
    </fieldset>
  );
}

interface FieldInputProps {
  id: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  required?: boolean;
}

function Field({
  id,
  label,
  error,
  hint,
  status,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  status?: ReactNode;
  optional?: boolean;
  children: (props: FieldInputProps) => ReactNode;
}) {
  const uid = useId();
  const hintId = hint ? `${uid}-hint` : undefined;
  const statusId = status ? `${uid}-status` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, statusId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="title-4 text-fg">
        {label}
        {optional && <span className="body-6 text-fg-muted"> (optional)</span>}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, required: !optional })}
      {hint && (
        <p id={hintId} className="body-6 text-fg-muted [overflow-wrap:anywhere]">
          {hint}
        </p>
      )}
      {status && (
        <div id={statusId} aria-live="polite">
          {status}
        </div>
      )}
      {error && <FieldError id={errorId as string}>{error}</FieldError>}
    </div>
  );
}

/** Live list of the password rules, each ticked as soon as it is met. */
function PasswordChecklist({ password, context }: { password: string; context: RegistrationValues }) {
  const rules = PASSWORD_RULES.map((r) => ({ ...r, ok: r.met(password, context) }));
  const metCount = rules.filter((r) => r.ok).length;
  return (
    <div className="flex flex-col gap-1">
      <p className="body-6 text-fg-muted">Your password needs:</p>
      <ul className="grid gap-1 sm:grid-cols-2" aria-label="Password requirements">
        {rules.map((r) => (
          <li key={r.id} data-rule={r.id} data-met={r.ok} className={`flex items-center gap-2 body-6 ${r.ok ? "text-success" : "text-fg-muted"}`}>
            {r.ok ? <Check aria-hidden="true" className="size-4 shrink-0" /> : <X aria-hidden="true" className="size-4 shrink-0" />}
            <span>
              {r.label}
              <span className="sr-only">{r.ok ? " (done)" : " (not yet)"}</span>
            </span>
          </li>
        ))}
      </ul>
      <span role="status" aria-atomic="true" className="sr-only">
        {password ? `${metCount} of ${rules.length} password requirements met` : ""}
      </span>
    </div>
  );
}

/** Wraps a Combobox so the error summary can focus it and show its error and hint. */
function SelectField({ id, error, hint, children }: { id: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div id={id} tabIndex={-1} className="flex flex-col gap-2 outline-none">
      {children}
      {hint && !error && <p className="body-6 text-fg-muted">{hint}</p>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-2 body-6 text-destructive">
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

function SlugStatusLine({ status, localError }: { status: SlugStatus; localError: string | null }) {
  if (localError) return null;
  switch (status.state) {
    case "checking":
      return (
        <p className="flex items-center gap-2 body-6 text-fg-muted">
          <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
          Checking availability
        </p>
      );
    case "available":
      return (
        <p className="flex items-center gap-2 body-6 text-success">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          This address is available
        </p>
      );
    case "unavailable":
      return (
        <p className="flex items-center gap-2 body-6 text-destructive">
          <XCircle aria-hidden="true" className="size-4" />
          {status.reason}
        </p>
      );
    case "error":
      return <p className="body-6 text-fg-muted">We could not check availability right now. We will check again when you submit.</p>;
    default:
      return null;
  }
}
