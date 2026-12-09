import type React from "react";
import { useShallow } from "zustand/shallow";
import { Tooltip } from "@repo/ui/tooltip";
import { useAppStore } from "../../../store/store";
import { selectActiveFileId, selectFiles } from "../selectors";
import { useElementWidth } from "../hooks/useElementWidth";
import {
  splitTabs,
  tabCapacity,
  TAB_BAR_MIN_WIDTH,
} from "../helpers/tabLayout";
import { FileTab } from "./FileTab";
import { FileTabsMenu } from "./FileTabsMenu";
import { FileOpener } from "./FileOpener";

// the "+" tab; FileOpener gives it the click handler
function AddTab({ onClick }: { onClick?: () => void }): React.JSX.Element {
  return (
    <Tooltip content="Open another file">
      <button
        type="button"
        aria-label="Open another file"
        onClick={onClick}
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-white/5 text-slate-400 transition-colors duration-200 hover:bg-white/10 hover:text-slate-200"
      >
        <span className="iconify material-symbols--add-rounded text-xl"></span>
      </button>
    </Tooltip>
  );
}

export function FileTabs(): React.JSX.Element {
  // useShallow prevents re-renders when selectFiles
  // returns a new array with the same file references.
  const files = useAppStore(useShallow(selectFiles));
  const activeFileId = useAppStore(selectActiveFileId);
  const [ref, width] = useElementWidth<HTMLDivElement>();

  // tabs that do not fit go to the menu; the active file is always a tab
  // (before the first measure all tabs are shown)
  const capacity =
    width === null ? files.length : tabCapacity(width, files.length);
  const { tabs, hidden } = splitTabs(files, activeFileId, capacity);

  return (
    <div
      ref={ref}
      // mx-8: same gap after the logo and before the toolbar
      // min width: the active tab, the menu button and "+" always fit
      style={{ minWidth: TAB_BAR_MIN_WIDTH }}
      className="mx-8 flex h-full flex-1 items-center gap-2"
    >
      {tabs.map((file) => (
        <FileTab
          key={file.fileId}
          file={file}
          isActive={file.fileId === activeFileId}
        />
      ))}
      {hidden.length > 0 && (
        <FileTabsMenu
          files={files}
          activeFileId={activeFileId}
          hiddenCount={hidden.length}
        />
      )}
      {files.length > 0 && (
        <FileOpener>
          <AddTab />
        </FileOpener>
      )}
    </div>
  );
}
