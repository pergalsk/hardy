import { renderInFile } from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { ListItem } from "./ListItem";

test("renders without crashing", () => {
  const { container } = renderInFile(
    <ListItem item={mockHarEntry} isSelected={false} isPinned={false} />,
  );
  expect(container).not.toBeEmptyDOMElement();
});
