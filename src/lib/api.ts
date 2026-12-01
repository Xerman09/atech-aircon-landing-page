import { siteConfig } from "./site";

/** Standard API envelope: { success, data, meta, error }. */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  meta: Record<string, unknown> | null;
  error: { code: string; message: string; details?: Record<string, unknown> } | null;
}

export interface Provider {
  slug: string;
  name: string;
  phone: string | null;
  email: string | null;
  barangay: string | null;
  city: string | null;
  province: string | null;
  logo_path: string | null;
  primary_color: string | null;
  accent_color: string | null;
  coverage_areas: { city: string; barangays: string[] }[];
}

export interface PageMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface LocationGroup {
  city: string;
  barangays: string[];
}

export interface ProviderQuery {
  q?: string;
  city?: string;
  barangay?: string;
  page?: number;
  perPage?: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    /** Per-field messages from a 409/422 response (`error.details.fields`). */
    public readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Fetcher = typeof fetch;

export interface RequestOptions {
  signal?: AbortSignal;
  fetcher?: Fetcher;
  baseUrl?: string;
}

async function request<T>(path: string, params: Record<string, string>, opts: RequestOptions & { method?: "GET" | "POST"; body?: unknown } = {}): Promise<{ data: T; meta: ApiEnvelope<T>["meta"] }> {
  const base = (opts.baseUrl ?? siteConfig.apiUrl).replace(/\/+$/, "");
  const qs = new URLSearchParams(params).toString();
  const url = `${base}${path}${qs ? `?${qs}` : ""}`;
  const init: RequestInit = { method: opts.method ?? "GET", headers: { Accept: "application/json" }, signal: opts.signal };
  if (opts.body !== undefined) {
    if (typeof FormData !== "undefined" && opts.body instanceof FormData) {
      init.body = opts.body;
    } else {
      init.headers = { Accept: "application/json", "Content-Type": "application/json" };
      init.body = JSON.stringify(opts.body);
    }
  }
  let res: Response;
  try {
    res = await (opts.fetcher ?? fetch)(url, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError("We could not reach the server. Check your connection and try again.", 0, "network_error");
  }
  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await res.json()) as ApiEnvelope<T>;
  } catch {
    body = null;
  }
  if (!res.ok || !body || !body.success || body.data === null) {
    if (res.status === 429) {
      throw new ApiError("Too many requests in a short time. Please wait a little and try again.", 429, "rate_limited");
    }
    const fields = body?.error?.details?.fields;
    throw new ApiError(
      body?.error?.message ?? "Something went wrong. Please try again.",
      res.status,
      body?.error?.code ?? "unknown_error",
      fields && typeof fields === "object" ? (fields as Record<string, string>) : {},
    );
  }
  return { data: body.data, meta: body.meta };
}

/** Builds query params for the provider list, dropping empty filters. */
export function providerParams(query: ProviderQuery): Record<string, string> {
  const params: Record<string, string> = {};
  if (query.q?.trim()) params.q = query.q.trim();
  if (query.city?.trim()) params.city = query.city.trim();
  if (query.barangay?.trim()) params.barangay = query.barangay.trim();
  if (query.page && query.page > 1) params.page = String(query.page);
  if (query.perPage) params.per_page = String(query.perPage);
  return params;
}

export async function fetchProviders(query: ProviderQuery, opts: RequestOptions = {}): Promise<{ items: Provider[]; meta: PageMeta }> {
  const { data, meta } = await request<Provider[]>("/public/providers", providerParams(query), opts);
  const m = (meta ?? {}) as Partial<PageMeta>;
  return {
    items: data,
    meta: { page: m.page ?? 1, per_page: m.per_page ?? data.length, total: m.total ?? data.length, total_pages: m.total_pages ?? 1 },
  };
}

export async function fetchLocations(opts: RequestOptions = {}): Promise<LocationGroup[]> {
  const { data } = await request<LocationGroup[]>("/public/providers/locations", {}, opts);
  return data;
}

/** POST JSON helper for other modules (registration). */
export function postJson<T>(path: string, body: unknown, opts: RequestOptions = {}) {
  return request<T>(path, {}, { ...opts, method: "POST", body });
}

/** POST multipart FormData helper for file-upload registrations. */
export function postFormData<T>(path: string, body: FormData, opts: RequestOptions = {}) {
  return request<T>(path, {}, { ...opts, method: "POST", body });
}

/** GET helper for other modules. */
export function getJson<T>(path: string, params: Record<string, string> = {}, opts: RequestOptions = {}) {
  return request<T>(path, params, opts);
}
