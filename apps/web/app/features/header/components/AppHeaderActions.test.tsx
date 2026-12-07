import { fireEvent, render, screen } from "@testing-library/react";
import { useAppStore, initialUiPersistentState } from "../../../store/store";
import {
  makeFile,
  makeState,
  makeStateWithFile,
  makeView,
  viewOf,
} from "../../../../src/test-state";
import { AppHeaderActions } from "./AppHeaderActions";

const fields = { url: "keep-me", method: "", status: "" };

test("renders without crashing", () => {
  useAppStore.setState(makeState());
  const { container } = render(<AppHeaderActions />);
  expect(container).not.toBeEmptyDOMElement();
});

test("has no 'Open file' button, files are opened with the '+' tab", () => {
  useAppStore.setState(makeStateWithFile());
  render(<AppHeaderActions />);
  expect(screen.queryByRole("button", { name: "Open file" })).not.toBeInTheDocument();
});

test("without a file only the options are shown", () => {
  useAppStore.setState(makeState());
  render(<AppHeaderActions />);
  expect(screen.queryByRole("button", { name: "Open file" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Search" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Settings" })).toBeInTheDocument();
});

test("hiding the filter clears the filter of every file", () => {
  useAppStore.setState({
    files: [makeFile({ fileId: "a" }), makeFile({ fileId: "b" })],
    activeFileId: "b",
    views: {
      a: makeView({ filterFields: fields }),
      b: makeView({ filterFields: fields }),
    },
    uiPersistent: { ...initialUiPersistentState, filterActive: true },
  });

  render(<AppHeaderActions />);
  fireEvent.click(screen.getByRole("button", { name: "Filter list" }));

  expect(useAppStore.getState().uiPersistent.filterActive).toBe(false);
  expect(viewOf("a").filterFields.url).toBe("");
  expect(viewOf("b").filterFields.url).toBe("");
});

test("unpin all clears only the pins of the active file", () => {
  useAppStore.setState({
    files: [makeFile({ fileId: "a" }), makeFile({ fileId: "b" })],
    activeFileId: "b",
    views: {
      a: makeView({ pinnedIds: new Set([1]) }),
      b: makeView({ pinnedIds: new Set([2]) }),
    },
  });

  render(<AppHeaderActions />);
  fireEvent.click(screen.getByRole("button", { name: "Unpin all" }));

  expect(viewOf("b").pinnedIds.size).toBe(0);
  expect([...viewOf("a").pinnedIds]).toEqual([1]);
});
