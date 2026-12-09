import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { useAppStore, initialUiPersistentState } from "../../../store/store";
import { makeStateWithFile } from "../../../../src/test-state";
import { ToolbarMenu } from "./ToolbarMenu";

const fileId = () => useAppStore.getState().activeFileId;
const kebab = () => screen.getByRole("button", { name: "More actions" });

beforeEach(() => {
  useAppStore.setState({
    ...makeStateWithFile(),
    uiPersistent: { ...initialUiPersistentState, filterActive: true },
  });
});

test("is closed until the kebab button is clicked", () => {
  render(<ToolbarMenu fileId={fileId()} onOpenSettings={() => {}} />);
  expect(kebab()).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("group")).not.toBeInTheDocument();

  fireEvent.click(kebab());
  expect(kebab()).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("group", { name: "More actions" })).toBeInTheDocument();
});

test("lists the actions with labels and shows the toggle state", () => {
  render(<ToolbarMenu fileId={fileId()} onOpenSettings={() => {}} />);
  fireEvent.click(kebab());

  const filter = screen.getByRole("button", { name: "Filter list" });
  expect(filter).toHaveTextContent("Filter list");
  expect(filter).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Export HAR" })).toBeInTheDocument();
  // no pins yet
  expect(screen.getByRole("button", { name: "Unpin all" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("a toggle in the menu changes the state and keeps the menu open", () => {
  render(<ToolbarMenu fileId={fileId()} onOpenSettings={() => {}} />);
  fireEvent.click(kebab());
  fireEvent.click(screen.getByRole("button", { name: "Filter list" }));

  expect(useAppStore.getState().uiPersistent.filterActive).toBe(false);
  expect(screen.getByRole("group")).toBeInTheDocument();
});

test("settings closes the menu and opens the settings", () => {
  const onOpenSettings = vi.fn();
  render(<ToolbarMenu fileId={fileId()} onOpenSettings={onOpenSettings} />);
  fireEvent.click(kebab());
  fireEvent.click(screen.getByRole("button", { name: "Settings" }));

  expect(onOpenSettings).toHaveBeenCalledOnce();
  expect(screen.queryByRole("group")).not.toBeInTheDocument();
});

test("closes on Escape", () => {
  render(<ToolbarMenu fileId={fileId()} onOpenSettings={() => {}} />);
  fireEvent.click(kebab());
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("group")).not.toBeInTheDocument();
});
