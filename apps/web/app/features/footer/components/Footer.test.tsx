import { render, screen } from "@testing-library/react";
import { Footer, FooterEmpty } from "./Footer";
import { APP_VERSION } from "../../../core/appVersion";

test("renders without crashing", () => {
  const { container } = render(<Footer />);
  expect(container).not.toBeEmptyDOMElement();
});

test("empty footer shows the app version", () => {
  render(<FooterEmpty />);
  expect(screen.getByTestId("app-version")).toHaveTextContent(APP_VERSION);
});
