import { renderInFile } from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { ListItems } from "./ListItems";

test("renders without crashing", () => {
  const { container } = renderInFile(<ListItems items={[mockHarEntry]} />);
  expect(container).not.toBeEmptyDOMElement();
});
