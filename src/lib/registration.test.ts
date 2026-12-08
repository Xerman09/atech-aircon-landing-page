import { describe, expect, it, vi } from "vitest";
import { adminLoginUrl, checkSlug, emailError, passwordError, phoneError, slugError, submitRegistration, suggestSlug, validateAll, type RegistrationValues } from "./registration";

const valid: RegistrationValues = {
  business_name: "Cool Breeze Aircon",
  slug: "cool-breeze",
  owner_name: "Maria Santos",
  email: "maria@coolbreeze.test",
  phone: "0917 123 4567",
  password: "Aircon2026pass",
  city: "Marikina",
  barangay: "",
  plan: "starter",
  accept_terms: true,
};

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe("slug rules (mirror the API)", () => {
  it("suggests slugs from business names, stripping accents and punctuation", () => {
    expect(suggestSlug("Cool Breeze Aircon, Inc.")).toBe("cool-breeze-aircon-inc");
    expect(suggestSlug("  Piñas  Aircon!! ")).toBe("pinas-aircon");
    expect(suggestSlug("x".repeat(60)).length).toBe(40);
  });

  it("rejects bad formats and reserved names", () => {
    expect(slugError("cool-breeze-2")).toBeNull();
    for (const bad of ["ab", "Cool", "-cool", "cool-", "cool--air", "cool_air", "a".repeat(41), "admin", "www", "super-admin"]) {
      expect(slugError(bad), bad).not.toBeNull();
    }
  });
});

describe("field rules", () => {
  it("checks password policy", () => {
    expect(passwordError("short1")).toMatch(/10 characters/);
    expect(passwordError("onlyletterspass")).toMatch(/letter and one number/);
    expect(passwordError("Aircon2026pass")).toBeNull();
  });

  it("checks phone and email", () => {
    expect(phoneError("0917 123 4567")).toBeNull();
    expect(phoneError("+63 (917) 123-4567")).toBeNull();
    expect(phoneError("12")).not.toBeNull();
    expect(phoneError("call me")).not.toBeNull();
    expect(emailError("name@example.com")).toBeNull();
    expect(emailError("name@")).not.toBeNull();
  });

  it("validateAll returns nothing for valid input and every problem for empty input", () => {
    expect(validateAll(valid)).toEqual({});
    const errors = validateAll({ ...valid, business_name: "", slug: "", owner_name: "", email: "", phone: "", password: "", city: "", accept_terms: false });
    expect(Object.keys(errors).sort()).toEqual(["accept_terms", "business_name", "city", "email", "owner_name", "password", "phone", "slug"]);
    const badLogo = new File(["pdf"], "logo.pdf", { type: "application/pdf" });
    expect(validateAll({ ...valid, logo: badLogo }).logo).toMatch(/JPEG, PNG or WebP/i);
  });
});

describe("API calls", () => {
  it("checks slug availability", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(200, { success: true, data: { slug: "cool-breeze", available: false, reason: "This address is already taken." }, meta: null, error: null }));
    await expect(checkSlug("cool-breeze", { fetcher, baseUrl: "https://api.test/v1" })).resolves.toMatchObject({ available: false });
    expect(fetcher.mock.calls[0][0]).toBe("https://api.test/v1/public/slugs/cool-breeze");
  });

  it("posts a trimmed payload with the bot token", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(201, { success: true, data: { business: { slug: "cool-breeze" } }, meta: null, error: null }));
    await submitRegistration({ ...valid, business_name: "  Cool Breeze Aircon ", barangay: "  " }, "tok", { fetcher, baseUrl: "https://api.test/v1" });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.test/v1/public/register");
    expect(init.method).toBe("POST");
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ business_name: "Cool Breeze Aircon", barangay: null, bot_token: "tok", accept_terms: true });
  });

  it("surfaces server field errors", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      json(409, { success: false, data: null, meta: null, error: { code: "slug_taken", message: "That page address is already taken.", details: { fields: { slug: "This address is already taken." } } } }),
    );
    await expect(submitRegistration(valid, null, { fetcher })).rejects.toMatchObject({ status: 409, fields: { slug: "This address is already taken." } });
  });

  it("uploads multipart FormData when a business logo file is attached", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(201, { success: true, data: { business: { slug: "cool-breeze", logo_path: "/v1/public/uploads/1/logo-abc.png" } }, meta: null, error: null }));
    const logo = new File(["png"], "shop-logo.png", { type: "image/png" });
    await submitRegistration({ ...valid, logo }, "tok", { fetcher, baseUrl: "https://api.test/v1" });
    const [, init] = fetcher.mock.calls[0];
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("logo")).toBe(logo);
    expect((init.body as FormData).get("accept_terms")).toBe("true");
  });
});

describe("adminLoginUrl", () => {
  it("sends the owner to their own subdomain when a {slug} pattern is set", () => {
    expect(adminLoginUrl("cool-breeze", "https://aircon-atech-app.vercel.app", "https://{slug}.aircon.atech.com")).toBe("https://cool-breeze.aircon.atech.com/admin/login");
    expect(adminLoginUrl("cool-breeze", "http://localhost:3012", "http://{slug}.localhost:3012")).toBe("http://cool-breeze.localhost:3012/admin/login");
  });
  it("builds the tenant admin login URL", () => {
    expect(adminLoginUrl("cool-breeze", "https://aircon-atech-app.vercel.app/")).toBe("https://aircon-atech-app.vercel.app/sites/cool-breeze/admin/login");
  });
});
