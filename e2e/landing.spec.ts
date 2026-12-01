import { expect, test } from "@playwright/test";

test("landing page renders photography-led sections, city links, interactive walkthrough tabs, theme toggle, and zero overflow", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("atech-cookie-consent", "rejected"));

  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");

  // Defaults to daylight light theme cleanly
  const startsLight = await page.evaluate(() => !document.documentElement.classList.contains("dark"));
  expect(startsLight).toBe(true);

  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Book trusted aircon care/i);
  await expect(page.getByRole("heading", { name: /Cleaning, repair and installation tracked cleanly/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /From web inquiry to paid receipt/i })).toBeVisible();

  // Quick city directory link navigates directly to filtered providers
  await expect(page.getByRole("link", { name: "Makati", exact: true })).toHaveAttribute("href", "/providers?city=Makati");

  // Interactive workspace walkthrough tabs inside platform showcase
  await expect(page.getByRole("tab", { name: "Dashboard" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Units & PMS" }).click();
  await expect(page.getByText(/Daikin Split Inverter/i)).toBeVisible();

  await page.getByRole("tab", { name: "CRM & Map" }).click();
  await expect(page.getByText(/OpenStreetMap pins • Metro Manila/i)).toBeVisible();

  await page.getByRole("tab", { name: "AR & P&L" }).click();
  await expect(page.getByText(/INV-2026-0042/i)).toBeVisible();

  // No horizontal overflow across viewport
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);

  // Dark mode toggle switches html class on demand
  await page.getByRole("button", { name: /theme/i }).click();
  const isDarkAfterToggle = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  expect(isDarkAfterToggle).toBe(true);

  expect(errors).toEqual([]);
});
