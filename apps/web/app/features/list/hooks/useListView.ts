import { useMemo } from "react";
import { useShallow } from "zustand/shallow";
import { useAppStore } from "../../../store/store";
import { selectRawEntries } from "../../../core/selectors";
import { selectSettings, selectShowPages } from "../../settings/selectors";
import {
  selectFilterFields,
  selectPinnedIds,
  selectShowPinnedOnly,
  selectSorting,
} from "../selectors";
import { deriveListView } from "../helpers/listView";
import type { ListView } from "../helpers/listView";

/** List view of a file, built from the list settings in the store. */
export function useListView(fileId: string): ListView {
  const entries = useAppStore((state) => selectRawEntries(state, fileId));
  const filterFields = useAppStore(
    useShallow((state) => selectFilterFields(state, fileId)),
  );
  const showPinnedOnly = useAppStore((state) =>
    selectShowPinnedOnly(state, fileId),
  );
  const pinnedIds = useAppStore((state) => selectPinnedIds(state, fileId));
  const sorting = useAppStore(
    useShallow((state) => selectSorting(state, fileId)),
  );
  const showPages = useAppStore(selectShowPages);
  const { hideEmptyPages } = useAppStore(useShallow(selectSettings));

  return useMemo(
    () =>
      deriveListView(entries, {
        filterFields,
        showPinnedOnly,
        pinnedIds,
        sorting,
        showPages,
        hideEmptyPages,
      }),
    [
      entries,
      filterFields,
      showPinnedOnly,
      pinnedIds,
      sorting,
      showPages,
      hideEmptyPages,
    ],
  );
}
