import type { Log, Entry } from "@repo/har-types";
import { AppState } from "../store/store";
import { selectFiles } from "../features/file/selectors";
import { selectRowId } from "../features/list/selectors";

// All selectors are pure functions of (state, fileId).
export const selectFile = (state: AppState, fileId: string) => {
  const files = selectFiles(state);

  if (!Array.isArray(files) || files.length === 0) {
    return null;
  }

  return files.find((file) => file.fileId === fileId) || null;
};

export const selectHarData = (state: AppState, fileId: string): Log | null =>
  selectFile(state, fileId)?.data?.log ?? null;

export const selectRawEntries = (
  state: AppState,
  fileId: string,
): Entry[] | null => selectFile(state, fileId)?.data?.log?.entries ?? null;

export const selectRawEntry = (state: AppState, fileId: string): Entry | null => {
  const entries = selectFile(state, fileId)?.data?.log?.entries;
  const rowId = selectRowId(state, fileId);
  if (!Array.isArray(entries) || rowId == null) return null;
  return entries[rowId] ?? null;
};

export function selectEntry(
  state: AppState,
  fileId: string,
): (Entry & { $$id: number }) | undefined {
  const entries = selectFile(state, fileId)?.data?.log?.entries;
  const rowId = selectRowId(state, fileId);

  if (!Array.isArray(entries) || rowId == null) return undefined;

  const entry = entries[rowId];
  if (entry == null) return undefined;

  return { ...entry, $$id: rowId };
}

export const selectFileSize = (state: AppState, fileId: string) =>
  selectFile(state, fileId)?.size ?? -1;

export const selectEntriesNum = (state: AppState, fileId: string) => {
  const entries = selectFile(state, fileId)?.data?.log?.entries;
  return (Array.isArray(entries) && entries.length) || 0;
};
