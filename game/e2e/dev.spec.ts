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
  await expect(page.getByRole("link", { name: "Ship editor" })).toBeVisible();
  await page.screenshot({ path: "e2e/output/dev.png" });
  await page.getByRole("link", { name: "Assets" }).click();

  for (const name of ["Laser", "Shield Generator", "Engine", "Oxygen Generator", "Storage", "Hull, walls, doors, shots"]) {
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

  const sheet = page.locator(".stage canvas"), large = page.locator(".preview canvas"), still = () => large.screenshot();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
  const before = await still();
  await page.waitForTimeout(300);
  expect((await still()).equals(before), "the laser moves when it shoots").toBe(false);
  await page.getByRole("button", { name: "Running" }).click();
  await page.waitForTimeout(100);
  const running = await still();
  await page.waitForTimeout(300);
  expect((await still()).equals(running), "the pump of the laser works while it is running").toBe(false);
  await page.getByRole("button", { name: "Off", exact: true }).click();
  await page.waitForTimeout(100);
  const rest = await still();
  await page.waitForTimeout(300);
  expect((await still()).equals(rest), "the laser is still when it is off").toBe(true);

  // A part is shown on the large view, by a yellow box.
  const yellow = (image: Buffer) => page.evaluate(async (source) => {
    const bitmap = await createImageBitmap(await (await fetch(source)).blob()), canvas = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
    canvas.drawImage(bitmap, 0, 0);
    const { data } = canvas.getImageData(0, 0, bitmap.width, bitmap.height);
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i]! > 170 && data[i + 1]! > 150 && data[i + 2]! < 110) count++;
    return count;
  }, `data:image/png;base64,${image.toString("base64")}`);
  await page.getByRole("link", { name: /^piston/ }).hover();
  await page.waitForTimeout(100);
  expect(await yellow(await still()), "the places of the pistons are marked").toBeGreaterThan(await yellow(rest) + 50);
  await page.mouse.move(700, 850);
  await page.waitForTimeout(100);
  expect((await still()).equals(rest), "the mark goes away").toBe(true);

  // Another tier: by a button, by the keyboard, by the sheet.
  await page.getByRole("button", { name: "T4" }).click();
  await expect(page.locator("code")).toHaveText("weapon_laser_v2_t4");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("code")).toHaveText("weapon_laser_v3_t4");
  await sheet.click({ position: { x: 200, y: 60 } });
  await expect(page.locator("code")).toHaveText("weapon_laser_v1_t1");

  // Charges: full, then one by one.
  await page.goto("/#/dev/assets/shield_generator_v1_t4");
  const level = page.locator("output");
  await expect(level).toHaveText("4 of 4");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "2 of 4" }).click();
  await expect(level).toHaveText("2 of 4");
  await page.getByRole("button", { name: "One more" }).click();
  await expect(level).toHaveText("3 of 4");
  await page.getByRole("link", { name: /^emitter/ }).hover();
  await page.waitForTimeout(150);
  await page.screenshot({ path: "e2e/output/level.png" });
  await page.getByRole("button", { name: "Empty" }).click();
  await expect(level).toHaveText("0 of 4");
  expect(errors).toEqual([]);
});
