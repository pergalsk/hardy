import React from "react";
import { useAppStore } from "../../../store/store";
import {
  selectDetailFormatterId,
  selectFilterActive,
  selectShowPages,
  selectSortingActive,
} from "../../settings/selectors";
import { selectActiveFileId, selectFiles } from "../../file/selectors";
import { selectPinnedIds, selectShowPinnedOnly } from "../../list/selectors";
import {
  clearAllSortings,
  setShowPinnedOnly,
  clearAllPinned,
} from "../../list/actions";
import { clearAllFilters } from "../../list/actions";
import {
  setFilterActive,
  setShowPages,
  setSortingActive,
} from "../../settings/actions";
import { setDetailFormatter } from "../../detail/actions";
import { ActionBar } from "@repo/ui/action-bar";
import { ActionText } from "@repo/ui/action-text";
import { ActionSeparator } from "@repo/ui/action-separator";
import { ActionIcon } from "@repo/ui/action-icon";
import { FileOpener } from "../../file/components/FileOpener";
import { ExportHarBtn } from "../../list/components/ExportHarBtn";
import { Settings } from "../../settings/components/Settings";
import { Search } from "../../search/components/Search";
import { detailFormatters } from "@repo/formatter-core/registry";

export function AppHeaderActions(): React.JSX.Element {
  const formatters = detailFormatters.getFormatters("detail") || {};
  const files = useAppStore(selectFiles);
  const fileId = useAppStore(selectActiveFileId);
  const filterActive = useAppStore(selectFilterActive);
  const sortingActive = useAppStore(selectSortingActive);
  const showPages = useAppStore(selectShowPages);
  const showPinnedOnly = useAppStore((state) =>
    selectShowPinnedOnly(state, fileId),
  );
  const pinnedIds = useAppStore((state) => selectPinnedIds(state, fileId));
  const detailFormatterId = useAppStore(selectDetailFormatterId);

  const isPinnedEmpty = pinnedIds.size === 0;

  const handleFilterActive = () => {
    setFilterActive(!filterActive);
    clearAllFilters();
  };

  const handleSortingActive = () => {
    setSortingActive(!sortingActive);
    clearAllSortings();
  };

  const handleShowPages = () => {
    setShowPages(!showPages);
  };

  const handleShowPinnedOnly = () => {
    setShowPinnedOnly(fileId, !showPinnedOnly);
  };

  const handleClearPinned = () => {
    clearAllPinned(fileId);
  };

  return (
    <ActionBar>
      <ActionText>Open</ActionText>
      <FileOpener>
        <ActionIcon
          label="Open file"
          icon="iconify material-symbols--folder-open-outline-rounded"
        />
      </FileOpener>

      <ActionSeparator type="space" />

      {files.length > 0 && (
        <>
          <ActionText>Search</ActionText>

          <Search fileId={fileId} />

          <ActionSeparator type="line" />

          <ActionText>List</ActionText>

          <ActionIcon
            onClick={handleFilterActive}
            active={filterActive}
            label="Filter list"
            icon="iconify material-symbols--filter-alt-outline"
          />

          <ActionIcon
            onClick={handleSortingActive}
            active={sortingActive}
            label="Sort list"
            icon="iconify material-symbols--sort-rounded"
          />

          <ActionIcon
            onClick={handleShowPages}
            active={showPages}
            label="Group by pages"
            icon="iconify material-symbols--note-stack-outline"
          />

          <ActionIcon
            onClick={handleShowPinnedOnly}
            active={showPinnedOnly}
            disabled={isPinnedEmpty}
            label="Show pinned only"
            icon={
              isPinnedEmpty
                ? `iconify material-symbols--bookmarks-outline`
                : `iconify material-symbols--bookmarks-rounded`
            }
          />

          <ActionIcon
            onClick={handleClearPinned}
            disabled={isPinnedEmpty}
            label="Unpin all"
            icon="iconify material-symbols--bookmark-remove-outline-rounded"
          />

          <ExportHarBtn fileId={fileId} />

          <ActionSeparator type="line" />

          <ActionText>Detail</ActionText>

          {Object.entries(formatters).map(([key, formatter]) => (
            <ActionIcon
              key={key}
              active={key === detailFormatterId}
              label={formatter.tooltip}
              icon={`iconify ${formatter.icon}`}
              onClick={() => setDetailFormatter(key)}
            />
          ))}

          <ActionSeparator type="line" />
        </>
      )}

      <ActionText>Options</ActionText>

      <Settings />
    </ActionBar>
  );
}
