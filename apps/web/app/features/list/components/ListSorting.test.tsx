import { screen, fireEvent, act } from "@testing-library/react";
import { renderInFile, setStoreFile, viewOf } from "../../../../src/test-state";
import { clearSorting } from "../actions";
import { ListSorting } from "./ListSorting";

beforeEach(() => {
  setStoreFile();
});

test("renders without crashing", () => {
  const { container } = renderInFile(<ListSorting />);
  expect(container).not.toBeEmptyDOMElement();
});

describe("ListSorting — sort behavior", () => {
  beforeEach(() => {
    act(() => clearSorting("f1"));
  });

  it("clicking a sort button sets sortBy to that field", () => {
    renderInFile(<ListSorting />);
    fireEvent.click(screen.getByRole("button", { name: /^url$/i }));
    expect(viewOf().sorting.sortBy).toBe("url");
    expect(viewOf().sorting.sortDir).toBe("asc");
  });

  it("clicking the same sort button again toggles direction to desc", () => {
    renderInFile(<ListSorting />);
    fireEvent.click(screen.getByRole("button", { name: /^url$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^url$/i }));
    expect(viewOf().sorting.sortBy).toBe("url");
    expect(viewOf().sorting.sortDir).toBe("desc");
  });

  it("clicking a different sort button changes sortBy and resets direction", () => {
    renderInFile(<ListSorting />);
    fireEvent.click(screen.getByRole("button", { name: /^url$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^url$/i })); // now desc
    fireEvent.click(screen.getByRole("button", { name: /^status$/i }));
    expect(viewOf().sorting.sortBy).toBe("status");
    expect(viewOf().sorting.sortDir).toBe("asc");
  });

  it("clicking the same button three times cycles asc → desc → asc", () => {
    renderInFile(<ListSorting />);
    const btn = screen.getByRole("button", { name: /^method$/i });
    fireEvent.click(btn);
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(viewOf().sorting.sortDir).toBe("asc");
  });
});
