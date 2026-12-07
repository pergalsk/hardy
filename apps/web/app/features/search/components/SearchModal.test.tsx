import { render, screen, fireEvent, act } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { updateView } from "../../../store/views";
import { makeHarFile, setStoreFile, viewOf } from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { SearchModal } from "./SearchModal";

const entries = [
  mockHarEntry,
  {
    ...mockHarEntry,
    request: { ...mockHarEntry.request, url: "https://other.org/login" },
    response: { ...mockHarEntry.response, cookies: [{ name: "sid", value: "s3cret" }] },
  },
];

const onClose = vi.fn();

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
});

beforeEach(() => {
  vi.useFakeTimers();
  onClose.mockClear();
  setStoreFile();
  useAppStore.setState({ files: [makeHarFile(entries)] });
});

afterEach(() => {
  vi.useRealTimers();
});

const typeQuery = (value: string) => {
  fireEvent.change(screen.getByLabelText("Search", { selector: "input" }), {
    target: { value },
  });
  act(() => vi.advanceTimersByTime(200));
};

test("shows matches after typing", () => {
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("s3cret");
  expect(screen.getByText("Response cookie")).toBeInTheDocument();
  expect(screen.getByText("1 results in 1 entries")).toBeInTheDocument();
});

test("shows no results message", () => {
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("nothing-like-this");
  expect(screen.getByText("No results")).toBeInTheDocument();
});

test("clicking a match opens the entry, switches tab and closes", () => {
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("s3cret");
  fireEvent.click(screen.getByText("Response cookie"));

  const ui = viewOf();
  expect(ui.rowId).toBe(1);
  expect(ui.tab).toBe("COO");
  expect(ui.searchTarget).toMatchObject({ section: "resCookie", label: "sid", query: "s3cret" });
  expect(onClose).toHaveBeenCalled();
});

test("asks to clear the filter when the entry is hidden", () => {
  updateView("f1", () => ({ filterFields: { url: "example", method: "", status: "" } }));
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("s3cret");
  fireEvent.click(screen.getByText("Response cookie"));

  expect(screen.getByText(/hidden by the filter/)).toBeInTheDocument();
  expect(viewOf().rowId).toBe(0);
  expect(onClose).not.toHaveBeenCalled();
});

test("cancel keeps everything as it is", () => {
  updateView("f1", () => ({ filterFields: { url: "example", method: "", status: "" } }));
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("s3cret");
  fireEvent.click(screen.getByText("Response cookie"));
  fireEvent.click(screen.getByText("Cancel"));

  expect(screen.queryByText(/hidden by the filter/)).not.toBeInTheDocument();
  expect(viewOf().filterFields.url).toBe("example");
  expect(viewOf().rowId).toBe(0);
});

test("clear filter opens the entry", () => {
  updateView("f1", () => ({ filterFields: { url: "example", method: "", status: "" } }));
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("s3cret");
  fireEvent.click(screen.getByText("Response cookie"));
  fireEvent.click(screen.getByText("Clear filter"));

  expect(viewOf().filterFields.url).toBe("");
  expect(viewOf().rowId).toBe(1);
  expect(onClose).toHaveBeenCalled();
});

test("treats an entry hidden by pinned only as hidden and clear shows it", () => {
  updateView("f1", () => ({ pinnedIds: new Set([0]), showPinnedOnly: true }));
  render(<SearchModal fileId="f1" open={true} onClose={onClose} />);
  typeQuery("s3cret");
  fireEvent.click(screen.getByText("Response cookie"));

  expect(screen.getByText(/hidden by the filter or pinned only/)).toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();

  fireEvent.click(screen.getByText("Clear filter"));

  expect(viewOf().showPinnedOnly).toBe(false);
  expect(viewOf().pinnedIds.has(0)).toBe(true);
  expect(viewOf().rowId).toBe(1);
  expect(onClose).toHaveBeenCalled();
});
