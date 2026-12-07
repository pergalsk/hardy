import { screen, act } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import {
  makeHarFile,
  makeStateWithFile,
  renderInFile,
} from "../../../../src/test-state";
import { setFilterFields, clearFilter } from "../actions";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { List } from "./List";

test("renders without crashing", () => {
  useAppStore.setState(makeStateWithFile());
  const { container } = renderInFile(<List />);
  expect(container).not.toBeEmptyDOMElement();
});

const makeEntry = (method: string, url: string, status: number) => ({
  ...mockHarEntry,
  request: { ...mockHarEntry.request, method, url },
  response: { ...mockHarEntry.response, status, statusText: String(status) },
});

const setupStore = () =>
  useAppStore.setState({
    ...makeStateWithFile(),
    files: [
      makeHarFile([
        makeEntry("GET", "https://api.example.com/users", 200),
        makeEntry("POST", "https://api.example.com/posts", 201),
        makeEntry("DELETE", "https://api.example.com/comments", 404),
      ]),
    ],
    settings: { groupHidden: false, excludeHidden: true, hideEmptyPages: true },
    uiPersistent: { filterActive: false, sortingActive: false, showPages: false, detailFormatterId: null },
  });

describe("List — filter behavior", () => {
  beforeEach(setupStore);

  afterEach(() => {
    act(() => clearFilter("f1"));
  });

  it("renders all rows when no filter is active", () => {
    renderInFile(<List />);
    expect(screen.getAllByText(/^#\d+$/).length).toBe(3);
  });

  it("hides non-matching rows when a URL filter is applied", () => {
    renderInFile(<List />);
    act(() => setFilterFields("f1", { url: "users", method: "", status: "" }));
    expect(screen.getAllByText(/^#\d+$/).length).toBe(1);
    expect(screen.getByText("#1")).toBeInTheDocument();
  });

  it("restores all rows when the filter is cleared", () => {
    renderInFile(<List />);
    act(() => setFilterFields("f1", { url: "users", method: "", status: "" }));
    expect(screen.getAllByText(/^#\d+$/).length).toBe(1);
    act(() => clearFilter("f1"));
    expect(screen.getAllByText(/^#\d+$/).length).toBe(3);
  });

  it("filters by HTTP method", () => {
    renderInFile(<List />);
    act(() => setFilterFields("f1", { url: "", method: "POST", status: "" }));
    expect(screen.getAllByText(/^#\d+$/).length).toBe(1);
    expect(screen.getByText("#2")).toBeInTheDocument();
  });

  it("filters by HTTP status", () => {
    renderInFile(<List />);
    act(() => setFilterFields("f1", { url: "", method: "", status: "404" }));
    expect(screen.getAllByText(/^#\d+$/).length).toBe(1);
    expect(screen.getByText("#3")).toBeInTheDocument();
  });
});
