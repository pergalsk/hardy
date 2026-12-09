import { describe, expect, it } from "vitest";
import { makeFile } from "../../../../src/test-state";
import {
  splitTabs,
  tabCapacity,
  TAB_BAR_MIN_WIDTH,
  TAB_GAP,
  TAB_MIN_WIDTH,
} from "./tabLayout";

const files = ["a", "b", "c", "d", "e"].map((id) => makeFile({ fileId: id }));
const ids = (list: { fileId: string }[]) => list.map((f) => f.fileId);

describe("tabCapacity", () => {
  it("shows all tabs when they fit with the + button", () => {
    // 3 tabs + gaps + gap + 32px "+"
    const width = 3 * TAB_MIN_WIDTH + 3 * TAB_GAP + 32;
    expect(tabCapacity(width, 3)).toBe(3);
    expect(tabCapacity(width - 1, 3)).toBeLessThan(3);
  });

  it("leaves room for the menu button when tabs do not fit", () => {
    // 10 tabs in 600px: 600 - 32 - 56 - 16 = 496 -> floor(504 / 104) = 4
    expect(tabCapacity(600, 10)).toBe(4);
  });

  it("shows one tab when only one fits", () => {
    expect(tabCapacity(208, 10)).toBe(1);
  });

  it("shows no tab when there is no room, all files are in the menu", () => {
    expect(tabCapacity(50, 10)).toBe(0);
  });

  it("never shows more tabs than files", () => {
    expect(tabCapacity(5000, 2)).toBe(2);
  });
});

describe("splitTabs", () => {
  it("has no menu when everything fits", () => {
    const result = splitTabs(files, "a", 5);
    expect(ids(result.tabs)).toEqual(["a", "b", "c", "d", "e"]);
    expect(result.hidden).toEqual([]);
  });

  it("puts the files that do not fit into the menu", () => {
    const result = splitTabs(files, "a", 3);
    expect(ids(result.tabs)).toEqual(["a", "b", "c"]);
    expect(ids(result.hidden)).toEqual(["d", "e"]);
  });

  it("keeps the active file visible, in the place of the last tab", () => {
    const result = splitTabs(files, "e", 3);
    expect(ids(result.tabs)).toEqual(["a", "b", "e"]);
    expect(ids(result.hidden)).toEqual(["c", "d"]);
  });

  it("keeps the tab order of the files", () => {
    const result = splitTabs(files, "d", 2);
    expect(ids(result.tabs)).toEqual(["a", "d"]);
  });

  it("still shows the active file as a tab when no tab fits", () => {
    const result = splitTabs(files, "c", 0);
    expect(ids(result.tabs)).toEqual(["c"]);
    expect(ids(result.hidden)).toEqual(["a", "b", "d", "e"]);
  });

  it("puts every file into the menu when no tab fits and no file is active", () => {
    const result = splitTabs(files, "", 0);
    expect(result.tabs).toEqual([]);
    expect(ids(result.hidden)).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("room for the active tab, menu and + adds up", () => {
    expect(TAB_BAR_MIN_WIDTH).toBe(TAB_MIN_WIDTH + 56 + 32 + 2 * TAB_GAP);
  });

  it("shows only the active file when there is room for one tab", () => {
    const result = splitTabs(files, "c", 1);
    expect(ids(result.tabs)).toEqual(["c"]);
    expect(ids(result.hidden)).toEqual(["a", "b", "d", "e"]);
  });
});
