import { describe, it, expect } from "vitest";
import { selectFiles, selectActiveFileId, selectFileTabs } from "./selectors";
import { makeFile, makeState } from "../../../src/test-state";

describe("selectFiles", () => {
  it("returns empty array by default", () => {
    expect(selectFiles(makeState())).toEqual([]);
  });

  it("returns the files array", () => {
    const files = [
      makeFile({ fileId: "f1", name: "a.har" }),
      makeFile({ fileId: "f2", name: "b.har" }),
    ];
    const state = makeState({ files });
    expect(selectFiles(state)).toBe(files);
    expect(selectFiles(state)).toHaveLength(2);
  });
});

describe("selectActiveFileId", () => {
  it("returns empty string by default", () => {
    expect(selectActiveFileId(makeState())).toBe("");
  });

  it("returns the active fileId", () => {
    expect(selectActiveFileId(makeState({ activeFileId: "file-xyz" }))).toBe(
      "file-xyz",
    );
  });
});

describe("selectFileTabs", () => {
  it("returns empty array when no files", () => {
    expect(selectFileTabs(makeState())).toEqual([]);
  });

  it("maps files to fileId + label only", () => {
    const files = [
      makeFile({ fileId: "f1", name: "first.har", label: "first.har" }),
      makeFile({ fileId: "f2", name: "first.har", label: "first (1).har" }),
    ];
    expect(selectFileTabs(makeState({ files }))).toEqual([
      { fileId: "f1", label: "first.har" },
      { fileId: "f2", label: "first (1).har" },
    ]);
  });

  it("omits size and data from tabs", () => {
    const [tab] = selectFileTabs(makeState({ files: [makeFile()] }));
    expect(tab).not.toHaveProperty("size");
    expect(tab).not.toHaveProperty("data");
  });
});
