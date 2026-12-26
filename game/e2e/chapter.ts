import { expect, type Page } from "@playwright/test";

/** What each view shows around the middle of its ship, in tiles: the ship of the player with its shield, the enemy, and the yard. */
const VIEWS = {
  own: { frame: ".room", middle: [12.5, 11.77], size: [7.67, 11] },
  foe: { frame: ".scope", middle: [12.5, 12.16], size: [7.27, 9.8] },
  yard: { frame: ".room", middle: [12.5, 12], size: [8, 11] },
  // With a launcher out of the left side.
  stop: { frame: ".room", middle: [12, 12], size: [9, 11] },
} as const;

/** Where the middle of a tile is on the screen. */
export async function spot(page: Page, view: keyof typeof VIEWS, x: number, y: number): Promise<[number, number]> {
  const { frame, middle, size } = VIEWS[view], box = (await page.locator(frame).boundingBox())!;
  const scale = Math.min(1.6 * 128, box.width / size[0], box.height / size[1]);
  return [box.x + box.width / 2 + (x + .5 - middle[0]) * scale, box.y + box.height / 2 + (y + .5 - middle[1]) * scale];
}
export const click = async (page: Page, view: keyof typeof VIEWS, x: number, y: number) => page.mouse.click(...await spot(page, view, x, y));

/** The frames of a lesson that go out of the panel of what they show. */
const framesOut = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-lit], [data-seen]")].flatMap((shown) => {
  const panel = shown.closest(".plates > *");
  if (!shown.offsetWidth || !panel) return [];
  const { outlineOffset, outlineWidth, outlineStyle } = getComputedStyle(shown), room = parseFloat(outlineOffset) + parseFloat(outlineWidth);
  const [a, b] = [shown, panel].map((e) => e.getBoundingClientRect()) as [DOMRect, DOMRect];
  const isInside = a.left - room >= b.left && a.top - room >= b.top && a.right + room <= b.right && a.bottom + room <= b.bottom;
  return isInside && outlineStyle === "solid" ? [] : [`${shown.className} in ${panel.className}`];
}));

/** Opens a chapter, and says when its steps are done. */
export async function open(page: Page, id: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`/#/tutorial/${id}`);
  const text = page.locator(".guide p"), done = page.locator(".guide .steps .on");
  const look = (name: string) => page.screenshot({ path: `e2e/output/tutorial-${id}-${name}.png` });
  // First, what the chapter is about.
  const briefing = page.locator(".briefing");
  await expect(briefing).toBeVisible();
  await page.waitForTimeout(300);
  await look("0");
  await briefing.getByRole("button", { name: "Start" }).click();
  await expect(text).not.toBeEmpty();
  await page.waitForTimeout(600);
  await look("1");
  expect(await framesOut(page), "step 1").toEqual([]);
  /** The step is checked, then the next one comes. */
  const next = async (step: number, timeout = 15_000) => {
    await expect(done).toHaveCount(step, { timeout });
    if (await page.locator(".steps .now").count() === 0) await page.waitForTimeout(1500);
    await page.waitForTimeout(300);
    expect(await framesOut(page), `step ${step + 1}`).toEqual([]);
    if (await page.locator(".summary").count() === 0) await look(String(step + 1));
  };
  return {
    look, next,
    /** A rule to read: its button is what to click. */
    async read(step: number) {
      const understood = page.getByRole("button", { name: "Understood" });
      await expect(understood).toHaveAttribute("data-lit");
      await expect(page.locator(".lure")).toHaveCount(1);
      await understood.click();
      await next(step);
    },
    async over() {
      const summary = page.locator(".summary");
      await expect(summary).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(400);
      await look("end");
      await expect(summary).toBeInViewport({ ratio: 1 });
      expect(await summary.locator("li").count()).toBeGreaterThan(3);
      // Neither a frame nor an arrow is left behind it, and nothing makes the page scroll.
      await expect(page.locator("[data-lit], [data-seen], .lure")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    },
  };
}
