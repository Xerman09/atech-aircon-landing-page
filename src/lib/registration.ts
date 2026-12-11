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

export interface RegistrationValues {
  business_name: string;
  slug: string;
  logo?: File | null;
  owner_name: string;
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

export function passwordError(password: string): string | null {
  if (!password) return "Enter a password.";
  if ([...password].length < 10) return "Use at least 10 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Include at least one letter and one number.";
  return null;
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
    case "owner_name": {
      const n = values.owner_name.trim().length;
      return n === 0 ? "Enter the account owner's full name." : n < 2 || n > 150 ? "Use 2 to 150 characters." : null;
    }
    case "email":
      return emailError(values.email);
    case "phone":
      return phoneError(values.phone);
    case "password":
      return passwordError(values.password);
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

export const FIELD_ORDER: RegistrationField[] = ["business_name", "slug", "logo", "address_line", "barangay", "city", "province", "postal_code", "owner_name", "email", "phone", "password", "plan", "accept_terms"];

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
  const ownerName = values.owner_name.trim();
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
    formData.set("owner_name", ownerName);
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
    owner_name: ownerName,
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
