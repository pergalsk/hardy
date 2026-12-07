import { describe, it, expect } from "vitest";
import { initialSortingState } from "../../store/store";
import {
  selectFilterFields,
  selectSorting,
  selectPinnedIds,
  selectRowId,
  selectShowPinnedOnly,
} from "./selectors";
import { makeState, makeView } from "../../../src/test-state";

const stateWith = (view: Parameters<typeof makeView>[0]) =>
  makeState({ views: { f1: makeView(view) } });

describe("selectFilterFields", () => {
  it("returns empty fields for a file without view", () => {
    expect(selectFilterFields(makeState(), "f1")).toEqual({
      url: "",
      method: "",
      status: "",
    });
  });

  it("returns the filter fields of the file", () => {
    const filterFields = { url: "api", method: "GET", status: "200" };
    expect(selectFilterFields(stateWith({ filterFields }), "f1")).toBe(
      filterFields,
    );
  });
});

describe("selectSorting", () => {
  it("returns the default sorting", () => {
    expect(selectSorting(makeState(), "f1")).toEqual(initialSortingState);
  });

  it("reflects a custom sorting direction", () => {
    const state = stateWith({
      sorting: { ...initialSortingState, sortDir: "desc" },
    });
    expect(selectSorting(state, "f1").sortDir).toBe("desc");
  });
});

describe("selectPinnedIds", () => {
  it("returns empty Set by default", () => {
    expect(selectPinnedIds(makeState(), "f1")).toBeInstanceOf(Set);
    expect(selectPinnedIds(makeState(), "f1").size).toBe(0);
  });

  it("returns the pinned IDs set", () => {
    const pinnedIds = new Set([1, 2, 3]);
    const state = stateWith({ pinnedIds });
    expect(selectPinnedIds(state, "f1")).toBe(pinnedIds);
    expect(selectPinnedIds(state, "f1").has(2)).toBe(true);
  });
});

describe("selectRowId", () => {
  it("returns 0 by default", () => {
    expect(selectRowId(makeState(), "f1")).toBe(0);
  });

  it("returns the rowId of the file", () => {
    expect(selectRowId(stateWith({ rowId: 42 }), "f1")).toBe(42);
  });

  it("keeps the rowId of each file", () => {
    const state = makeState({
      views: { a: makeView({ rowId: 1 }), b: makeView({ rowId: 2 }) },
    });
    expect(selectRowId(state, "a")).toBe(1);
    expect(selectRowId(state, "b")).toBe(2);
  });
});

describe("selectShowPinnedOnly", () => {
  it("returns false by default", () => {
    expect(selectShowPinnedOnly(makeState(), "f1")).toBe(false);
  });

  it("returns true when showPinnedOnly is set", () => {
    expect(
      selectShowPinnedOnly(stateWith({ showPinnedOnly: true }), "f1"),
    ).toBe(true);
  });
});
