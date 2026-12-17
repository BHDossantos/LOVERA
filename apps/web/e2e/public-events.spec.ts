import { expect, test } from "@playwright/test";

test("public events never advertises a purchase when no events are configured", async ({ page }) => {
  const response = await page.goto("/events");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Events", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "No events are scheduled yet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Lovera" })).toHaveAttribute("href", "/welcome");
  await expect(page.getByRole("link", { name: /buy|checkout/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /buy|checkout/i })).toHaveCount(0);
});
