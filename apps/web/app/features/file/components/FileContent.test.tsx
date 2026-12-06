import { useAppStore, initialUiPersistentState } from "../../../store/store";
import { renderInFile, setStoreFile } from "../../../../src/test-state";
import { FileContent } from "./FileContent";

beforeEach(() => {
  setStoreFile();
  useAppStore.setState({
    uiPersistent: { ...initialUiPersistentState, detailFormatterId: null },
  });
});

test("renders without crashing", () => {
  const { container } = renderInFile(<FileContent />);
  expect(container).not.toBeEmptyDOMElement();
});
