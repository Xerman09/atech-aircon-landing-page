import { expect, test } from "@playwright/test";

test("provider directory filters by city through the searchable dropdown", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("atech-cookie-consent", "rejected"));
  await page.goto("/providers");

  await expect(page.getByText(/providers? found/)).toBeVisible();
  await page.getByRole("button", { name: /^City/ }).click();
  await page.getByRole("combobox", { name: "Filter city" }).fill("pas");
  await page.getByRole("option", { name: "Pasig" }).click();

  await expect(page).toHaveURL(/city=Pasig/);
  await expect(page.getByRole("heading", { name: "Frostline Cooling" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Snowcap Aircon Davao" })).toHaveCount(0);
});

test("cookie banner offers equal choices and remembers the answer", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByRole("region", { name: "Cookie preferences" });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Reject non essential" }).click();
  await expect(banner).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Cookie preferences" })).toHaveCount(0);
});
