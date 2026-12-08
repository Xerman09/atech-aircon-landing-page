import { describe, expect, it, vi } from "vitest";
import { ApiError, fetchLocations, fetchProviders, providerParams } from "./api";
import { storefrontUrl } from "./site";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("providerParams", () => {
  it("drops empty filters and page 1", () => {
    expect(providerParams({ q: "  ", city: "Pasig", barangay: "", page: 1, perPage: 12 })).toEqual({ city: "Pasig", per_page: "12" });
    expect(providerParams({ q: " cool ", page: 3 })).toEqual({ q: "cool", page: "3" });
  });
});

describe("fetchProviders", () => {
  it("calls the public endpoint with encoded params and returns items + meta", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      json(200, { success: true, data: [{ slug: "cool-air", name: "Cool Air" }], meta: { page: 2, per_page: 12, total: 13, total_pages: 2 }, error: null }),
    );
    const res = await fetchProviders({ city: "Quezon City", page: 2 }, { fetcher, baseUrl: "https://api.test/v1/" });
    expect(fetcher).toHaveBeenCalledWith("https://api.test/v1/public/providers?city=Quezon+City&page=2", expect.objectContaining({ headers: { Accept: "application/json" } }));
    expect(res.items).toHaveLength(1);
    expect(res.meta.total_pages).toBe(2);
  });

  it("surfaces the API error message", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(422, { success: false, data: null, meta: null, error: { code: "validation_failed", message: "The request contains invalid fields." } }));
    await expect(fetchProviders({}, { fetcher })).rejects.toMatchObject({ status: 422, code: "validation_failed", message: "The request contains invalid fields." });
  });

  it("maps 429 to a friendly rate limit message", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(429, { success: false, data: null, meta: null, error: { code: "rate_limited", message: "x" } }));
    await expect(fetchProviders({}, { fetcher })).rejects.toMatchObject({ status: 429, code: "rate_limited" });
  });

  it("maps network failures to a retryable message", async () => {
    const fetcher = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const err = await fetchProviders({}, { fetcher }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe("network_error");
  });

  it("handles non JSON responses", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("<html>502</html>", { status: 502 }));
    await expect(fetchProviders({}, { fetcher })).rejects.toMatchObject({ status: 502 });
  });
});

describe("fetchLocations", () => {
  it("returns location groups", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(200, { success: true, data: [{ city: "Pasig", barangays: ["Kapitolyo"] }], meta: null, error: null }));
    await expect(fetchLocations({ fetcher, baseUrl: "https://api.test/v1" })).resolves.toEqual([{ city: "Pasig", barangays: ["Kapitolyo"] }]);
  });
});

describe("storefrontUrl", () => {
  it("uses the shop's own subdomain when a {slug} pattern is set", () => {
    expect(storefrontUrl("cool-air", "https://aircon-atech-app.vercel.app", "https://{slug}.aircon.atech.com/")).toBe("https://cool-air.aircon.atech.com");
  });
  it("falls back to the /sites/ path when the pattern has no {slug}", () => {
    expect(storefrontUrl("cool-air", "https://aircon-atech-app.vercel.app", "https://aircon.atech.com")).toBe("https://aircon-atech-app.vercel.app/sites/cool-air");
  });
  it("builds the tenant path URL", () => {
    expect(storefrontUrl("cool-air", "https://aircon-atech-app.vercel.app/")).toBe("https://aircon-atech-app.vercel.app/sites/cool-air");
  });
});
