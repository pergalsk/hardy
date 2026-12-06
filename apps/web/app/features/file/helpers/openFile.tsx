import type React from "react";
import { nanoid } from "nanoid";
import { isHar } from "@repo/har-types";
import { readFileData } from "./readFileData";
import * as fileSession from "../session";
import { useAppStore } from "../../../store/store";
import { addToast } from "../../notifications/actions";
import { FileReadError } from "../components/FileReadError";
import { formatFileSize } from "../../../core/helpers/formatFileSize";

// Chrome limits the memory of a tab (about 2-4 GB) and a parsed HAR takes
// several times more memory than the file, so warn well before that.
export const TOTAL_SIZE_WARNING_BYTES = 500 * 1024 * 1024;

const warnIfTooBig = () => {
  const total = useAppStore
    .getState()
    .files.reduce((sum, file) => sum + file.size, 0);
  if (total > TOTAL_SIZE_WARNING_BYTES) {
    addToast({
      type: "alert",
      message: `Opened files take ${formatFileSize(total)}. The browser can get slow or run out of memory. Close some files.`,
    });
  }
};

export async function openFile(file: File, message: string | React.JSX.Element) {
  const { name, size, lastModified } = file;

  // the same file (name + size + last modified) is already open: show its tab
  const same = fileSession.findSameFile(useAppStore.getState().files, file);
  if (same) {
    fileSession.switchFile(same.fileId);
    return;
  }

  try {
    const rawData = await readFileData(file);
    const data: unknown = JSON.parse(rawData);

    if (!isHar(data)) {
      addToast({ type: "alert", message });
      return;
    }

    fileSession.openFile({ fileId: nanoid(), name, size, lastModified, data });
    warnIfTooBig();
  } catch (error) {
    const reason =
      error instanceof SyntaxError
        ? "The file contains invalid HAR format."
        : error instanceof DOMException
          ? `Read failed: ${error.message}`
          : "An unexpected error occurred.";

    addToast({
      type: "alert",
      message: <FileReadError name={name} reason={reason} />,
    });
  }
}

/** Opens files one by one (in the given order), so the last one is active. */
export async function openFiles(
  files: Iterable<File>,
  getMessage: (file: File) => string | React.JSX.Element,
) {
  for (const file of Array.from(files)) {
    await openFile(file, getMessage(file));
  }
}
