import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
}

const display = (page: Page) => page.getByRole("status");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(display(page)).toHaveText("0");
});

test("[EX-1] 12 + 8 = shows 20 without login", async ({ page }) => {
  await scan(page);
  await page.keyboard.type("12+8");
  await page.keyboard.press("Enter");
  await expect(display(page)).toHaveText("20");
  await scan(page);
});

test("[EX-2] divide by zero shows Thai message, C recovers", async ({ page }) => {
  await page.keyboard.type("7/0");
  await page.keyboard.press("Enter");
  await expect(display(page)).toHaveText("หารด้วยศูนย์ไม่ได้");
  await scan(page);
  await page.keyboard.press("c");
  await expect(display(page)).toHaveText("0");
  await page.keyboard.type("2+2");
  await page.keyboard.press("Enter");
  await expect(display(page)).toHaveText("4");
});

test("[EX-3] delete last digit then C", async ({ page }) => {
  await page.keyboard.type("123");
  await page.keyboard.press("Backspace");
  await expect(display(page)).toHaveText("12");
  await page.keyboard.press("Escape");
  await expect(display(page)).toHaveText("0");
});

test("[EX-4] typing 2.5 * 4 then Enter shows 10", async ({ page }) => {
  await page.keyboard.type("2.5*4");
  await page.keyboard.press("Enter");
  await expect(display(page)).toHaveText("10");
  await scan(page);
});
