import { expect, test, type Page } from "@playwright/test";
import { openHar } from "./helpers";

// Narrow windows collapse the header toolbar (#182):
// < 1040 px: group labels hidden, < 820 px: actions in the kebab menu (⋮)

const nav = (page: Page) => page.locator("nav");
const kebab = (page: Page) =>
  nav(page).getByRole("button", { name: "More actions" });
const menu = (page: Page) => page.getByRole("group", { name: "More actions" });

async function noSidewaysOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const nav = document.querySelector("nav")!;
    return {
      page: document.documentElement.scrollWidth > window.innerWidth,
      nav: nav.scrollWidth > nav.clientWidth,
    };
  });
  expect(overflow).toEqual({ page: false, nav: false });
}

test.beforeEach(async ({ page }) => {
  await openHar(page);
});

test("wide window shows labels and all icons, no kebab menu", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 700 });
  await expect(nav(page).getByText("List", { exact: true })).toBeVisible();
  await expect(nav(page).getByRole("button", { name: "Filter list" })).toBeVisible();
  await expect(kebab(page)).toBeHidden();
});

test("medium window hides the labels but keeps the icons", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await expect(nav(page).getByText("List", { exact: true })).toBeHidden();
  await expect(nav(page).getByRole("button", { name: "Filter list" })).toBeVisible();
  await expect(nav(page).getByRole("button", { name: "Settings" })).toBeVisible();
  await expect(kebab(page)).toBeHidden();
  await noSidewaysOverflow(page);
});

test("narrow window moves actions and settings into the kebab menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 700, height: 700 });
  await expect(nav(page).getByRole("button", { name: "Search" })).toBeVisible();
  await expect(nav(page).getByRole("button", { name: "Filter list" })).toBeHidden();
  await expect(nav(page).getByRole("button", { name: "Settings" })).toBeHidden();
  await noSidewaysOverflow(page);

  await kebab(page).click();
  await expect(menu(page)).toBeVisible();
  for (const name of ["Filter list", "Sort list", "Export HAR", "Settings"]) {
    await expect(menu(page).getByRole("button", { name })).toBeVisible();
  }
  const box = (await menu(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(700);
});

test("a toggle in the kebab menu works and shows its state", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 700 });
  await kebab(page).click();
  const filter = menu(page).getByRole("button", { name: "Filter list" });
  const before = await filter.getAttribute("aria-pressed");
  await filter.click();
  await expect(filter).not.toHaveAttribute("aria-pressed", before ?? "");
  // the menu stays open after a toggle, Escape closes it
  await expect(menu(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu(page)).toBeHidden();
});

test("settings opens from the kebab menu and stays open", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 700 });
  await kebab(page).click();
  await menu(page).getByRole("button", { name: "Settings" }).click();
  await expect(menu(page)).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
});
