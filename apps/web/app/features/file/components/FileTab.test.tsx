import { fireEvent, render, screen } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { makeFile, makeHarFile, makeState } from "../../../../src/test-state";
import { FileTab } from "./FileTab";

const files = [
  makeFile({ fileId: "f1", name: "one.har", label: "one.har" }),
  makeFile({ fileId: "f2", name: "two.har", label: "two.har" }),
];

beforeEach(() => {
  useAppStore.setState(makeState({ files, activeFileId: "f2" }));
});

test("renders the label", () => {
  render(<FileTab file={makeFile({ label: "report (1).har" })} />);
  expect(screen.getByText("report (1).har")).toBeInTheDocument();
});

test("marks the active tab", () => {
  const { rerender } = render(<FileTab file={files[0]!} />);
  expect(screen.getByRole("tab")).toHaveAttribute("aria-selected", "false");

  rerender(<FileTab file={files[1]!} />);
  expect(screen.getByRole("tab")).toHaveAttribute("aria-selected", "true");
});

test("clicking the tab switches to its file", () => {
  render(<FileTab file={files[0]!} />);

  fireEvent.click(screen.getByText("one.har"));

  expect(useAppStore.getState().activeFileId).toBe("f1");
});

test("clicking close removes the file without switching to it", () => {
  const { container } = render(<FileTab file={files[0]!} />);

  fireEvent.click(container.querySelector(".material-symbols--close-rounded")!);

  const state = useAppStore.getState();
  expect(state.files.map((f) => f.fileId)).toEqual(["f2"]);
  expect(state.activeFileId).toBe("f2");
});

test("middle click closes the tab", () => {
  render(<FileTab file={files[0]!} />);

  fireEvent(
    screen.getByRole("tab"),
    new MouseEvent("auxclick", { bubbles: true, button: 1 }),
  );

  expect(useAppStore.getState().files.map((f) => f.fileId)).toEqual(["f2"]);
});

test("other mouse buttons do not close the tab", () => {
  render(<FileTab file={files[0]!} />);

  fireEvent(
    screen.getByRole("tab"),
    new MouseEvent("auxclick", { bubbles: true, button: 2 }),
  );

  expect(useAppStore.getState().files).toHaveLength(2);
});

test("shows name, size, last modified and entries count on hover", async () => {
  const file = makeHarFile([{}, {}, {}], {
    name: "info.har",
    label: "info.har",
    size: 2048,
    lastModified: Date.UTC(2024, 0, 2, 12),
  });
  render(<FileTab file={file} />);

  fireEvent.focus(screen.getByRole("tab"));

  expect((await screen.findAllByText("info.har")).length).toBeGreaterThan(1);
  expect(screen.getAllByText("Size: 2 kB").length).toBeGreaterThan(0);
  expect(screen.getAllByText(/^Modified: /).length).toBeGreaterThan(0);
  expect(screen.getAllByText("Entries: 3").length).toBeGreaterThan(0);
});
