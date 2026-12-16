import { render, screen, fireEvent } from "@testing-library/react";
import { TooltipProvider } from "@repo/ui/tooltip";
import { AppInfo } from "./AppInfo";
import { APP_VERSION } from "../../../core/appVersion";

const renderInfo = () =>
  render(
    <TooltipProvider>
      <AppInfo />
    </TooltipProvider>,
  );

test("shows logo, name, description and version", () => {
  renderInfo();
  expect(screen.getByAltText("HARDY logo")).toBeInTheDocument();
  expect(screen.getByText("HARDY")).toBeInTheDocument();
  expect(screen.getByText("App for viewing HAR files")).toBeInTheDocument();
  expect(screen.getByTestId("app-version")).toHaveTextContent(APP_VERSION);
});

test("copy button copies the version and shows it was copied", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { clipboard: { writeText } });
  renderInfo();

  fireEvent.click(screen.getByRole("button", { name: "Copy version" }));

  expect(writeText).toHaveBeenCalledWith(APP_VERSION);
  expect(
    await screen.findByRole("button", { name: "Copied" }),
  ).toBeInTheDocument();
});
