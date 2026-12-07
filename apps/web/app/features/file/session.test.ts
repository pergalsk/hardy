import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/store";
import { updateView } from "../../store/views";
import { makeState } from "../../../src/test-state";
import { closeFile, findSameFile, openFile, switchFile } from "./session";

const newFile = (fileId: string, name = `${fileId}.har`) => ({
  fileId,
  name,
  size: 0,
  lastModified: 0,
  data: null,
});

// Row selection, pins, filter, sorting and tab as left by working with a file.
const dirtyView = (fileId: string) =>
  updateView(fileId, () => ({
    rowId: 5,
    pinnedIds: new Set([1, 2]),
    showPinnedOnly: true,
    tab: "RES",
    searchTarget: { section: "url", label: "URL", query: "x", key: 1 },
    filterFields: { url: "api", method: "GET", status: "200" },
    sorting: { sortBy: "url", sortDir: "desc", sortInsidePages: true },
  }));

const viewState = (fileId: string) => {
  const view = useAppStore.getState().views[fileId]!;
  return { ...view, pinnedIds: [...view.pinnedIds] };
};

const CLEAN = {
  rowId: 0,
  pinnedIds: [],
  showPinnedOnly: false,
  tab: "REQ",
  searchTarget: null,
  filterFields: { url: "", method: "", status: "" },
  sorting: { sortBy: undefined, sortDir: "asc", sortInsidePages: false },
};

const DIRTY = {
  rowId: 5,
  pinnedIds: [1, 2],
  showPinnedOnly: true,
  tab: "RES",
  searchTarget: { section: "url", label: "URL", query: "x", key: 1 },
  filterFields: { url: "api", method: "GET", status: "200" },
  sorting: { sortBy: "url", sortDir: "desc", sortInsidePages: true },
};

const fileIds = () => useAppStore.getState().files.map((f) => f.fileId);
const labels = () => useAppStore.getState().files.map((f) => f.label);
const activeId = () => useAppStore.getState().activeFileId;

beforeEach(() => {
  useAppStore.setState(makeState());
});

describe("openFile", () => {
  it("adds the file and makes it active", () => {
    openFile(newFile("a"));
    openFile(newFile("b"));
    expect(fileIds()).toEqual(["a", "b"]);
    expect(activeId()).toBe("b");
  });

  it("starts the new file with a default view", () => {
    openFile(newFile("a"));
    expect(viewState("a")).toEqual(CLEAN);
  });

  it("keeps the view state of the other files", () => {
    openFile(newFile("a"));
    dirtyView("a");
    openFile(newFile("b"));
    expect(viewState("a")).toEqual(DIRTY);
    expect(viewState("b")).toEqual(CLEAN);
  });

  it("does not copy the view of the active file into the new one", () => {
    openFile(newFile("a"));
    dirtyView("a");
    openFile(newFile("b"));
    expect(viewState("b")).toEqual(CLEAN);
  });

  it("labels files with the same name like downloads", () => {
    openFile(newFile("a", "log.har"));
    openFile(newFile("b", "log.har"));
    openFile(newFile("c", "log.har"));
    expect(labels()).toEqual(["log.har", "log (1).har", "log (2).har"]);
  });

  it("reuses a freed label", () => {
    openFile(newFile("a", "log.har"));
    openFile(newFile("b", "log.har"));
    closeFile("b");
    openFile(newFile("c", "log.har"));
    expect(labels()).toEqual(["log.har", "log (1).har"]);
  });
});

describe("findSameFile", () => {
  it("matches on name, size and last modified", () => {
    openFile({ ...newFile("a", "x.har"), size: 10, lastModified: 5 });
    const { files } = useAppStore.getState();

    const same = { name: "x.har", size: 10, lastModified: 5 };
    expect(findSameFile(files, same)?.fileId).toBe("a");
    expect(findSameFile(files, { ...same, name: "y.har" })).toBeUndefined();
    expect(findSameFile(files, { ...same, size: 11 })).toBeUndefined();
    expect(findSameFile(files, { ...same, lastModified: 6 })).toBeUndefined();
  });
});

describe("switchFile", () => {
  beforeEach(() => {
    openFile(newFile("a"));
    openFile(newFile("b"));
    dirtyView("a");
    dirtyView("b");
  });

  it("makes the file active and keeps the view state of every file", () => {
    switchFile("a");
    expect(activeId()).toBe("a");
    expect(fileIds()).toEqual(["a", "b"]);
    expect(viewState("a")).toEqual(DIRTY);
    expect(viewState("b")).toEqual(DIRTY);
  });

  it("does nothing when the file is already active", () => {
    switchFile("b");
    expect(activeId()).toBe("b");
  });

  it("ignores an unknown file id", () => {
    switchFile("x");
    expect(activeId()).toBe("b");
  });
});

describe("closeFile", () => {
  beforeEach(() => {
    openFile(newFile("a"));
    openFile(newFile("b"));
    openFile(newFile("c"));
  });

  it("selects the previous file when the active file is closed", () => {
    switchFile("b");
    closeFile("b");
    expect(fileIds()).toEqual(["a", "c"]);
    expect(activeId()).toBe("a");
  });

  it("selects the previous file when the last active file is closed", () => {
    closeFile("c");
    expect(fileIds()).toEqual(["a", "b"]);
    expect(activeId()).toBe("b");
  });

  it("selects the next file when the first active file is closed", () => {
    switchFile("a");
    closeFile("a");
    expect(fileIds()).toEqual(["b", "c"]);
    expect(activeId()).toBe("b");
  });

  it("shows the start screen when the only file is closed", () => {
    closeFile("a");
    closeFile("b");
    closeFile("c");
    expect(fileIds()).toEqual([]);
    expect(activeId()).toBe("");
    expect(useAppStore.getState().views).toEqual({});
  });

  it("drops the view state of the closed file only", () => {
    dirtyView("a");
    dirtyView("c");
    closeFile("a");
    expect(Object.keys(useAppStore.getState().views)).toEqual(["b", "c"]);
    expect(viewState("c")).toEqual(DIRTY);
  });

  it("keeps the active file and its state when another file is closed", () => {
    dirtyView("c");
    closeFile("a");
    expect(fileIds()).toEqual(["b", "c"]);
    expect(activeId()).toBe("c");
    expect(viewState("c")).toEqual(DIRTY);
  });

  it("ignores an unknown file id", () => {
    closeFile("x");
    expect(fileIds()).toEqual(["a", "b", "c"]);
    expect(activeId()).toBe("c");
  });
});
