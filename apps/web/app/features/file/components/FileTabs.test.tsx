import { render, screen } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { makeFile, makeState } from "../../../../src/test-state";
import { FileTabs } from "./FileTabs";

beforeEach(() => {
  useAppStore.setState(makeState());
});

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
