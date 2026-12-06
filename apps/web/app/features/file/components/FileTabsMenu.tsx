import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Tooltip } from "@repo/ui/tooltip";
import type { File } from "../../../store/store";
import { closeFile, switchFile } from "../session";

/** Menu with the files that do not fit into the tab bar. */
export function FileTabsMenu({ files }: { files: File[] }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // nothing left to show: the menu closes together with its last file
  const isOpen = open && files.length > 0;

  return (
    <div ref={ref} className="relative shrink-0">
      <Tooltip content={`${files.length} more files`}>
        <button
          type="button"
          aria-label={`${files.length} more files`}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
          className="flex h-8 w-14 items-center justify-center gap-0.5 rounded-md bg-slate-300 text-sm font-bold text-slate-800 transition-colors duration-200 hover:bg-slate-200 dark:bg-slate-600 dark:text-slate-100 dark:hover:bg-slate-500"
        >
          <span>{files.length}</span>
          <span className="iconify material-symbols--keyboard-arrow-down-rounded text-xl"></span>
        </button>
      </Tooltip>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1 flex max-h-80 w-72 flex-col gap-0.5 overflow-y-auto rounded-md bg-slate-200 p-1 text-sm font-bold text-slate-800 shadow-lg dark:bg-slate-700 dark:text-slate-100"
        >
          {files.map((file) => (
            <div
              key={file.fileId}
              role="menuitem"
              tabIndex={0}
              title={file.name}
              className="flex cursor-pointer items-center gap-1 rounded py-1 pl-2 pr-1 hover:bg-slate-300 dark:hover:bg-slate-600"
              onClick={() => {
                switchFile(file.fileId);
                setOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  switchFile(file.fileId);
                  setOpen(false);
                }
              }}
              onAuxClick={(e) => e.button === 1 && closeFile(file.fileId)}
            >
              <span className="min-w-0 flex-1 truncate">{file.label}</span>
              <button
                type="button"
                aria-label={`Close ${file.label}`}
                className="flex shrink-0 rounded p-1 hover:bg-black/15 dark:hover:bg-white/15"
                onClick={(e) => {
                  e.stopPropagation();
                  closeFile(file.fileId);
                }}
              >
                <span className="iconify material-symbols--close-rounded text-base"></span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
