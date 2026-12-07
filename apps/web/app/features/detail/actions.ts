import { useAppStore, TabCode } from "../../store/store";
import { updateView } from "../../store/views";

export const setTab = (fileId: string, tab: TabCode) =>
  updateView(fileId, () => ({ tab, searchTarget: null }));

export const setDetailFormatter = (formatterId: string) =>
  useAppStore.setState((state) => ({
    uiPersistent: { ...state.uiPersistent, detailFormatterId: formatterId },
  }));
