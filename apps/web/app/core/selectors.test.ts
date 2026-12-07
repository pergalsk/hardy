import { describe, it, expect } from "vitest";
import {
  selectFile,
  selectHarData,
  selectRawEntries,
  selectRawEntry,
  selectEntry,
  selectFileSize,
  selectEntriesNum,
} from "./selectors";
import {
  makeFile,
  makeHarFile,
  makeState,
  makeView,
} from "../../src/test-state";

const stateWith = (entries: unknown[], rowId = 0) =>
  makeState({
    files: [makeHarFile(entries)],
    views: { f1: makeView({ rowId }) },
  });

describe("selectFile", () => {
  it("returns null when files array is empty", () => {
    expect(selectFile(makeState(), "f1")).toBeNull();
  });

  it("returns null when no file matches the fileId", () => {
    const state = makeState({ files: [makeFile({ fileId: "file-1" })] });
    expect(selectFile(state, "other")).toBeNull();
  });

  it("returns the matching file", () => {
    const file = makeFile({ fileId: "file-1" });
    const state = makeState({
      files: [makeFile({ fileId: "file-0" }), file],
    });
    expect(selectFile(state, "file-1")).toEqual(file);
  });

  it("does not depend on the active file", () => {
    const state = makeState({
      files: [makeFile({ fileId: "a" }), makeFile({ fileId: "b" })],
      activeFileId: "a",
    });
    expect(selectFile(state, "b")?.fileId).toBe("b");
  });
});

describe("selectHarData", () => {
  it("returns null when no file is found", () => {
    expect(selectHarData(makeState(), "f1")).toBeNull();
  });

  it("returns log of the file", () => {
    const log = { entries: [], pages: [] };
    const state = makeState({
      files: [makeFile({ data: { log } as never })],
    });
    expect(selectHarData(state, "f1")).toBe(log);
  });
});

describe("selectRawEntries", () => {
  it("returns null when no file is found", () => {
    expect(selectRawEntries(makeState(), "f1")).toBeNull();
  });

  it("returns entries array of the file", () => {
    const entries = [{ request: {} }, { request: {} }];
    expect(selectRawEntries(stateWith(entries), "f1")).toBe(entries);
  });
});

describe("selectRawEntry", () => {
  it("returns null when no entries", () => {
    expect(selectRawEntry(makeState(), "f1")).toBeNull();
  });

  it("returns entry at rowId index of that file", () => {
    const entries = [{ request: { url: "a" } }, { request: { url: "b" } }];
    expect(selectRawEntry(stateWith(entries, 1), "f1")).toEqual({
      request: { url: "b" },
    });
  });
});

describe("selectEntry", () => {
  it("returns undefined when no file is found", () => {
    expect(selectEntry(makeState(), "f1")).toBeUndefined();
  });

  it("returns entry matching rowId", () => {
    const entries = [{ request: { url: "a" } }, { request: { url: "b" } }];
    expect(selectEntry(stateWith(entries, 0), "f1")).toMatchObject({
      request: { url: "a" },
      $$id: 0,
    });
  });
});

describe("selectFileSize", () => {
  it("returns -1 when no file found", () => {
    expect(selectFileSize(makeState(), "f1")).toBe(-1);
  });

  it("returns size of the file", () => {
    const state = makeState({ files: [makeFile({ size: 2048 })] });
    expect(selectFileSize(state, "f1")).toBe(2048);
  });
});

describe("selectEntriesNum", () => {
  it("returns 0 when no file found", () => {
    expect(selectEntriesNum(makeState(), "f1")).toBe(0);
  });

  it("returns entry count", () => {
    expect(selectEntriesNum(stateWith([{}, {}, {}]), "f1")).toBe(3);
  });
});
