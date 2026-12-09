import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { SettingsButton } from "./Settings";

test("calls onClick when the settings button is clicked", () => {
  const onClick = vi.fn();
  render(<SettingsButton onClick={onClick} />);
  fireEvent.click(screen.getByRole("button", { name: "Settings" }));
  expect(onClick).toHaveBeenCalledOnce();
});

test("shows the label as a menu row with withLabel", () => {
  render(<SettingsButton onClick={() => {}} withLabel />);
  expect(screen.getByRole("button", { name: "Settings" })).toHaveTextContent(
    "Settings",
  );
});
