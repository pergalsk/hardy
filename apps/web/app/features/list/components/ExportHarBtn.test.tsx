import { render, screen } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { mockHarEntry } from "../../../../src/test-fixtures";
import {
  makeHarFile,
  makeState,
  makeStateWithFile,
} from "../../../../src/test-state";
import { ExportHarBtn } from "./ExportHarBtn";

const openFile = (url = "") =>
  useAppStore.setState({
    ...makeStateWithFile({}, { filterFields: { url, method: "", status: "" } }),
    files: [makeHarFile([mockHarEntry])],
  });

beforeEach(() => {
  useAppStore.setState(makeState());
});

test("renders disabled when no file is open", () => {
  render(<ExportHarBtn fileId="f1" />);
  expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true");
});

test("renders enabled when a file is open and entries are visible", () => {
  openFile();
  render(<ExportHarBtn fileId="f1" />);
  expect(screen.getByRole("button")).not.toHaveAttribute("aria-disabled");
});

test("renders disabled when the filter hides all entries", () => {
  openFile("no-such-url-xyz");
  render(<ExportHarBtn fileId="f1" />);
  expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true");
});

test("exports the file given by fileId, not the active one", () => {
  openFile();
  useAppStore.setState({ activeFileId: "other" });
  render(<ExportHarBtn fileId="f1" />);
  expect(screen.getByRole("button")).not.toHaveAttribute("aria-disabled");
});
