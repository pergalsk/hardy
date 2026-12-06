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

test("'Open file' opens the picker and keeps the filter unchanged", () => {
  useAppStore.setState({
    ...makeStateWithFile({}, { filterFields: fields }),
    uiPersistent: { ...initialUiPersistentState, filterActive: true },
  });
  const inputClick = vi.spyOn(HTMLInputElement.prototype, "click");

  render(<AppHeaderActions />);
  fireEvent.click(screen.getByRole("button", { name: "Open file" }));

  expect(inputClick).toHaveBeenCalledTimes(1);
  expect(useAppStore.getState().uiPersistent.filterActive).toBe(true);
  expect(viewOf().filterFields).toEqual(fields);

  inputClick.mockRestore();
});

test("'Open file' is visible without an open file too", () => {
  useAppStore.setState(makeState());
  render(<AppHeaderActions />);
  expect(screen.getByRole("button", { name: "Open file" })).toBeInTheDocument();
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
