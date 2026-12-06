import { fireEvent, render, screen } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { makeFile, makeState } from "../../../../src/test-state";
import { FileTabsMenu } from "./FileTabsMenu";

const files = [
  makeFile({ fileId: "a", label: "first.har" }),
  makeFile({ fileId: "b", label: "second.har" }),
];

beforeEach(() => {
  useAppStore.setState(makeState({ files, activeFileId: "x" }));
});

const openMenu = () =>
  fireEvent.click(screen.getByRole("button", { name: "2 more files" }));

test("shows the number of hidden files and a closed menu", () => {
  render(<FileTabsMenu files={files} />);
  expect(screen.getByRole("button", { name: "2 more files" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

test("lists the hidden files when opened", () => {
  render(<FileTabsMenu files={files} />);
  openMenu();
  expect(
    screen.getAllByRole("menuitem").map((item) => item.textContent),
  ).toEqual(["first.har", "second.har"]);
});

test("picking a file switches to it and closes the menu", () => {
  render(<FileTabsMenu files={files} />);
  openMenu();

  fireEvent.click(screen.getByText("second.har"));

  expect(useAppStore.getState().activeFileId).toBe("b");
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

test("a file can be closed from the menu", () => {
  render(<FileTabsMenu files={files} />);
  openMenu();

  fireEvent.click(screen.getByRole("button", { name: "Close first.har" }));

  expect(useAppStore.getState().files.map((f) => f.fileId)).toEqual(["b"]);
});

test("closes on Escape and on a click outside", () => {
  render(
    <>
      <FileTabsMenu files={files} />
      <p>outside</p>
    </>,
  );
  openMenu();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();

  openMenu();
  fireEvent.pointerDown(screen.getByText("outside"));
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});

test("opens to the right of the button, capped to the viewport", () => {
  render(<FileTabsMenu files={files} />);
  openMenu();
  const menu = screen.getByRole("menu");
  expect(menu).toHaveClass("left-0");
  expect(menu).not.toHaveClass("right-0");
  expect(menu).toHaveClass("max-w-[calc(100vw-1rem)]");
});
