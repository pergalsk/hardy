import fs from "node:fs";
import {
  test,
  expect,
  type FileChooser,
  type Locator,
  type Page,
} from "@playwright/test";
import {
  detailTab,
  filterInput,
  fixturePath,
  headerIcon,
  listRow,
  openHar,
  selectFile,
} from "./helpers";

const tab = (page: Page, label: string) =>
  page.getByRole("tab").filter({ hasText: label });

const closeButton = (tabLocator: Locator) =>
  tabLocator.locator(".material-symbols--close-rounded");

const addTab = (page: Page) =>
  page.getByRole("button", { name: "Open another file" });

const headerOpen = (page: Page) =>
  page.getByRole("button", { name: "Open file" });

/** Rows and inputs of the shown file only (other files stay mounted, hidden). */
const shown = (locator: Locator) => locator.locator("visible=true");

const urlFilter = (page: Page) =>
  shown(page.locator("input[type=text]")).first();

const rows = (page: Page) => shown(page.locator("[data-row-id]"));

async function chooseFiles(
  page: Page,
  trigger: Locator,
  files: Parameters<FileChooser["setFiles"]>[0],
) {
  const chooserPromise = page.waitForEvent("filechooser");
  await trigger.click();
  const chooser = await chooserPromise;
  await chooser.setFiles(files);
}

async function openSecond(page: Page) {
  await chooseFiles(page, headerOpen(page), fixturePath("second.har"));
  await expect(tab(page, "second.har")).toBeVisible();
}

test.describe("multiple open files", () => {
  test.beforeEach(async ({ page }) => {
    await openHar(page);
  });

  test("header Open button opens a second file as the active tab", async ({
    page,
  }) => {
    await openSecond(page);

    await expect(tab(page, "basic.har")).toHaveAttribute(
      "aria-selected",
      "false",
    );
    await expect(tab(page, "second.har")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(rows(page)).toHaveCount(1);
    await expect(page.locator("#footer")).toContainText("Entries: 1");
  });

  test("'+' tab after the last tab opens another file", async ({ page }) => {
    await chooseFiles(page, addTab(page), fixturePath("second.har"));

    await expect(tab(page, "second.har")).toBeVisible();
    await expect(rows(page)).toHaveCount(1);
  });

  test("several files at once open as tabs, the last one is active", async ({
    page,
  }) => {
    await page.goto("/");
    await chooseFiles(page, page.getByRole("button", { name: "Open HAR file" }), [
      fixturePath("basic.har"),
      fixturePath("second.har"),
    ]);

    await expect(tab(page, "second.har")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByRole("tab")).toHaveText(["basic.har", "second.har"]);
  });

  test("files dropped anywhere on the page open as tabs", async ({ page }) => {
    const second = fs.readFileSync(fixturePath("second.har"), "utf-8");
    const dataTransfer = await page.evaluateHandle((text) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([text], "dropped.har"));
      return transfer;
    }, second);

    await page.locator("#footer").dispatchEvent("drop", { dataTransfer });

    await expect(tab(page, "dropped.har")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(rows(page)).toHaveCount(1);
  });

  test("the same file switches to its open tab", async ({ page }) => {
    await openSecond(page);

    await chooseFiles(page, headerOpen(page), fixturePath("basic.har"));

    await expect(tab(page, "basic.har")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByRole("tab")).toHaveCount(2);
  });

  test("a different file with the same name gets a numbered label", async ({
    page,
  }) => {
    const buffer = fs.readFileSync(fixturePath("second.har"));
    const sameName = { name: "basic.har", mimeType: "application/json", buffer };
    await chooseFiles(page, headerOpen(page), sameName);
    await expect(tab(page, "basic (1).har")).toBeVisible();

    await chooseFiles(page, headerOpen(page), {
      ...sameName,
      buffer: Buffer.from(buffer.toString().replace("40", "41")),
    });
    await expect(tab(page, "basic (2).har")).toBeVisible();
    await expect(page.getByRole("tab")).toHaveText([
      "basic.har",
      "basic (1).har",
      "basic (2).har",
    ]);
  });

  test("middle click closes a tab and selects the previous one", async ({
    page,
  }) => {
    await openSecond(page);

    await tab(page, "second.har").click({ button: "middle" });

    await expect(tab(page, "second.har")).toHaveCount(0);
    await expect(tab(page, "basic.har")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(rows(page)).toHaveCount(6);
  });

  test("closing a tab asks nothing", async ({ page }) => {
    await openSecond(page);
    let dialogs = 0;
    page.on("dialog", (dialog) => {
      dialogs++;
      void dialog.dismiss();
    });

    await closeButton(tab(page, "second.har")).click();

    await expect(tab(page, "second.har")).toHaveCount(0);
    expect(dialogs).toBe(0);
  });

  test("tab tooltip shows name, size, last modified and entries", async ({
    page,
  }) => {
    const size = fs.statSync(fixturePath("basic.har")).size;
    await tab(page, "basic.har").hover();

    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toContainText("basic.har");
    await expect(tooltip).toContainText(`Size: ${(size / 1024).toFixed(2)} kB`);
    await expect(tooltip).toContainText("Modified:");
    await expect(tooltip).toContainText("Entries: 6");
  });

  test("every file keeps its own state", async ({ page }) => {
    // work with the first file
    await listRow(page, 1).click();
    await detailTab(page, "Response").click();
    await filterInput(page, "url").fill("api.example.com");
    await headerIcon(page, "sort-rounded").click();
    await page.getByRole("button", { name: "URL", exact: true }).click();

    // a new file starts with defaults, not with the state of the first one
    await openSecond(page);
    await expect(urlFilter(page)).toHaveValue("");
    await expect(
      shown(page.getByRole("button", { name: "Request", exact: true })),
    ).toHaveClass(/bg-accent-700/);

    await tab(page, "basic.har").click();
    await expect(urlFilter(page)).toHaveValue("api.example.com");
    await expect(
      shown(page.getByRole("button", { name: "Response", exact: true })),
    ).toHaveClass(/bg-accent-700/);
    await expect(shown(listRow(page, 1))).toHaveClass(/border-accent-500/);
  });

  test("the list keeps its scroll position when switching tabs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 330 });
    const scroller = rows(page)
      .first()
      .locator("xpath=ancestor::div[contains(@class,'overflow-y-auto')][1]");
    await scroller.evaluate((el) => (el.scrollTop = 120));
    const before = await scroller.evaluate((el) => el.scrollTop);
    expect(before).toBeGreaterThan(0);

    await openSecond(page);
    await tab(page, "basic.har").click();

    await expect
      .poll(() => scroller.evaluate((el) => el.scrollTop))
      .toBe(before);
  });

  test("reloading starts clean without a warning", async ({ page }) => {
    await openSecond(page);
    let dialogs = 0;
    page.on("dialog", (dialog) => {
      dialogs++;
      void dialog.dismiss();
    });

    await page.reload();

    await expect(page.getByText("Drop HAR file here")).toBeVisible();
    await expect(page.getByRole("tab")).toHaveCount(0);
    expect(dialogs).toBe(0);
  });
});

test("selecting a file with the header button also works on the start screen", async ({
  page,
}) => {
  await page.goto("/");
  await chooseFiles(page, headerOpen(page), fixturePath("basic.har"));
  await expect(listRow(page, 0)).toBeVisible();
});

test("start screen button still opens a file", async ({ page }) => {
  await page.goto("/");
  await selectFile(page, fixturePath("basic.har"));
  await expect(listRow(page, 0)).toBeVisible();
});
