import { fireEvent, render, screen } from "@testing-library/react";
import { FileDropZone, useIsDragging } from "./FileDropZone";
import * as openHarFiles from "../helpers/openHarFiles";

afterEach(() => vi.restoreAllMocks());

const drop = (target: Element, files: File[]) => {
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: { files } });
  fireEvent(target, event);
};

test("renders its children", () => {
  render(
    <FileDropZone>
      <p>content</p>
    </FileDropZone>,
  );
  expect(screen.getByText("content")).toBeInTheDocument();
});

test("opens all dropped files, also when dropped on a child", () => {
  const open = vi.spyOn(openHarFiles, "openHarFiles").mockResolvedValue();
  render(
    <FileDropZone>
      <p>content</p>
    </FileDropZone>,
  );
  const files = [new File(["{}"], "a.har"), new File(["{}"], "b.har")];

  drop(screen.getByText("content"), files);

  expect(open).toHaveBeenCalledWith(files);
});

test("tells nested components while files are dragged over the page", () => {
  const Probe = () => <p>{useIsDragging() ? "dragging" : "idle"}</p>;
  render(
    <FileDropZone>
      <Probe />
    </FileDropZone>,
  );
  expect(screen.getByText("idle")).toBeInTheDocument();

  fireEvent.dragEnter(screen.getByText("idle"));
  expect(screen.getByText("dragging")).toBeInTheDocument();
});
