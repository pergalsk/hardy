import { screen, fireEvent, act, within } from "@testing-library/react";
import { useAppStore } from "./store/store";
import { updateView } from "./store/views";
import { makeHarFile, makeStateWithFile, renderInFile, viewOf } from "../src/test-state";
import { mockHarEntry } from "../src/test-fixtures";
import { List } from "./features/list/components/List";
import { Detail } from "./features/detail/components/Detail";

// No response body/content-type so the JSON formatter (which needs HostProvider) is not invoked
const noBody = { headers: [], content: { size: 0, mimeType: "text/plain", text: "" } };

const entries = [
  {
    ...mockHarEntry,
    request: { ...mockHarEntry.request, method: "GET", url: "https://example.com/api/alpha" },
    response: { ...mockHarEntry.response, ...noBody, status: 200, statusText: "OK" },
  },
  {
    ...mockHarEntry,
    request: { ...mockHarEntry.request, method: "POST", url: "https://example.com/api/beta" },
    response: { ...mockHarEntry.response, ...noBody, status: 201, statusText: "Created" },
  },
  {
    ...mockHarEntry,
    request: { ...mockHarEntry.request, method: "DELETE", url: "https://example.com/api/gamma" },
    response: { ...mockHarEntry.response, ...noBody, status: 404, statusText: "Not Found" },
  },
];

beforeEach(() => {
  useAppStore.setState({
    ...makeStateWithFile(),
    files: [makeHarFile(entries)],
    settings: { groupHidden: false, excludeHidden: false, hideEmptyPages: true },
    uiPersistent: { filterActive: false, sortingActive: false, showPages: false, detailFormatterId: null },
  });
});

describe("Integration — load HAR → list → detail", () => {
  it("renders the correct number of list rows from a HAR fixture", () => {
    renderInFile(<List />);
    expect(screen.getAllByText(/^#\d+$/).length).toBe(3);
  });

  it("clicking a list row updates the selected rowId in the store", () => {
    renderInFile(<List />);
    // The second item's number label is the easiest stable click target
    const secondItem = screen.getByText("#2").closest("div[class]")!;
    fireEvent.click(secondItem);
    expect(viewOf().rowId).toBe(1);
  });

  it("detail panel shows URL, method, and status labels for the selected entry", () => {
    const { container } = renderInFile(
      <div>
        <List />
        <div data-testid="detail">
          <Detail />
        </div>
      </div>,
    );

    act(() => {
      updateView("f1", () => ({ rowId: 0 }));
    });

    const detail = within(container.querySelector("[data-testid='detail']")!);
    expect(detail.getByText("URL:")).toBeInTheDocument();
    expect(detail.getByText("Method:")).toBeInTheDocument();
    expect(detail.getByText("Status:")).toBeInTheDocument();
    expect(detail.getByText("GET")).toBeInTheDocument();
    expect(detail.getByText("200")).toBeInTheDocument();
  });

  it("switching the selected row updates the detail panel", () => {
    const { container } = renderInFile(
      <div>
        <List />
        <div data-testid="detail">
          <Detail />
        </div>
      </div>,
    );

    act(() => {
      updateView("f1", () => ({ rowId: 1 }));
    });

    const detail = within(container.querySelector("[data-testid='detail']")!);
    expect(detail.getByText("POST")).toBeInTheDocument();
    expect(detail.getByText("201")).toBeInTheDocument();
  });
});
