import React, { useState } from "react";
import { useAppStore } from "../../../store/store";
import { selectActiveFileId, selectFiles } from "../../file/selectors";
import { ActionBar } from "@repo/ui/action-bar";
import { ActionSeparator } from "@repo/ui/action-separator";
import { SettingsButton } from "../../settings/components/Settings";
import SettingsModal from "../../settings/components/SettingsModal";
import { Search } from "../../search/components/Search";
import { ToolbarActions } from "./ToolbarActions";
import { ToolbarLabel } from "./ToolbarLabel";
import { ToolbarMenu } from "./ToolbarMenu";

// Narrow windows collapse the toolbar in 2 steps:
// 1. group labels are hidden (ToolbarLabel)
// 2. all actions except Search move into the kebab menu (⋮)
// Without a file there is no menu: Settings stays in the bar.
export function AppHeaderActions(): React.JSX.Element {
  const files = useAppStore(selectFiles);
  const fileId = useAppStore(selectActiveFileId);
  // the modal lives here, so it stays open when the kebab menu closes
  const [settingsOpen, setSettingsOpen] = useState(false);
  const hasFiles = files.length > 0;
  const openSettings = () => setSettingsOpen(true);

  return (
    <ActionBar>
      {hasFiles && (
        <>
          <ToolbarLabel>Search</ToolbarLabel>

          <Search fileId={fileId} />

          <ActionSeparator type="line" />

          <div className="hidden min-[820px]:contents">
            <ToolbarActions fileId={fileId} variant="bar" />
          </div>

          <div className="contents min-[820px]:hidden">
            <ToolbarMenu fileId={fileId} onOpenSettings={openSettings} />
          </div>
        </>
      )}

      <div className={hasFiles ? "hidden min-[820px]:contents" : "contents"}>
        <ToolbarLabel>Options</ToolbarLabel>

        <SettingsButton onClick={openSettings} />
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </ActionBar>
  );
}
