import { describe, expect, it, vi } from "vitest";
import { PASSWORD_RULES, adminLoginUrl, ownerFullName, validateField, checkSlug, emailError, passwordError, phoneError, slugError, submitRegistration, suggestSlug, validateAll, type RegistrationValues } from "./registration";

const valid: RegistrationValues = {
  business_name: "Cool Breeze Aircon",
  slug: "cool-breeze",
  owner_first_name: "Maria",
  owner_middle_name: "",
  owner_last_name: "Santos",
  owner_suffix: "",
  email: "maria@coolbreeze.test",
  phone: "0917 123 4567",
  password: "Aircon#2026Pass",
  address_line: "",
  barangay: "Malanday",
  city: "Marikina",
  province: "Metro Manila",
  postal_code: "",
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
    expect(passwordError("")).toBe("Enter a password.");
    expect(passwordError("Short#1a")).toMatch(/12 characters/);
    expect(passwordError("aircon#2026pass")).toMatch(/uppercase/);
    expect(passwordError("AIRCON#2026PASS")).toMatch(/lowercase/);
    expect(passwordError("Aircon#Cooling!")).toMatch(/number/);
    expect(passwordError("Aircon2026Pass1")).toMatch(/symbol/);
    expect(passwordError("Aircon#2026Pass")).toBeNull();
    expect(passwordError("Ñandú#26ab")).toMatch(/12 characters/);
    expect(passwordError("Ñandú#2026Passé")).toBeNull();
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
    const errors = validateAll({ ...valid, business_name: "", slug: "", owner_first_name: "", owner_last_name: "", email: "", phone: "", password: "", barangay: "", city: "", province: "", accept_terms: false });
    expect(Object.keys(errors).sort()).toEqual(["accept_terms", "barangay", "business_name", "city", "email", "owner_first_name", "owner_last_name", "password", "phone", "province", "slug"]);
    expect(validateAll({ ...valid, province: "Atlantis" }).province).toBe("Choose a province from the list.");
    expect(validateAll({ ...valid, postal_code: "24A1" }).postal_code).toBe("Enter the 4-digit postal code.");
    expect(validateAll({ ...valid, postal_code: "2441", address_line: "12 Rizal St." })).toEqual({});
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
    await submitRegistration({ ...valid, business_name: "  Cool Breeze Aircon ", address_line: "  12   Rizal St. ", postal_code: " " }, "tok", { fetcher, baseUrl: "https://api.test/v1" });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.test/v1/public/register");
    expect(init.method).toBe("POST");
    const body = JSON.parse(init.body);
    expect(body).not.toHaveProperty("owner_name");
    expect(body).toMatchObject({ owner_first_name: "Maria", owner_middle_name: null, owner_last_name: "Santos", owner_suffix: null, business_name: "Cool Breeze Aircon", address_line: "12 Rizal St.", barangay: "Malanday", city: "Marikina", province: "Metro Manila", postal_code: null, bot_token: "tok", accept_terms: true });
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
  it("checks each part of the owner's name", () => {
    expect(validateField("owner_first_name", { ...valid, owner_first_name: " " })).toBe("Enter your first name.");
    expect(validateField("owner_last_name", { ...valid, owner_last_name: "" })).toBe("Enter your last name.");
    expect(validateField("owner_middle_name", { ...valid, owner_middle_name: "" })).toBeNull();
    expect(validateField("owner_first_name", { ...valid, owner_first_name: "Ma. Cristina" })).toBeNull();
    expect(validateField("owner_last_name", { ...valid, owner_last_name: "O'Neil-Dela Cruz" })).toBeNull();
    expect(validateField("owner_last_name", { ...valid, owner_last_name: "Peñaflor" })).toBeNull();
    expect(validateField("owner_first_name", { ...valid, owner_first_name: "Maria2" })).toMatch(/letters/);
    expect(validateField("owner_suffix", { ...valid, owner_suffix: "Esq." })).toBe("Choose a suffix from the list.");
    expect(validateField("owner_suffix", { ...valid, owner_suffix: "Jr." })).toBeNull();
    expect(ownerFullName({ owner_first_name: " Juan ", owner_middle_name: "", owner_last_name: "Dela  Cruz", owner_suffix: "Jr." })).toBe("Juan Dela Cruz Jr.");
  });
  it("keeps the owner's name and email out of the password", () => {
    const ctx = { owner_first_name: "Maria", owner_middle_name: "", owner_last_name: "Dela Cruz", email: "cool.breeze@example.test" };
    expect(passwordError("Maria#2026Pass", ctx)).toBe("Do not use your name or email in your password.");
    expect(passwordError("xCRUZ#2026Pass", ctx)).toBe("Do not use your name or email in your password.");
    expect(passwordError("Breeze#2026Pass", ctx)).toBe("Do not use your name or email in your password.");
    expect(passwordError("Aircon#2026Pass", ctx)).toBeNull();
    // validateField passes the form's own name and email.
    expect(validateField("password", { ...valid, password: "Santos#2026Pass" })).toMatch(/name or email/);
    const met = (pw: string) => PASSWORD_RULES.filter((r) => r.met(pw, ctx)).map((r) => r.id);
    expect(met("")).toEqual([]);
    expect(met("abc")).toEqual(["lower", "personal"]);
    expect(met("Aircon#2026Pass")).toEqual(["length", "upper", "lower", "number", "symbol", "personal"]);
  });
});
