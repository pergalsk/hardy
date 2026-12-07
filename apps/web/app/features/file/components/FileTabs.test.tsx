import { render, screen } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { makeFile, makeState } from "../../../../src/test-state";
import { FileTabs } from "./FileTabs";

beforeEach(() => {
  useAppStore.setState(makeState());
});

const makeFiles = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makeFile({ fileId: "f" + i, label: `file${i}.har` }),
  );

// jsdom has no layout: give the tab bar a width
const withWidth = (width: number) =>
  vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockReturnValue({ width } as DOMRect);

afterEach(() => vi.restoreAllMocks());

test("renders without crashing", () => {
  const { container } = render(<FileTabs />);
  expect(container).toBeInTheDocument();
});

test("shows no '+' tab without files", () => {
  render(<FileTabs />);
  expect(
    screen.queryByRole("button", { name: "Open another file" }),
  ).not.toBeInTheDocument();
});

test("shows a tab for every file and a '+' tab after the last one", () => {
  withWidth(1200);
  useAppStore.setState(
    makeState({
      files: [
        makeFile({ fileId: "a", label: "log.har" }),
        makeFile({ fileId: "b", label: "log (1).har" }),
      ],
      activeFileId: "b",
    }),
  );
  render(<FileTabs />);

  expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual([
    "log.har",
    "log (1).har",
  ]);
  const add = screen.getByRole("button", { name: "Open another file" });
  expect(add.compareDocumentPosition(screen.getAllByRole("tab")[1]!)).toBe(
    Node.DOCUMENT_POSITION_PRECEDING,
  );
});

test("the '+' tab opens the file picker", () => {
  useAppStore.setState(makeState({ files: [makeFile()], activeFileId: "f1" }));
  const inputClick = vi.spyOn(HTMLInputElement.prototype, "click");
  render(<FileTabs />);

  screen.getByRole("button", { name: "Open another file" }).click();

  expect(inputClick).toHaveBeenCalledTimes(1);
  inputClick.mockRestore();
});

test("tabs that do not fit go to the overflow menu", () => {
  withWidth(600);
  useAppStore.setState(makeState({ files: makeFiles(10), activeFileId: "f0" }));
  render(<FileTabs />);

  expect(screen.getAllByRole("tab")).toHaveLength(4);
  expect(screen.getByRole("button", { name: "6 more files" })).toBeInTheDocument();
});

test("the active file is always a tab, never only in the menu", () => {
  withWidth(600);
  useAppStore.setState(makeState({ files: makeFiles(10), activeFileId: "f8" }));
  render(<FileTabs />);

  const selected = screen.getByRole("tab", { selected: true });
  expect(selected).toHaveTextContent("file8.har");
});

test("no overflow menu when all tabs fit", () => {
  withWidth(1200);
  useAppStore.setState(makeState({ files: makeFiles(5), activeFileId: "f0" }));
  render(<FileTabs />);

  expect(screen.getAllByRole("tab")).toHaveLength(5);
  expect(screen.queryByRole("button", { name: /more files/ })).not.toBeInTheDocument();
});

test("the '+' button is square and never shrinks", () => {
  useAppStore.setState(makeState({ files: [makeFile()], activeFileId: "f1" }));
  render(<FileTabs />);
  const add = screen.getByRole("button", { name: "Open another file" });
  expect(add).toHaveClass("size-8", "shrink-0");
});

test("keeps the same gap before the toolbar as after the logo", () => {
  useAppStore.setState(makeState({ files: [makeFile()], activeFileId: "f1" }));
  const { container } = render(<FileTabs />);
  expect(container.firstElementChild).toHaveClass("mx-8");
});
