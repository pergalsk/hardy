"use client";
import { createContext, useContext } from "react";
import { useAppStore, type AppState } from "../../store/store";

// The top level (page layout) decides which file a view shows and passes
// its id down. Components never read the active file from the store.
const FileIdContext = createContext<string | null>(null);

export const FileIdProvider = FileIdContext.Provider;

export function useFileId(): string {
  const fileId = useContext(FileIdContext);
  if (fileId === null) {
    throw new Error("useFileId must be used inside a FileIdProvider");
  }
  return fileId;
}

/** Store selector for the file of the nearest FileIdProvider. */
export function useFileSelector<T>(
  selector: (state: AppState, fileId: string) => T,
): T {
  const fileId = useFileId();
  return useAppStore((state) => selector(state, fileId));
}
