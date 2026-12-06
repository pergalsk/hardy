import type React from "react";
import { useShallow } from "zustand/shallow";
import { Tooltip } from "@repo/ui/tooltip";
import { useAppStore } from "../../../store/store";
import { selectActiveFileId, selectFiles } from "../selectors";
import { useElementWidth } from "../hooks/useElementWidth";
import { splitTabs, tabCapacity } from "../helpers/tabLayout";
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
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-slate-300 text-slate-800 transition-colors duration-200 hover:bg-slate-200 dark:bg-slate-600 dark:text-slate-100 dark:hover:bg-slate-500"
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
    <div ref={ref} className="ml-8 flex h-full min-w-[6.5rem] flex-1 items-center gap-2">
      {tabs.map((file) => (
        <FileTab
          key={file.fileId}
          file={file}
          isActive={file.fileId === activeFileId}
        />
      ))}
      {hidden.length > 0 && <FileTabsMenu files={hidden} />}
      {files.length > 0 && (
        <FileOpener>
          <AddTab />
        </FileOpener>
      )}
    </div>
  );
}
