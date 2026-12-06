import type React from "react";
import { Tooltip } from "@repo/ui/tooltip";
import type { File } from "../../../store/store";
import { formatFileSize } from "../../../core/helpers/formatFileSize";
import { formatThousands } from "../../../core/helpers/formatThousands";
import { closeFile, switchFile } from "../session";
import { TAB_MIN_WIDTH } from "../helpers/tabLayout";

interface FileTabProps {
  file: File;
  isActive: boolean;
}

// Browsers give only name, size and last modified (no full path).
function FileTabInfo({ file }: { file: File }): React.JSX.Element {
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

// the active tab has the accent color, all others are neutral
// the header is dark in light and dark mode, so one subtle style fits both:
// near-transparent, muted text, no border, a bit stronger on hover
const ACTIVE = "bg-accent-700 text-white";
const INACTIVE =
  "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200";

export function FileTab({ file, isActive }: FileTabProps): React.JSX.Element {
  const { label, fileId } = file;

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
        style={{ minWidth: TAB_MIN_WIDTH }}
        className={`${isActive ? ACTIVE : INACTIVE} flex h-8 max-w-64 shrink cursor-pointer select-none items-center gap-1 rounded-md pl-2 pr-0.5 text-sm font-bold transition-colors duration-200`}
        onClick={() => switchFile(fileId)}
        // middle button closes the tab (like a browser)
        onMouseDown={(e) => e.button === 1 && e.preventDefault()}
        onAuxClick={(e) => {
          if (e.button === 1) {
            handleFileClose(e);
          }
        }}
      >
        <span className="iconify material-symbols--lab-profile-outline-rounded shrink-0 text-lg"></span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span
          className="flex shrink-0 rounded-md p-1 align-middle transition-colors duration-200 hover:bg-black/15 dark:hover:bg-white/15"
          onClick={handleFileClose}
        >
          <span className="iconify material-symbols--close-rounded my-auto text-[1rem]"></span>
        </span>
      </div>
    </Tooltip>
  );
}
