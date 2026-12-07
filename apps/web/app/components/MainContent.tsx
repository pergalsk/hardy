"use client";
import React, { Activity } from "react";
import { useShallow } from "zustand/shallow";
import { useAppStore } from "../store/store";
import { selectEntriesNum } from "../core/selectors";
import { selectActiveFileId, selectFiles } from "../features/file/selectors";
import { FileIdProvider } from "../features/file/FileIdContext";
import { FileContent } from "../features/file/components/FileContent";
import { FileSelect } from "../features/file/components/FileSelect";

// Every open file keeps its own mounted view. Inactive ones are hidden with
// Activity (state and scroll are kept, effects paused). Only this top level
// decides which file is shown.
export function MainContent(): React.JSX.Element {
  const files = useAppStore(useShallow(selectFiles));
  const activeFileId = useAppStore(selectActiveFileId);
  const isData = useAppStore((state) => selectEntriesNum(state, state.activeFileId)) > 0;

  return (
    <>
      {!isData && <FileSelect />}
      {files.map((file) => (
        <Activity
          key={file.fileId}
          mode={isData && file.fileId === activeFileId ? "visible" : "hidden"}
        >
          <FileIdProvider value={file.fileId}>
            <FileContent />
          </FileIdProvider>
        </Activity>
      ))}
    </>
  );
}
