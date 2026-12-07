import { useEffect } from "react";
import type { RefObject } from "react";
import { useFileSelector } from "../../file/FileIdContext";
import { selectSearchTarget } from "../selectors";
import { selectRowId } from "../../list/selectors";
import { highlightText, clearHighlight } from "../helpers/highlightText";
import { searchSectionSelector } from "../sections";

/**
 * Scrolls to and highlights the current search target inside the detail
 * and scrolls the list to the selected row.
 */
export function useSearchHighlight(rootRef: RefObject<HTMLElement | null>): void {
  const target = useFileSelector(selectSearchTarget);
  const rowId = useFileSelector(selectRowId);

  useEffect(() => {
    const root = rootRef.current;
    if (!target || !root) return;

    // look only inside this file's view, other open files render the same rows
    root
      .closest("main")
      ?.querySelector(`[data-row-id="${rowId}"]`)
      ?.scrollIntoView({ block: "nearest" });

    const container = root.querySelector<HTMLElement>(
      searchSectionSelector(target.section),
    );
    if (container) highlightText(container, target.query, target.label);

    return clearHighlight;
  }, [target, rowId, rootRef]);
}
