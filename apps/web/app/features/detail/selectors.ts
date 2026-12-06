import { AppState } from "../../store/store";
import { selectView } from "../../store/views";

export const selectTab = (state: AppState, fileId: string) =>
  selectView(state, fileId).tab;
