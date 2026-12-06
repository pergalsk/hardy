import { renderInFile } from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { HiddenItemsGroup } from "./HiddenItemsGroup";

test("renders without crashing", () => {
  const { container } = renderInFile(
    <HiddenItemsGroup group={[{ ...mockHarEntry, $$hidden: true }]} />,
  );
  expect(container).not.toBeEmptyDOMElement();
});
