import type React from "react";
import { render } from "@testing-library/react";
import type { Har } from "@repo/har-types";
import {
  createFileView,
  initialJsonViewerSettings,
  initialSettings,
  initialUiPersistentState,
  useAppStore,
  type AppState,
  type File,
  type FileView,
} from "../app/store/store";
import { FileIdProvider } from "../app/features/file/FileIdContext";

export const makeFile = (overrides: Partial<File> = {}): File => ({
  fileId: "f1",
  name: "test.har",
  label: "test.har",
  size: 1024,
  lastModified: 1,
  data: null,
  ...overrides,
});

export const makeHarFile = (entries: unknown[], overrides: Partial<File> = {}) =>
  makeFile({ data: { log: { entries } } as unknown as Har, ...overrides });

export const makeView = (overrides: Partial<FileView> = {}): FileView => ({
  ...createFileView(),
  ...overrides,
});

/** Plain state (not the store) for testing selectors. */
export const makeState = (overrides: Partial<AppState> = {}): AppState => ({
  files: [],
  activeFileId: "",
  views: {},
  toasts: [],
  uiPersistent: { ...initialUiPersistentState },
  settings: { ...initialSettings },
  jsonViewer: { ...initialJsonViewerSettings },
  ...overrides,
});

/** State with one open, active file "f1" and its view. */
export const makeStateWithFile = (
  file: Partial<File> = {},
  view: Partial<FileView> = {},
): AppState => {
  const { fileId } = makeFile(file);
  return makeState({
    files: [makeFile(file)],
    activeFileId: fileId,
    views: { [fileId]: makeView(view) },
  });
};

/** Sets the store to one open, active file "f1" and its view. */
export const setStoreFile = (
  file: Partial<File> = {},
  view: Partial<FileView> = {},
) => useAppStore.setState(makeStateWithFile(file, view));

export const viewOf = (fileId = "f1") => useAppStore.getState().views[fileId]!;

/** Renders a component the way MainContent does: inside a file view. */
export const renderInFile = (ui: React.ReactElement, fileId = "f1") =>
  render(ui, {
    wrapper: ({ children }) => (
      <FileIdProvider value={fileId}>{children}</FileIdProvider>
    ),
  });
