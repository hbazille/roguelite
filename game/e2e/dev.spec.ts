import { expect, test } from "@playwright/test";

test("from the title to an animated object", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "e2e/output/home.png" });
  await page.getByRole("link", { name: "Development" }).click();
  await expect(page.getByRole("button", { name: "Ship editor" })).toBeDisabled();
  await page.screenshot({ path: "e2e/output/dev.png" });
  await page.getByRole("link", { name: "Assets" }).click();

  for (const name of ["Laser", "Battery", "Engine", "Oxygen Generator", "Missile Storage", "Hull, walls, doors, shots"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(400);
    await page.screenshot({ path: `e2e/output/assets-${name.split(/\W/)[0]}.png` });
  }

  // Leave while a sheet is loading, then come back by its address.
  await page.getByRole("button", { name: "Sensors" }).click();
  await page.getByRole("link", { name: "Development" }).click();
  await page.goto("/#/dev/assets/weapon_laser_v2_t3");
  await expect(page.locator("code")).toHaveText("weapon_laser_v2_t3");

  const canvas = page.locator("canvas"), still = () => canvas.screenshot();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
  const before = await still();
  await page.waitForTimeout(300);
  expect((await still()).equals(before), "the laser moves when it shoots").toBe(false);
  await page.getByRole("button", { name: "At rest" }).click();
  await page.waitForTimeout(100);
  const rest = await still();
  await page.waitForTimeout(300);
  expect((await still()).equals(rest), "the laser is still at rest").toBe(true);

  // The sheet opened at the row of the address, v2. Click on another tier.
  await canvas.click({ position: { x: 200, y: 100 } });
  await expect(page.locator("code")).toHaveText("weapon_laser_v2_t1");
  expect(errors).toEqual([]);
});
