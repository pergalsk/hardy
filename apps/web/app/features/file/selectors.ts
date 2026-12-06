import { AppState } from "../../store/store";

export const selectFiles = (state: AppState) => state.files;
export const selectActiveFileId = (state: AppState) => state.activeFileId;
export const selectFileTabs = (state: AppState) =>
  selectFiles(state).map(({ fileId, label }) => ({ fileId, label }));
