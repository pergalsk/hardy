import type React from "react";
import type { Har } from "@repo/har-types";
import type { SortField } from "../features/list/types";
import type { SearchSection } from "../features/search/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { PersistStorage } from "zustand/middleware";
import type { JsonViewerSettings } from "@repo/formatter-core";

export type { JsonViewerSettings };

// Read-only file data. All view state of a file lives in `views`.
export type File = {
  fileId: string;
  name: string;
  // unique tab label: "file.har", "file (1).har", ...
  label: string;
  size: number;
  lastModified: number;
  data: Har | null;
};

export type FilterFields = {
  url: string;
  method: string;
  status: string;
};

export type { SortField };

export type Sorting = {
  sortBy?: SortField;
  sortDir: "asc" | "desc";
  sortInsidePages: boolean;
};

export type Toast = {
  id?: string;
  message: string | React.JSX.Element;
  type?: "info" | "alert";
  icon?: string;
};

export type TabCode = "REQ" | "RES" | "COO" | "TIM";

export type SearchTarget = {
  section: SearchSection;
  label: string;
  query: string;
  // changes on every jump so the same result can be highlighted again
  key: number;
};

// Everything the user changes while working with one file.
export type FileView = {
  rowId: number;
  pinnedIds: Set<number>;
  showPinnedOnly: boolean;
  tab: TabCode;
  searchTarget: SearchTarget | null;
  filterFields: FilterFields;
  sorting: Sorting;
};

export type UiPersistent = {
  filterActive: boolean;
  sortingActive: boolean;
  showPages: boolean;
  detailFormatterId: string | null;
};

export type Settings = {
  groupHidden: boolean;
  excludeHidden: boolean;
  hideEmptyPages: boolean;
};

export type AppState = {
  files: File[];
  // only the top level decides which file is shown
  activeFileId: string;
  views: Record<string, FileView>;
  toasts: Toast[];
  uiPersistent: UiPersistent;
  settings: Settings;
  jsonViewer: JsonViewerSettings;
};

export const initialSortingState: Sorting = {
  sortBy: undefined,
  sortDir: "asc",
  sortInsidePages: false,
};

export const initialFilterFieldsState: FilterFields = {
  url: "",
  method: "",
  status: "",
};

// A new file starts with default values (not copied from another file).
export const createFileView = (): FileView => ({
  rowId: 0,
  pinnedIds: new Set<number>(),
  showPinnedOnly: false,
  tab: "REQ",
  searchTarget: null,
  filterFields: { ...initialFilterFieldsState },
  sorting: { ...initialSortingState },
});

export const initialFileView: FileView = createFileView();

// default settings exported so other modules can reset to them
export const initialSettings: Settings = {
  groupHidden: true,
  excludeHidden: false,
  hideEmptyPages: true,
};

export const initialUiPersistentState: UiPersistent = {
  filterActive: true,
  sortingActive: false,
  showPages: false,
  // null = use the default (first registered) detail formatter
  detailFormatterId: null,
};

export const initialJsonViewerSettings: JsonViewerSettings = {
  collapsed: 2,
  indentWidth: 24,
  enableClipboard: false,
  displayDataTypes: true,
  displayObjectSize: false,
  highlightUpdates: false,
  shortenTextAfterLength: 0,
};

type PersistedState = Pick<AppState, "uiPersistent" | "settings">;

const settingsStorage: PersistStorage<PersistedState> | undefined =
  typeof window !== "undefined"
    ? (createJSONStorage(() => localStorage) as PersistStorage<PersistedState>)
    : undefined;

const initialState: AppState = {
  files: [],
  activeFileId: "",
  views: {},
  toasts: [],
  uiPersistent: { ...initialUiPersistentState },
  settings: { ...initialSettings },
  jsonViewer: { ...initialJsonViewerSettings },
};

export const useAppStore = create<AppState>()(
  persist<AppState, [], [], PersistedState>(() => initialState, {
    name: "har-viewer-settings",
    storage: settingsStorage,
    partialize: (state: AppState): PersistedState => ({
      uiPersistent: state.uiPersistent,
      settings: state.settings,
    }),
    merge: (persistedState: unknown, currentState: AppState): AppState => {
      const persisted = persistedState as Partial<PersistedState>;
      return {
        ...currentState,
        uiPersistent: {
          ...currentState.uiPersistent,
          ...persisted.uiPersistent,
        },
        settings: {
          ...currentState.settings,
          ...persisted.settings,
        },
      };
    },
  }),
);
