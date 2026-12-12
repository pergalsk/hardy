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
  await chooseFiles(page, addTab(page), fixturePath("second.har"));
  await expect(tab(page, "second.har")).toBeVisible();
}

const bg = (locator: Locator) =>
  locator.evaluate((el) => getComputedStyle(el).backgroundColor);

/** Opens files with the given names (small HAR content) through the "+" tab. */
async function openNamed(page: Page, names: string[]) {
  const buffer = fs.readFileSync(fixturePath("second.har"));
  for (const [i, name] of names.entries()) {
    const file = {
      name,
      mimeType: "application/json",
      // different size = a different file, also with the same name
      buffer: Buffer.concat([buffer, Buffer.from(" ".repeat(i))]),
    };
    await chooseFiles(page, addTab(page), file);
    await expect(page.getByRole("tab", { selected: true })).toBeVisible();
  }
}

test.describe("tab bar", () => {
  test.beforeEach(async ({ page }) => {
    await openHar(page);
  });

  test("the header has no Open button, only the '+' tab opens files", async ({
    page,
  }) => {
    await expect(page.getByRole("button", { name: "Open file" })).toHaveCount(
      0,
    );
    await expect(addTab(page)).toBeVisible();
  });

  test("the '+' button is as high as a tab and square", async ({ page }) => {
    const plus = (await addTab(page).boundingBox())!;
    const tabBox = (await tab(page, "basic.har").boundingBox())!;
    expect(plus.width).toBe(plus.height);
    expect(plus.height).toBe(tabBox.height);
  });

  test("a long name is cut with an ellipsis, the tooltip has the full name", async ({
    page,
  }) => {
    const name = "a-very-long-file-name-that-should-never-wrap-or-push-the-toolbar.har";
    await openNamed(page, [name]);
    const label = tab(page, "a-very-long").locator("span.truncate");

    const style = await label.evaluate((el) => {
      const css = getComputedStyle(el);
      return {
        overflow: css.textOverflow,
        wrap: css.whiteSpace,
        cut: el.scrollWidth > el.clientWidth,
      };
    });
    expect(style).toEqual({ overflow: "ellipsis", wrap: "nowrap", cut: true });

    await tab(page, "a-very-long").hover();
    await expect(page.getByRole("tooltip")).toContainText(name);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test.describe(`${colorScheme} mode`, () => {
      test.use({ colorScheme });

      test("only the active tab has the accent color", async ({ page }) => {
        await openSecond(page);
        await page.mouse.move(800, 600);
        const inactive = tab(page, "basic.har");
        // colors change with a short transition
        await expect
          .poll(async () => (await bg(inactive)) === (await bg(addTab(page))))
          .toBe(true);
        expect(await bg(tab(page, "second.har"))).not.toBe(await bg(inactive));
      });
    });
  }

  test.describe("many tabs in a narrow window", () => {
    const names = Array.from({ length: 12 }, (_, i) => `long-file-name-number-${i}.har`);

    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 700 });
      await openNamed(page, names);
    });

    test("shows the tabs that fit and puts the rest into a menu", async ({
      page,
    }) => {
      // a bit wider, so more than one tab fits next to the toolbar
      await page.setViewportSize({ width: 1500, height: 700 });
      const tabs = page.getByRole("tab");
      await expect.poll(() => tabs.count()).toBeGreaterThan(1);
      expect(await tabs.count()).toBeLessThan(13);
      await expect(
        page.getByRole("button", { name: /[0-9]+ more files/ }),
      ).toBeVisible();
      // the active (last opened) file is a tab, not only in the menu
      await expect(tab(page, "number-11")).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    test("the toolbar stays on screen and nothing scrolls sideways", async ({
      page,
    }) => {
      const settings = (await page
        .getByRole("button", { name: "Settings" })
        .boundingBox())!;
      expect(settings.x + settings.width).toBeLessThanOrEqual(1100);
      const overflow = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth > window.innerWidth,
        nav: (() => {
          const nav = document.querySelector("nav")!;
          return nav.scrollWidth > nav.clientWidth;
        })(),
      }));
      expect(overflow).toEqual({ page: false, nav: false });
    });

    test("picking a file in the menu switches to it and keeps it visible as a tab", async ({
      page,
    }) => {
      await page.getByRole("button", { name: /more files/ }).click();
      const item = page.getByRole("menuitem", { name: /number-2[.]har/ });
      await item.click();

      await expect(page.getByRole("menu")).toHaveCount(0);
      await expect(tab(page, "number-2.har")).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    test("a file can be closed from the menu", async ({ page }) => {
      const more = page.getByRole("button", { name: /more files/ });
      const before = Number(/([0-9]+)/.exec((await more.getAttribute("aria-label"))!)![1]);
      await more.click();
      await page.getByRole("button", { name: "Close long-file-name-number-3.har" }).click();

      await expect(
        page.getByRole("button", { name: `${before - 1} more files` }),
      ).toBeVisible();
    });
  });
});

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

    await chooseFiles(page, addTab(page), fixturePath("basic.har"));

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
    await chooseFiles(page, addTab(page), sameName);
    await expect(tab(page, "basic (1).har")).toBeVisible();

    await chooseFiles(page, addTab(page), {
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

test("start screen button still opens a file", async ({ page }) => {
  await page.goto("/");
  await selectFile(page, fixturePath("basic.har"));
  await expect(listRow(page, 0)).toBeVisible();
});

test("a gap as big as the one after the logo stays between the tabs and the toolbar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1500, height: 700 });
  await openHar(page);
  await openNamed(
    page,
    Array.from({ length: 12 }, (_, i) => `long-file-name-number-${i}.har`),
  );
  const box = async (l: Locator) => (await l.boundingBox())!;
  const logo = await box(page.getByText("HARDY", { exact: true }).locator("visible=true"));
  const firstTab = await box(page.getByRole("tab").first());
  const last = await box(page.getByRole("button", { name: "Open another file" }));
  const search = await box(page.getByRole("button", { name: "Search" }).first());
  const before = firstTab.x - (logo.x + logo.width);
  const after = search.x - (last.x + last.width);
  expect(after).toBeGreaterThanOrEqual(before - 12); // logo text box has a bit of padding
});

test("on a narrow window the active file stays a tab and the menu stays inside the window", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1500, height: 700 });
  await openHar(page);
  await openNamed(
    page,
    Array.from({ length: 5 }, (_, i) => `long-file-name-number-${i}.har`),
  );
  // narrow: only the active file is a tab, all others are in the menu
  await page.setViewportSize({ width: 900, height: 700 });
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(1);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(tabs.first()).toBeInViewport();

  await page.getByRole("button", { name: "5 more files" }).click();
  const menu = (await page.getByRole("menu").boundingBox())!;
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(900);

  // the menu lists all files and marks the active one
  await expect(page.getByRole("menuitem")).toHaveCount(6);
  await expect(
    page.getByRole("menuitem", { name: /long-file-name-number-4/ }),
  ).toHaveAttribute("aria-current", "true");
});
