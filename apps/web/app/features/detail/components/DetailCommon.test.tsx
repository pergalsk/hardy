import { useAppStore } from "../../../store/store";
import {
  renderInFile,
  setStoreFile,
  makeHarFile,
} from "../../../../src/test-state";
import { mockHarEntry } from "../../../../src/test-fixtures";
import { DetailCommon } from "./DetailCommon";

beforeEach(() => {
  setStoreFile();
  useAppStore.setState({ files: [makeHarFile([mockHarEntry])] });
});

test("shows the summary fields of the selected entry", () => {
  const { container } = renderInFile(<DetailCommon />);
  expect(container).toHaveTextContent("URL:");
  expect(container).toHaveTextContent("Method:GET");
  expect(container).toHaveTextContent("Status:200OK");
  expect(container).toHaveTextContent("HTTP version:HTTP/1.1");
  expect(container).toHaveTextContent("Security state:secure");
  expect(container).toHaveTextContent("Time:123.45 ms");
  expect(container).toHaveTextContent("Server IP:93.184.216.34");
});

const setStatus = (status: number) =>
  useAppStore.setState({
    files: [
      makeHarFile([
        { ...mockHarEntry, response: { ...mockHarEntry.response, status } },
      ]),
    ],
  });

describe("DetailCommon — error status", () => {
  it.each([400, 404, 502, 599])("uses error colors for status %i", (status) => {
    setStatus(status);
    const { container } = renderInFile(<DetailCommon />);
    expect(container.firstChild).toHaveClass("bg-[#ffeded]");
    expect(container.querySelector("hr")).toHaveClass("border-red-200");
  });

  it.each([200, 301, 600])("uses default colors for status %i", (status) => {
    setStatus(status);
    const { container } = renderInFile(<DetailCommon />);
    expect(container.firstChild).toHaveClass("bg-mirage-50");
    expect(container.querySelector("hr")).toHaveClass("border-mirage-100");
  });
});
