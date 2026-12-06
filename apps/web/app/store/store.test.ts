import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("zustand/middleware", () => ({
  persist: <T>(fn: T): T => fn,
  createJSONStorage: vi.fn(),
}));

import { createStore, type StoreApi } from "zustand/vanilla";
import type { AppState } from "./store";
import { makeFile } from "../../src/test-state";
import {
  initialSortingState,
  initialFilterFieldsState,
  createFileView,
  initialSettings,
  initialUiPersistentState,
  initialJsonViewerSettings,
} from "./store";

describe("store – initial state constants", () => {
  it("initialSortingState has expected defaults", () => {
    expect(initialSortingState.sortBy).toBeUndefined();
    expect(initialSortingState.sortDir).toBe("asc");
    expect(initialSortingState.sortInsidePages).toBe(false);
  });

  it("initialFilterFieldsState has empty strings", () => {
    expect(initialFilterFieldsState.url).toBe("");
    expect(initialFilterFieldsState.method).toBe("");
    expect(initialFilterFieldsState.status).toBe("");
  });

  it("createFileView gives default view state", () => {
    const view = createFileView();
    expect(view.rowId).toBe(0);
    expect(view.pinnedIds).toBeInstanceOf(Set);
    expect(view.pinnedIds.size).toBe(0);
    expect(view.showPinnedOnly).toBe(false);
    expect(view.tab).toBe("REQ");
    expect(view.searchTarget).toBeNull();
    expect(view.filterFields).toEqual(initialFilterFieldsState);
    expect(view.sorting).toEqual(initialSortingState);
  });

  it("createFileView gives every file its own objects", () => {
    const a = createFileView();
    const b = createFileView();
    expect(a.pinnedIds).not.toBe(b.pinnedIds);
    expect(a.filterFields).not.toBe(b.filterFields);
    expect(a.sorting).not.toBe(b.sorting);
  });

  it("initialSettings has expected defaults", () => {
    expect(initialSettings.groupHidden).toBe(true);
    expect(initialSettings.excludeHidden).toBe(false);
    expect(initialSettings.hideEmptyPages).toBe(true);
  });

  it("initialJsonViewerSettings has expected defaults", () => {
    expect(initialJsonViewerSettings.collapsed).toBe(2);
    expect(initialJsonViewerSettings.indentWidth).toBe(24);
    expect(initialJsonViewerSettings.enableClipboard).toBe(false);
    expect(initialJsonViewerSettings.displayDataTypes).toBe(true);
    expect(initialJsonViewerSettings.displayObjectSize).toBe(false);
    expect(initialJsonViewerSettings.highlightUpdates).toBe(false);
    expect(initialJsonViewerSettings.shortenTextAfterLength).toBe(0);
  });

  it("initialUiPersistentState has filterActive true by default", () => {
    expect(initialUiPersistentState.filterActive).toBe(true);
    expect(initialUiPersistentState.sortingActive).toBe(false);
    expect(initialUiPersistentState.showPages).toBe(false);
  });

  it("initialUiPersistentState leaves detailFormatterId unset (default formatter)", () => {
    expect(initialUiPersistentState.detailFormatterId).toBeNull();
  });
});

describe("store – isolated createStore instances", () => {
  let store: StoreApi<AppState>;

  const makeState = (overrides: Partial<AppState> = {}): AppState => ({
    files: [],
    activeFileId: "",
    views: {},
    toasts: [],
    uiPersistent: { ...initialUiPersistentState },
    settings: { ...initialSettings },
    jsonViewer: { ...initialJsonViewerSettings },
    ...overrides,
  });

  beforeEach(() => {
    store = createStore<AppState>()(() => makeState());
  });

  it("starts with empty files array", () => {
    expect(store.getState().files).toEqual([]);
  });

  it("starts with empty toasts array", () => {
    expect(store.getState().toasts).toEqual([]);
  });

  it("state can be set on isolated instance without affecting others", () => {
    const storeA = createStore<AppState>()(() => makeState());
    const storeB = createStore<AppState>()(() => makeState());

    storeA.setState({ files: [makeFile({ fileId: "a" })] });

    expect(storeA.getState().files).toHaveLength(1);
    expect(storeB.getState().files).toHaveLength(0);
  });

  it("starts without an active file", () => {
    expect(store.getState().activeFileId).toBe("");
    expect(store.getState().views).toEqual({});
  });
});
