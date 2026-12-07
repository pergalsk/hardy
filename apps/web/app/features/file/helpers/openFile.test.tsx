import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../store/store";
import { makeState } from "../../../../src/test-state";
import { openFile, openFiles, TOTAL_SIZE_WARNING_BYTES } from "./openFile";

const har = JSON.stringify({ log: { version: "1.2", creator: { name: "t", version: "1" }, entries: [] } });

const harFile = (name: string, text = har, lastModified = 1) =>
  new File([text], name, { lastModified });

const withSize = (file: File, size: number) =>
  Object.defineProperty(file, "size", { value: size });

const labels = () => useAppStore.getState().files.map((f) => f.label);
const toasts = () => useAppStore.getState().toasts;

beforeEach(() => {
  useAppStore.setState(makeState());
});

describe("openFile", () => {
  it("opens a HAR file", async () => {
    await openFile(harFile("a.har"), "wrong");
    expect(labels()).toEqual(["a.har"]);
    expect(useAppStore.getState().files[0]!.lastModified).toBe(1);
    expect(toasts()).toEqual([]);
  });

  it("shows the message for a file that is not a HAR", async () => {
    await openFile(harFile("a.har", "{}"), "wrong file");
    expect(labels()).toEqual([]);
    expect(toasts()[0]?.message).toBe("wrong file");
  });

  it("switches to the tab of the same file instead of opening it again", async () => {
    await openFile(harFile("a.har"), "wrong");
    await openFile(harFile("b.har", har + " "), "wrong");
    expect(useAppStore.getState().activeFileId).not.toBe("");

    await openFile(harFile("a.har"), "wrong");

    expect(labels()).toEqual(["a.har", "b.har"]);
    const [first] = useAppStore.getState().files;
    expect(useAppStore.getState().activeFileId).toBe(first!.fileId);
  });

  it("opens a file with the same name but another size or date", async () => {
    await openFile(harFile("a.har"), "wrong");
    await openFile(harFile("a.har", har + " "), "wrong");
    await openFile(harFile("a.har", har, 2), "wrong");
    expect(labels()).toEqual(["a.har", "a (1).har", "a (2).har"]);
  });

  it("does not warn about the total size under the limit", async () => {
    await openFile(
      withSize(harFile("a.har"), TOTAL_SIZE_WARNING_BYTES),
      "wrong",
    );
    expect(toasts()).toEqual([]);
  });

  it("warns when all open files together are over the limit", async () => {
    await openFile(
      withSize(harFile("a.har"), TOTAL_SIZE_WARNING_BYTES / 2),
      "wrong",
    );
    expect(toasts()).toEqual([]);

    await openFile(
      withSize(harFile("b.har", har + " "), TOTAL_SIZE_WARNING_BYTES / 2 + 1),
      "wrong",
    );

    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]).toMatchObject({ type: "alert" });
    expect(labels()).toEqual(["a.har", "b.har"]);
  });
});

describe("openFiles", () => {
  it("opens files in the given order and the last one is active", async () => {
    await openFiles(
      [harFile("a.har"), harFile("b.har", har + " "), harFile("c.har", har + "  ")],
      () => "wrong",
    );

    const { files, activeFileId } = useAppStore.getState();
    expect(files.map((f) => f.label)).toEqual(["a.har", "b.har", "c.har"]);
    expect(activeFileId).toBe(files[2]!.fileId);
  });

  it("opens the same file dropped twice only once", async () => {
    await openFiles([harFile("a.har"), harFile("a.har")], () => "wrong");
    expect(labels()).toEqual(["a.har"]);
  });

  it("keeps opening the other files when one is wrong", async () => {
    await openFiles(
      [harFile("a.har", "nope"), harFile("b.har")],
      (file) => `wrong: ${file.name}`,
    );
    expect(labels()).toEqual(["b.har"]);
    expect(toasts()).toHaveLength(1);
  });
});
