import { expect, test } from "@playwright/test";
import { click, open } from "./chapter";

test("the storage", async ({ page }) => {
  const { look, next, over, read } = await open(page, "storage");
  await read(1);
  await read(2);
  await page.getByRole("button", { name: "Throw away scrap" }).click();
  await next(3);
  await page.getByRole("button", { name: "Shop", exact: true }).click();
  await page.getByRole("button", { name: /^Buy missile/i }).click();
  await page.keyboard.press("Escape");
  await next(4);
  await page.getByRole("button", { name: "Reserve 1" }).click();
  await page.waitForTimeout(300);
  await look("5-reserve");
  await page.getByRole("button", { name: "Place Storage T2" }).click();
  await click(page, "stop", 13, 14.5);
  await next(5);
  await page.getByRole("button", { name: "Understood" }).click();
  await over();
});

test("the journey", async ({ page }) => {
  const { look, next, over } = await open(page, "journey");
  await page.getByRole("button", { name: "Shop", exact: true }).click();
  await page.waitForTimeout(300);
  await look("1-shop");
  await page.getByRole("button", { name: "Buy Infirmary T1" }).click();
  await next(1);
  await page.getByRole("button", { name: /^Buy (rocket|missile)/i }).click();
  await page.keyboard.press("Escape");
  await next(2);
  await page.getByRole("button", { name: "Reserve 1" }).click();
  await page.getByRole("button", { name: "Place Infirmary T1" }).click();
  await click(page, "stop", 13, 9.5);
  await next(3);
  await page.locator(".tool.floor").click();
  await click(page, "stop", 10, 10);
  await click(page, "stop", 10, 9);
  await next(4);
  await page.getByRole("button", { name: "Jump now" }).click();
  await over();
  await expect(page.getByRole("link", { name: "Back to the title" })).toBeVisible();
});
