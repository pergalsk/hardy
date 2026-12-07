import type { Sorting as FileViewSorting } from "../../store/store";
import { SortField, FilterFields, initialFilterFieldsState } from "../../store/store";
import { updateView, updateAllViews } from "../../store/views";

export const setRowId = (fileId: string, rowId: number) =>
  updateView(fileId, () => ({ rowId, searchTarget: null }));

export const setShowPinnedOnly = (fileId: string, showPinnedOnly: boolean) =>
  updateView(fileId, () => ({ showPinnedOnly }));

export const clearFilter = (fileId: string) =>
  updateView(fileId, () => ({ filterFields: { ...initialFilterFieldsState } }));

// the filter panel is one setting for all files, so hiding it clears every filter
export const clearAllFilters = () =>
  updateAllViews(() => ({ filterFields: { ...initialFilterFieldsState } }));

export const setFilterFields = (fileId: string, newFilterFields: FilterFields) =>
  updateView(fileId, (view) => ({
    filterFields: { ...view.filterFields, ...newFilterFields },
  }));

export const setSorting = (
  fileId: string,
  sortBy?: SortField,
  dir?: "asc" | "desc",
) =>
  updateView(fileId, ({ sorting: current }) => {
    if (!sortBy) {
      return { sorting: { ...current, sortBy: undefined, sortDir: "asc" } };
    }
    const newDir =
      dir ??
      (current.sortBy === sortBy
        ? current.sortDir === "asc"
          ? "desc"
          : "asc"
        : "asc");
    return { sorting: { ...current, sortBy, sortDir: newDir } };
  });

export const setSortInsidePages = (fileId: string, inside: boolean) =>
  updateView(fileId, ({ sorting }) => ({
    sorting: { ...sorting, sortInsidePages: inside },
  }));

export const toggleSortInsidePages = (fileId: string) =>
  updateView(fileId, ({ sorting }) => ({
    sorting: { ...sorting, sortInsidePages: !sorting.sortInsidePages },
  }));

const clearedSorting = (sorting: FileViewSorting): FileViewSorting => ({
  ...sorting,
  sortBy: undefined,
  sortDir: "asc",
  sortInsidePages: false,
});

export const clearSorting = (fileId: string) =>
  updateView(fileId, ({ sorting }) => ({ sorting: clearedSorting(sorting) }));

// the sorting panel is one setting for all files, so hiding it clears every sorting
export const clearAllSortings = () =>
  updateAllViews(({ sorting }) => ({ sorting: clearedSorting(sorting) }));

export const clearAllPinned = (fileId: string) =>
  updateView(fileId, () => ({ pinnedIds: new Set(), showPinnedOnly: false }));

export const togglePinnedRow = (fileId: string, rowId: number) =>
  updateView(fileId, (view) => {
    const pinnedIds = new Set(view.pinnedIds);
    if (pinnedIds.has(rowId)) {
      pinnedIds.delete(rowId);
    } else {
      pinnedIds.add(rowId);
    }
    return {
      pinnedIds,
      showPinnedOnly: pinnedIds.size > 0 ? view.showPinnedOnly : false,
    };
  });
