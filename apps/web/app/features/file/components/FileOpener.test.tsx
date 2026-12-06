import { fireEvent, render } from "@testing-library/react";
import { useAppStore } from "../../../store/store";
import { makeState } from "../../../../src/test-state";
import { FileOpener } from "./FileOpener";

const har = JSON.stringify({ log: { version: "1.2", creator: { name: "t", version: "1" }, entries: [] } });

test("renders without crashing", () => {
  const { container } = render(
    <FileOpener>
      <button>Open</button>
    </FileOpener>,
  );
  expect(container).not.toBeEmptyDOMElement();
});

test("lets the user pick several files", () => {
  const { container } = render(<FileOpener />);
  expect(container.querySelector("input[type=file]")).toHaveAttribute(
    "multiple",
  );
});

test("opens every picked file", async () => {
  useAppStore.setState(makeState());
  const { container } = render(<FileOpener />);
  const input = container.querySelector("input[type=file]")!;

  fireEvent.change(input, {
    target: {
      files: [new File([har], "a.har"), new File([har + " "], "b.har")],
    },
  });

  await vi.waitFor(() =>
    expect(useAppStore.getState().files.map((f) => f.label)).toEqual([
      "a.har",
      "b.har",
    ]),
  );
});
