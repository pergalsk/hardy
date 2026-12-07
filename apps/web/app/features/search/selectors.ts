import { AppState } from "../../store/store";
import { selectView } from "../../store/views";

export const selectSearchTarget = (state: AppState, fileId: string) =>
  selectView(state, fileId).searchTarget;
