import { render, screen } from "@testing-library/react";
import { useAppStore } from "../store/store";
import { mockHarEntry } from "../../src/test-fixtures";
import {
  makeHarFile,
  makeState,
  makeView,
} from "../../src/test-state";
import { setRowId } from "../features/list/actions";
import { MainContent } from "./MainContent";

const entry = (url: string) => ({
  ...mockHarEntry,
  request: { ...mockHarEntry.request, url },
  response: {
    ...mockHarEntry.response,
    headers: [],
    content: { size: 0, mimeType: "text/plain", text: "" },
  },
});

const twoFiles = () =>
  useAppStore.setState(
    makeState({
      files: [
        makeHarFile([entry("https://a.test/one"), entry("https://a.test/two")], {
          fileId: "a",
        }),
        makeHarFile([entry("https://b.test/one")], { fileId: "b" }),
      ],
      activeFileId: "a",
      views: { a: makeView(), b: makeView() },
    }),
  );

test("renders without crashing", () => {
  useAppStore.setState(makeState());
  const { container } = render(<MainContent />);
  expect(container).not.toBeEmptyDOMElement();
});

test("shows the start screen when no file is open", () => {
  useAppStore.setState(makeState());
  render(<MainContent />);
  expect(screen.getByText("Drop HAR file here")).toBeInTheDocument();
});

test("keeps inactive files mounted but hidden", () => {
  twoFiles();
  render(<MainContent />);

  expect(screen.getAllByText("#1")).toHaveLength(2);
  const [first, second] = screen.getAllByText("#1");
  expect(first).toBeVisible();
  expect(second).not.toBeVisible();
  expect(screen.queryByText("Drop HAR file here")).not.toBeInTheDocument();
});

test("switching the active file swaps what is visible", () => {
  twoFiles();
  render(<MainContent />);

  useAppStore.setState({ activeFileId: "b" });

  // wait for the transition
  return screen.findAllByText("#1").then(([first, second]) => {
    expect(first).not.toBeVisible();
    expect(second).toBeVisible();
  });
});

test("changing the view of one file does not touch the other", () => {
  twoFiles();
  render(<MainContent />);

  setRowId("a", 1);

  expect(useAppStore.getState().views.a!.rowId).toBe(1);
  expect(useAppStore.getState().views.b!.rowId).toBe(0);
});

test("an open file without entries shows the start screen", () => {
  useAppStore.setState(
    makeState({
      files: [makeHarFile([], { fileId: "a" })],
      activeFileId: "a",
      views: { a: makeView() },
    }),
  );
  render(<MainContent />);
  expect(screen.getByText("Drop HAR file here")).toBeInTheDocument();
});
