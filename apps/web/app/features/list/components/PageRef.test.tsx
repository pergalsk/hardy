import { renderInFile } from "../../../../src/test-state";
import { PageRef } from "./PageRef";

test("renders without crashing", () => {
  const { container } = renderInFile(<PageRef pageref="page_1" />);
  expect(container).not.toBeEmptyDOMElement();
});
