import {
  useAppStore,
  initialFileView,
  type AppState,
  type FileView,
} from "./store";

// Per-file view state is always addressed by `fileId`,
// so the same selectors and actions work for any file (e.g. a future compare).

/** View state of a file; defaults for an unknown (e.g. just closed) file. */
export const selectView = (state: AppState, fileId: string): FileView =>
  state.views[fileId] ?? initialFileView;

/** Updates the view of one file. Does nothing for an unknown file. */
export const updateView = (
  fileId: string,
  update: (view: FileView) => Partial<FileView>,
) =>
  useAppStore.setState((state) => {
    const view = state.views[fileId];
    if (!view) {
      return {};
    }
    return { views: { ...state.views, [fileId]: { ...view, ...update(view) } } };
  });

/** Updates the view of every open file. */
export const updateAllViews = (
  update: (view: FileView) => Partial<FileView>,
) =>
  useAppStore.setState((state) => ({
    views: Object.fromEntries(
      Object.entries(state.views).map(([fileId, view]) => [
        fileId,
        { ...view, ...update(view) },
      ]),
    ),
  }));
