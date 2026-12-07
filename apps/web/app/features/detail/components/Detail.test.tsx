import { screen, fireEvent } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { updateView } from "../../../store/views";
import {
  renderInFile,
  setStoreFile,
  makeHarFile,
  viewOf,
} from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { Detail } from "./Detail";

// Response with no body/content-type so no JSON formatter is invoked
// (the JSON formatter needs HostProvider which is not provided in unit tests)
const entry = {
  ...mockHarEntry,
  response: {
    ...mockHarEntry.response,
    headers: [],
    content: { size: 0, mimeType: "text/plain", text: "" },
  },
};

beforeEach(() => {
  setStoreFile();
  useAppStore.setState({ files: [makeHarFile([entry])] });
});

const sectionNames = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("[data-search-section]")).map((el) =>
    el.getAttribute("data-search-section"),
  );

describe("Detail — tab content", () => {
  it.each([
    ["Request", ["url", "reqHeader", "reqBody"]],
    ["Response", ["url", "resHeader", "resBody"]],
    ["Cookies", ["url", "reqCookie", "resCookie"]],
    ["Timing", ["url"]],
  ])("%s tab shows its search sections", (name, sections) => {
    const { container } = renderInFile(<Detail />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(name, "i") }));
    expect(sectionNames(container)).toEqual(sections);
  });

  it("renders no sections when the selected row has no entry", () => {
    updateView("f1", () => ({ rowId: 99 }));
    const { container } = renderInFile(<Detail />);
    expect(sectionNames(container)).toEqual([]);
  });
});

describe("Detail — tab switching", () => {
  it("shows the Request tab content by default", () => {
    renderInFile(<Detail />);
    expect(viewOf().tab).toBe("REQ");
    expect(screen.getByRole("button", { name: /request/i })).toBeInTheDocument();
  });

  it("clicking the Response tab switches to RES", () => {
    renderInFile(<Detail />);
    fireEvent.click(screen.getByRole("button", { name: /response/i }));
    expect(viewOf().tab).toBe("RES");
  });

  it("clicking the Cookies tab switches to COO", () => {
    renderInFile(<Detail />);
    fireEvent.click(screen.getByRole("button", { name: /cookies/i }));
    expect(viewOf().tab).toBe("COO");
  });

  it("clicking the Timing tab switches to TIM", () => {
    renderInFile(<Detail />);
    fireEvent.click(screen.getByRole("button", { name: /timing/i }));
    expect(viewOf().tab).toBe("TIM");
  });

  it("clicking Request tab after switching returns to REQ", () => {
    renderInFile(<Detail />);
    fireEvent.click(screen.getByRole("button", { name: /response/i }));
    fireEvent.click(screen.getByRole("button", { name: /request/i }));
    expect(viewOf().tab).toBe("REQ");
  });
});
