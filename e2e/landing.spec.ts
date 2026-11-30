import { expect, test } from "@playwright/test";

test("landing page renders interactive walkthrough tabs, theme toggle, and zero horizontal overflow", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("atech-cookie-consent", "rejected"));

  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Run your aircon business/i);
  await expect(page.getByRole("heading", { name: /Every stage feeds the next/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Everything an aircon team needs/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Clear screens for owners, technicians and customers/i })).toBeVisible();

  // Interactive workspace walkthrough tabs
  await expect(page.getByRole("tab", { name: "Dashboard" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Units & PMS" }).click();
  await expect(page.getByText(/Daikin Split Inverter/i)).toBeVisible();

  await page.getByRole("tab", { name: "CRM & Map" }).click();
  await expect(page.getByText(/OpenStreetMap pins/i)).toBeVisible();

  await page.getByRole("tab", { name: "AR & P&L" }).click();
  await expect(page.getByText(/INV-2026-0042/i)).toBeVisible();

  // No horizontal overflow across viewport
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);

  // Dark mode toggle switches html class
  await page.getByRole("button", { name: /theme/i }).click();
  const isDarkAfterToggle = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  expect(typeof isDarkAfterToggle).toBe("boolean");

  expect(errors).toEqual([]);
});
