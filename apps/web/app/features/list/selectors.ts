import { AppState } from "../../store/store";
import { selectView } from "../../store/views";

// Pure functions of (state, fileId), so they work for any open file.
export const selectFilterFields = (state: AppState, fileId: string) =>
  selectView(state, fileId).filterFields;
export const selectSorting = (state: AppState, fileId: string) =>
  selectView(state, fileId).sorting;
export const selectPinnedIds = (state: AppState, fileId: string) =>
  selectView(state, fileId).pinnedIds;
export const selectRowId = (state: AppState, fileId: string) =>
  selectView(state, fileId).rowId;
export const selectShowPinnedOnly = (state: AppState, fileId: string) =>
  selectView(state, fileId).showPinnedOnly;
