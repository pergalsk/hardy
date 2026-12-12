import { expect, test } from "@playwright/test";
import { headerIcon, openHar } from "./helpers";

// App version (#127): `<package version>-<short hash> (<YYYYMMDDHHmm>)`
const VERSION = /^\d+\.\d+\.\d+-([0-9a-f]{7}|unknown) \(\d{12}\)$/;

test("start screen footer shows the app version", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#footer").getByTestId("app-version")).toHaveText(
    VERSION,
  );
});

test("settings shows app info with the same version", async ({ page }) => {
  await page.goto("/");
  const footerVersion = await page
    .locator("#footer")
    .getByTestId("app-version")
    .textContent();

  await headerIcon(page, "settings-outline-rounded").click();
  const dialog = page.getByRole("dialog", { name: "Settings" });
  await expect(dialog.getByAltText("HARDY logo")).toBeVisible();
  await expect(dialog.getByText("HARDY", { exact: true })).toBeVisible();
  await expect(dialog.getByText("App for viewing HAR files")).toBeVisible();
  await expect(dialog.getByTestId("app-version")).toHaveText(
    `Version ${footerVersion}`,
  );
});

test("footer hides the version when a file is open", async ({ page }) => {
  await openHar(page);
  await expect(page.locator("#footer").getByTestId("app-version")).toHaveCount(
    0,
  );
});
