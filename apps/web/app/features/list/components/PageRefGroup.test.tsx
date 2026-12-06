import { renderInFile } from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { PageRefGroup } from "./PageRefGroup";

test("renders without crashing", () => {
  const { container } = renderInFile(
    <PageRefGroup items={[mockHarEntry]} />,
  );
  expect(container).not.toBeEmptyDOMElement();
});
