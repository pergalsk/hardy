import {
  useAppStore,
  createFileView,
  type AppState,
  type File,
} from "../../store/store";
import { uniqueFileLabel } from "./helpers/fileLabel";

// File session: the only place that decides what happens to the open files
// and to their view state when a file is opened, switched or closed.
// Every file keeps its own view state (selection, pins, filter, sorting, ...).

export type NewFile = Omit<File, "label">;

/** The open file that is the same as the given one (name + size + last modified). */
export const findSameFile = (
  files: File[],
  { name, size, lastModified }: Pick<File, "name" | "size" | "lastModified">,
) =>
  files.find(
    (file) =>
      file.name === name &&
      file.size === size &&
      file.lastModified === lastModified,
  );

export const openFile = (file: NewFile) =>
  useAppStore.setState((state) => ({
    files: [
      ...state.files,
      {
        ...file,
        label: uniqueFileLabel(
          file.name,
          state.files.map((f) => f.label),
        ),
      },
    ],
    views: { ...state.views, [file.fileId]: createFileView() },
    activeFileId: file.fileId,
  }));

export const switchFile = (fileId: string) =>
  useAppStore.setState((state: AppState) =>
    fileId === state.activeFileId ||
    !state.files.some((file) => file.fileId === fileId)
      ? {}
      : { activeFileId: fileId },
  );

// Closing the active file selects the previous one (like browsers),
// the next one if it was first, or nothing (start screen) if none is left.
export const closeFile = (fileId: string) =>
  useAppStore.setState((state) => {
    const index = state.files.findIndex((file) => file.fileId === fileId);
    if (index === -1) {
      return {};
    }
    const files = state.files.filter((file) => file.fileId !== fileId);
    const views = { ...state.views };
    delete views[fileId];
    if (fileId !== state.activeFileId) {
      return { files, views };
    }
    const nextFile = files[Math.max(0, index - 1)];
    return { files, views, activeFileId: nextFile?.fileId ?? "" };
  });
