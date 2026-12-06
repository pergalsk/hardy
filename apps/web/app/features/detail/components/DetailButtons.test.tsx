import { renderInFile } from "../../../../src/test-state";
import { DetailButtons } from "./DetailButtons";

test("renders without crashing", () => {
  const { container } = renderInFile(<DetailButtons />);
  expect(container).not.toBeEmptyDOMElement();
});
