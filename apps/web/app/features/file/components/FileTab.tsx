import type React from "react";
import { Tooltip } from "@repo/ui/tooltip";
import { useAppStore, type File } from "../../../store/store";
import { formatFileSize } from "../../../core/helpers/formatFileSize";
import { formatThousands } from "../../../core/helpers/formatThousands";
import { closeFile, switchFile } from "../session";

interface FileTabProps {
  file: File;
}

// Browsers give only name, size and last modified (no full path).
function FileTabInfo({ file }: FileTabProps): React.JSX.Element {
  const entries = file.data?.log?.entries?.length ?? 0;
  return (
    <div className="flex flex-col gap-1 text-left leading-snug">
      <div>{file.name}</div>
      <div>Size: {formatFileSize(file.size)}</div>
      <div>Modified: {new Date(file.lastModified).toLocaleString()}</div>
      <div>Entries: {formatThousands(entries)}</div>
    </div>
  );
}

export function FileTab({ file }: FileTabProps): React.JSX.Element {
  const { label, fileId } = file;
  const isActive = useAppStore((state) => state.activeFileId === fileId);

  const handleFileClose = (e: React.MouseEvent) => {
    // do not also switch to the file being closed
    e.stopPropagation();
    closeFile(fileId);
  };

  return (
    <Tooltip content={<FileTabInfo file={file} />}>
      <div
        role="tab"
        aria-selected={isActive}
        className={`${isActive ? "" : "opacity-60 hover:opacity-100"} border-accent-100 bg-accent-700 flex cursor-pointer select-none items-center justify-center gap-1 rounded-md py-0 pl-2 pr-0.5 text-sm font-bold text-white transition-opacity`}
        onClick={() => switchFile(fileId)}
        // middle button closes the tab (like a browser)
        onMouseDown={(e) => e.button === 1 && e.preventDefault()}
        onAuxClick={(e) => {
          if (e.button === 1) {
            handleFileClose(e);
          }
        }}
      >
        <span className="iconify material-symbols--lab-profile-outline-rounded relative bottom-[0.02em] text-lg"></span>
        <span>{label}</span>
        <span
          className="hover:bg-accent-800 bg-accent-700 flex rounded-md p-1 align-middle text-white transition-colors duration-200 dark:hover:text-white"
          onClick={handleFileClose}
        >
          <span className="iconify material-symbols--close-rounded my-auto text-[1rem]"></span>
        </span>
      </div>
    </Tooltip>
  );
}
