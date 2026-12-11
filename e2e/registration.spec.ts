import { expect, test, type Page } from "@playwright/test";


/** Unique per run so the test never collides with earlier registrations in the dev database. */
const unique = () => `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

async function dismissCookies(page: Page) {
  await expect(page.getByRole("region", { name: "Cookie preferences" })).toHaveCount(0);
}

test.describe("business registration", () => {
  // Record a cookie choice before any page script runs so the banner never overlaps the form.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("atech-cookie-consent", "rejected"));
  });

  test("registers a business and lands on the tenant admin login", async ({ page }) => {
    const id = unique();
    const name = `E2E Cooling ${id}`;
    const slug = `e2e-cooling-${id}`;

    // The tenant app is built in Phase 5; stub its login page so the redirect target can be asserted.
    await page.route(/\/admin\/login$/, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<h1>Tenant admin login</h1>" }));

    await page.goto("/register?plan=pro");
    await dismissCookies(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Create your aircon business workspace");
    await expect(page.getByRole("radio", { name: /pro/i })).toBeChecked();

    await page.getByLabel("Business name").fill(name);
    await expect(page.getByLabel("Page address")).toHaveValue(slug);
    await expect(page.getByText("This address is available")).toBeVisible();

    const tinyPng = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
    await page.getByLabel(/Business logo/i).setInputFiles({
      name: "shop-logo.png",
      mimeType: "image/png",
      buffer: tinyPng,
    });
    await expect(page.getByText(/shop-logo\.png/i)).toBeVisible();

    await page.getByLabel("Street address").fill("12 Rizal St.");
    await page.getByRole("button", { name: /^Province/ }).click();
    await page.getByRole("combobox", { name: "Filter province" }).fill("metro");
    await page.getByRole("option", { name: "Metro Manila" }).click();
    await page.getByRole("button", { name: /^City or municipality/ }).click();
    await page.getByRole("combobox", { name: "Filter city or municipality" }).fill("marikina");
    await page.getByRole("option", { name: "City of Marikina" }).click();
    await expect(page.getByLabel("Postal code")).toHaveValue("1800");
    await page.getByRole("button", { name: /^Barangay/ }).click();
    await page.getByRole("combobox", { name: "Filter barangay" }).fill("malanday");
    await page.getByRole("option", { name: "Malanday" }).click();
    await expect(page.getByLabel("Postal code")).toHaveValue("1805");
    await page.getByLabel("First name").fill("Maria");
    await page.getByLabel("Middle name").fill("Reyes");
    await page.getByLabel("Last name").fill("Santos");
    await page.getByRole("button", { name: /^Suffix/ }).click();
    await page.getByRole("option", { name: "Jr.", exact: true }).click();
    await page.getByLabel("Email").fill(`owner+${id}@example.test`);
    await page.getByLabel("Mobile number").fill("0917 123 4567");
    await page.getByLabel("Password", { exact: true }).fill("Aircon#2026Pass");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Create my workspace" }).click();

    await expect(page.getByRole("heading", { name: `${name} is registered` })).toBeVisible();
    // Path mode lands on {app}/sites/{slug}/admin/login; subdomain mode (NEXT_PUBLIC_TENANT_SITE_URL) on {slug}.{host}/admin/login.
    await page.waitForURL((url) => url.pathname.endsWith("/admin/login") && url.href.includes(slug), { timeout: 10_000 });
    await expect(page.getByRole("heading", { name: "Tenant admin login" })).toBeVisible();
  });

  test("blocks submission with a focused error summary", async ({ page }) => {
    await page.goto("/register");
    await dismissCookies(page);
    const submit = page.getByRole("button", { name: "Create my workspace" });
    await expect(submit).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByText("Still needed before you can create your workspace:")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "Agree to the Terms of Service and Privacy Policy" })).toBeVisible();
    // Pressing it anyway (force: Playwright will not click an aria-disabled button) does not submit; it explains what is missing.
    await submit.click({ force: true });
    // Next.js renders its own role="alert" route announcer, so target the summary by its accessible name.
    const summary = page.getByRole("alert", { name: "Please fix the following" });
    await expect(summary).toBeFocused();
    await summary.getByRole("link", { name: /Email:/ }).click();
    await expect(page.getByLabel("Email")).toBeFocused();
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });

  test("reports a page address that is already taken", async ({ page, request }) => {
    // Create a business through the API, then try to claim the same address in the UI.
    const id = unique();
    const slug = `e2e-taken-${id}`;
    const res = await request.post("http://localhost:8000/v1/public/register", {
      data: { business_name: `Taken ${id}`, slug, owner_first_name: "Juan", owner_last_name: "Dela Cruz", email: `taken+${id}@example.test`, phone: "0918 555 0287", password: "Aircon#2026Pass", city: "Pasig", accept_terms: true },
    });
    expect(res.status()).toBe(201);

    await page.goto("/register");
    await dismissCookies(page);
    await page.getByLabel("Page address").fill(slug);
    await expect(page.getByText("This address is already taken.")).toBeVisible();
  });
});
