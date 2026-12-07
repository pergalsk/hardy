import { renderInFile } from "../../../../src/test-state";
import { ListFilter } from "./ListFilter";

test("renders without crashing", () => {
  const { container } = renderInFile(<ListFilter />);
  expect(container).not.toBeEmptyDOMElement();
});
