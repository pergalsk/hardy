import { render, screen } from "@testing-library/react";
import { AppInfo } from "./AppInfo";
import { APP_VERSION } from "../../../core/appVersion";

test("shows logo, name, description and version", () => {
  render(<AppInfo />);
  expect(screen.getByAltText("HARDY logo")).toBeInTheDocument();
  expect(screen.getByText("HARDY")).toBeInTheDocument();
  expect(screen.getByText("App for viewing HAR files")).toBeInTheDocument();
  expect(screen.getByTestId("app-version")).toHaveTextContent(
    `Version ${APP_VERSION}`,
  );
});
