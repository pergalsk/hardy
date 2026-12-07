import { useAppStore } from "../../store/store";
import { updateView } from "../../store/views";
import { detailFormatters } from "@repo/formatter-core/registry";
import { sectionTabs } from "./types";
import type { SearchMatch } from "./types";

/**
 * Opens the entry of a search match in a file: selects the row, switches the tab
 * and stores the target, so the detail can scroll to it and highlight it.
 */
export const openSearchMatch = (
  fileId: string,
  match: SearchMatch,
  query: string,
) => {
  updateView(fileId, (view) => ({
    rowId: match.entryId,
    tab: sectionTabs[match.section],
    searchTarget: {
      section: match.section,
      label: match.label,
      query: query.trim(),
      key: (view.searchTarget?.key ?? 0) + 1,
    },
  }));
  useAppStore.setState((state) => ({
    uiPersistent: {
      ...state.uiPersistent,
      // tabs are rendered by the default (first) detail formatter only
      detailFormatterId:
        detailFormatters.getDefaultFormatter("detail")?.[0] ??
        state.uiPersistent.detailFormatterId,
    },
  }));
};
