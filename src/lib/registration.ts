import { getJson, postFormData, postJson, type RequestOptions } from "./api";
import { PH_PROVINCES } from "./provinces";
import { shopSiteUrl } from "./site";

/*
 * Client-side rules mirror api/src/Registration/SlugPolicy.php, Input::phone and PasswordHasher::policyError.
 * The server stays the source of truth; these give instant feedback.
 */

export const PLAN_IDS = ["free", "starter", "pro", "enterprise"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const SLUG_MIN = 3;
export const SLUG_MAX = 40;
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** Must match api/src/Registration/SlugPolicy.php; slug-policy-sync.test.ts checks this. */
export const RESERVED_SLUGS = new Set([
  "admin", "administrator", "api", "app", "apps", "assets", "atech", "auth", "billing", "blog", "cdn", "dashboard",
  "dev", "docs", "help", "login", "logout", "mail", "register", "root", "signup", "sites", "staging", "static",
  "status", "super-admin", "superadmin", "support", "system", "test", "uploads", "www", "aircon", "official",
]);

export const NAME_SUFFIXES = ["Jr.", "Sr.", "II", "III", "IV", "V"] as const;
/** A letter first, then letters, spaces, periods, apostrophes or hyphens ("Ma. Cristina", "O'Neil", "Dela Cruz-Reyes"). */
const NAME_PATTERN = /^\p{L}[\p{L}\p{M} .'\u2019-]*$/u;

function namePartError(value: string, required: boolean, missing: string): string | null {
  const v = value.trim();
  if (!v) return required ? missing : null;
  if (v.length > 60) return "Use 60 characters or fewer.";
  return NAME_PATTERN.test(v) ? null : "Use letters, spaces, hyphens, apostrophes and periods only.";
}

/** The owner's name as one line, e.g. "Juan S. Dela Cruz Jr.". */
export function ownerFullName(values: Pick<RegistrationValues, "owner_first_name" | "owner_middle_name" | "owner_last_name" | "owner_suffix">): string {
  return [values.owner_first_name, values.owner_middle_name, values.owner_last_name, values.owner_suffix].map((v) => v.trim().replace(/\s+/g, " ")).filter(Boolean).join(" ");
}

export interface RegistrationValues {
  business_name: string;
  slug: string;
  logo?: File | null;
  owner_first_name: string;
  /** Optional. */
  owner_middle_name: string;
  owner_last_name: string;
  /** Optional: one of NAME_SUFFIXES, or "". */
  owner_suffix: string;
  email: string;
  phone: string;
  password: string;
  /** House or unit number, street, building or purok. Optional: shown on the public booking page. */
  address_line: string;
  barangay: string;
  city: string;
  province: string;
  postal_code: string;
  plan: PlanId;
  accept_terms: boolean;
}

export type RegistrationField = keyof RegistrationValues;
export type FieldErrors = Partial<Record<RegistrationField, string>>;

export function suggestSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Mn}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/, "");
}

export function slugError(slug: string): string | null {
  if (slug.length < SLUG_MIN || slug.length > SLUG_MAX) return `Use ${SLUG_MIN} to ${SLUG_MAX} characters.`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return "Use lowercase letters, numbers and single hyphens, without a hyphen at the start or end.";
  if (RESERVED_SLUGS.has(slug) || slug.startsWith("xn--")) return "This address is reserved. Please choose another.";
  return null;
}

/** What a password is checked against so it does not contain the owner's own name or email. */
export type PasswordContext = Partial<Pick<RegistrationValues, "owner_first_name" | "owner_middle_name" | "owner_last_name" | "email">>;

export const PASSWORD_MIN_LENGTH = 12;

/** Words of 3+ letters from the owner's name and the part of their email before the @, lower-cased. */
export function personalWords(ctx: PasswordContext): string[] {
  const local = (ctx.email ?? "").split("@")[0];
  return [ctx.owner_first_name, ctx.owner_middle_name, ctx.owner_last_name, local]
    .flatMap((v) => (v ?? "").toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u))
    .filter((w) => [...w].length >= 3);
}

export interface PasswordRule {
  id: "length" | "upper" | "lower" | "number" | "symbol" | "personal";
  label: string;
  met: (password: string, ctx: PasswordContext) => boolean;
}

/** The sign-up password policy, mirrored by the API's PasswordHasher::policyError(). */
export const PASSWORD_RULES: PasswordRule[] = [
  { id: "length", label: `At least ${PASSWORD_MIN_LENGTH} characters`, met: (pw) => [...pw].length >= PASSWORD_MIN_LENGTH },
  { id: "upper", label: "An uppercase letter (A-Z)", met: (pw) => /\p{Lu}/u.test(pw) },
  { id: "lower", label: "A lowercase letter (a-z)", met: (pw) => /\p{Ll}/u.test(pw) },
  { id: "number", label: "A number (0-9)", met: (pw) => /\p{N}/u.test(pw) },
  { id: "symbol", label: "A symbol, such as ! # $ or @", met: (pw) => /[^\p{L}\p{N}\s]/u.test(pw) },
  {
    id: "personal",
    label: "Does not contain your name or email",
    met: (pw, ctx) => pw !== "" && !personalWords(ctx).some((w) => pw.toLocaleLowerCase().includes(w)),
  },
];

export function passwordError(password: string, ctx: PasswordContext = {}): string | null {
  if (!password) return "Enter a password.";
  const failed = PASSWORD_RULES.filter((r) => !r.met(password, ctx));
  if (failed.length === 0) return null;
  if (failed[0].id === "length") return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (failed[0].id === "personal") return "Do not use your name or email in your password.";
  return "Include an uppercase letter, a lowercase letter, a number and a symbol.";
}

export function phoneError(phone: string): string | null {
  const v = phone.trim();
  if (!v) return "Enter a phone number.";
  const digits = v.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(v) || digits.length < 7 || digits.length > 15) return "Enter a valid phone number, for example 0917 123 4567.";
  return null;
}

export function emailError(email: string): string | null {
  const v = email.trim();
  if (!v) return "Enter an email address.";
  if (v.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter an email address like name@example.com.";
  return null;
}

/** Validates one field; returns an error message or null. */
export function validateField(field: RegistrationField, values: RegistrationValues): string | null {
  switch (field) {
    case "business_name": {
      const n = values.business_name.trim().length;
      return n === 0 ? "Enter your business name." : n < 2 || n > 150 ? "Use 2 to 150 characters." : null;
    }
    case "slug":
      return values.slug ? slugError(values.slug) : "Choose your page address.";
    case "logo": {
      const file = values.logo;
      if (!file) return null;
      if (!(ALLOWED_LOGO_TYPES as readonly string[]).includes(file.type)) {
        return "Choose a JPEG, PNG or WebP image for your business logo.";
      }
      if (file.size <= 0 || file.size > MAX_LOGO_BYTES) {
        return "Business logo must be 5 MB or smaller.";
      }
      return null;
    }
    case "owner_first_name":
      return namePartError(values.owner_first_name, true, "Enter your first name.");
    case "owner_middle_name":
      return namePartError(values.owner_middle_name, false, "");
    case "owner_last_name":
      return namePartError(values.owner_last_name, true, "Enter your last name.");
    case "owner_suffix":
      return values.owner_suffix === "" || (NAME_SUFFIXES as readonly string[]).includes(values.owner_suffix) ? null : "Choose a suffix from the list.";
    case "email":
      return emailError(values.email);
    case "phone":
      return phoneError(values.phone);
    case "password":
      return passwordError(values.password, values);
    case "address_line":
      return values.address_line.trim().length > 255 ? "Use at most 255 characters." : null;
    case "barangay":
      return values.barangay.trim() ? (values.barangay.trim().length > 100 ? "Use at most 100 characters." : null) : "Choose your barangay.";
    case "city":
      return values.city.trim() ? (values.city.trim().length > 100 ? "Use at most 100 characters." : null) : "Choose your city or municipality.";
    case "province":
      return !values.province ? "Choose your province." : (PH_PROVINCES as readonly string[]).includes(values.province) ? null : "Choose a province from the list.";
    case "postal_code": {
      const code = values.postal_code.trim();
      return code === "" || /^\d{4}$/.test(code) ? null : "Enter the 4-digit postal code.";
    }
    case "plan":
      return PLAN_IDS.includes(values.plan) ? null : "Choose a plan.";
    case "accept_terms":
      return values.accept_terms ? null : "Please accept the Terms of Service and Privacy Policy.";
  }
}

export const FIELD_ORDER: RegistrationField[] = ["business_name", "slug", "logo", "address_line", "barangay", "city", "province", "postal_code", "owner_first_name", "owner_middle_name", "owner_last_name", "owner_suffix", "email", "phone", "password", "plan", "accept_terms"];

export function validateAll(values: RegistrationValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of FIELD_ORDER) {
    const e = validateField(f, values);
    if (e) errors[f] = e;
  }
  return errors;
}

export interface SlugCheck {
  slug: string;
  available: boolean;
  reason: string | null;
}

export async function checkSlug(slug: string, opts: RequestOptions = {}): Promise<SlugCheck> {
  const { data } = await getJson<SlugCheck>(`/public/slugs/${encodeURIComponent(slug)}`, {}, opts);
  return data;
}

export interface RegistrationResult {
  business: { id: number; slug: string; name: string; status: string; plan: PlanId; logo_path?: string | null };
  owner: { id: number; email: string };
  login_path: string;
}

export async function submitRegistration(values: RegistrationValues, botToken: string | null, opts: RequestOptions = {}): Promise<RegistrationResult> {
  const businessName = values.business_name.trim();
  const owner = {
    owner_first_name: values.owner_first_name.trim().replace(/\s+/g, " "),
    owner_middle_name: values.owner_middle_name.trim().replace(/\s+/g, " "),
    owner_last_name: values.owner_last_name.trim().replace(/\s+/g, " "),
    owner_suffix: values.owner_suffix,
  };
  const email = values.email.trim();
  const phone = values.phone.trim();
  const addressLine = values.address_line.trim().replace(/\s+/g, " ");
  const city = values.city.trim();
  const barangay = values.barangay.trim();
  const postalCode = values.postal_code.trim();

  if (values.logo) {
    const formData = new FormData();
    formData.set("business_name", businessName);
    formData.set("slug", values.slug);
    for (const [key, value] of Object.entries(owner)) if (value) formData.set(key, value);
    formData.set("email", email);
    formData.set("phone", phone);
    formData.set("password", values.password);
    if (addressLine) formData.set("address_line", addressLine);
    if (barangay) formData.set("barangay", barangay);
    formData.set("city", city);
    formData.set("province", values.province);
    if (postalCode) formData.set("postal_code", postalCode);
    formData.set("plan", values.plan);
    formData.set("accept_terms", values.accept_terms ? "true" : "false");
    if (botToken) formData.set("bot_token", botToken);
    formData.set("logo", values.logo);
    const { data } = await postFormData<RegistrationResult>("/public/register", formData, opts);
    return data;
  }

  const payload = {
    business_name: businessName,
    slug: values.slug,
    owner_first_name: owner.owner_first_name,
    owner_middle_name: owner.owner_middle_name || null,
    owner_last_name: owner.owner_last_name,
    owner_suffix: owner.owner_suffix || null,
    email,
    phone,
    password: values.password,
    address_line: addressLine || null,
    barangay: barangay || null,
    city,
    province: values.province,
    postal_code: postalCode || null,
    plan: values.plan,
    accept_terms: values.accept_terms,
    bot_token: botToken,
  };
  const { data } = await postJson<RegistrationResult>("/public/register", payload, opts);
  return data;
}

/** Where a new tenant signs in: `{shop site}/admin/login` (subdomain when NEXT_PUBLIC_TENANT_SITE_URL is set, else `/sites/{slug}`). */
export function adminLoginUrl(slug: string, base?: string, pattern?: string): string {
  return `${shopSiteUrl(slug, base, pattern)}/admin/login`;
}

export function isPlanId(v: string | null | undefined): v is PlanId {
  return !!v && (PLAN_IDS as readonly string[]).includes(v);
}
