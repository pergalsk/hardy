import type React from "react";
import { useShallow } from "zustand/shallow";
import { Tooltip } from "@repo/ui/tooltip";
import { useAppStore } from "../../../store/store";
import { selectFiles } from "../selectors";
import { FileTab } from "./FileTab";
import { FileOpener } from "./FileOpener";

// the "+" tab; FileOpener gives it the click handler
function AddTab({ onClick }: { onClick?: () => void }): React.JSX.Element {
  return (
    <Tooltip content="Open another file">
      <button
        type="button"
        aria-label="Open another file"
        onClick={onClick}
        className="border-accent-100 bg-accent-700 hover:bg-accent-600 flex cursor-pointer items-center justify-center rounded-md px-1 text-white transition-colors duration-200"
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

  return (
    <div className="ml-8 flex h-full flex-row gap-2">
      {files.map((file) => {
        return <FileTab key={file.fileId} file={file} />;
      })}
      {files.length > 0 && (
        <FileOpener>
          <AddTab />
        </FileOpener>
      )}
    </div>
  );
}
