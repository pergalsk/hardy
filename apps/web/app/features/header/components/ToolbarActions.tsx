import type React from "react";
import { useAppStore } from "../../../store/store";
import {
  selectDetailFormatterId,
  selectFilterActive,
  selectShowPages,
  selectSortingActive,
} from "../../settings/selectors";
import { selectPinnedIds, selectShowPinnedOnly } from "../../list/selectors";
import {
  clearAllFilters,
  clearAllSortings,
  setShowPinnedOnly,
  clearAllPinned,
} from "../../list/actions";
import {
  setFilterActive,
  setShowPages,
  setSortingActive,
} from "../../settings/actions";
import { setDetailFormatter } from "../../detail/actions";
import { ActionIcon } from "@repo/ui/action-icon";
import { ActionSeparator } from "@repo/ui/action-separator";
import { ExportHarBtn } from "../../list/components/ExportHarBtn";
import { detailFormatters } from "@repo/formatter-core/registry";
import { ToolbarLabel, ToolbarMenuHeading } from "./ToolbarLabel";

type Variant = "bar" | "menu";

// group name: a hideable label in the bar, a heading in the menu
function GroupTitle({ variant, children }: { variant: Variant; children: string }) {
  if (variant === "bar") {
    return <ToolbarLabel>{children}</ToolbarLabel>;
  }
  return <ToolbarMenuHeading>{children}</ToolbarMenuHeading>;
}

/** List and Detail actions of the toolbar, as icons (bar) or rows (menu). */
export function ToolbarActions({
  fileId,
  variant,
}: {
  fileId: string;
  variant: Variant;
}): React.JSX.Element {
  const formatters = detailFormatters.getFormatters("detail") || {};
  const filterActive = useAppStore(selectFilterActive);
  const sortingActive = useAppStore(selectSortingActive);
  const showPages = useAppStore(selectShowPages);
  const showPinnedOnly = useAppStore((state) =>
    selectShowPinnedOnly(state, fileId),
  );
  const pinnedIds = useAppStore((state) => selectPinnedIds(state, fileId));
  const detailFormatterId = useAppStore(selectDetailFormatterId);

  const isPinnedEmpty = pinnedIds.size === 0;
  const withLabel = variant === "menu";
  const separator = variant === "bar" && <ActionSeparator type="line" />;

  const handleFilterActive = () => {
    setFilterActive(!filterActive);
    clearAllFilters();
  };

  const handleSortingActive = () => {
    setSortingActive(!sortingActive);
    clearAllSortings();
  };

  return (
    <>
      <GroupTitle variant={variant}>List</GroupTitle>

      <ActionIcon
        onClick={handleFilterActive}
        active={filterActive}
        label="Filter list"
        icon="iconify material-symbols--filter-alt-outline"
        withLabel={withLabel}
      />

      <ActionIcon
        onClick={handleSortingActive}
        active={sortingActive}
        label="Sort list"
        icon="iconify material-symbols--sort-rounded"
        withLabel={withLabel}
      />

      <ActionIcon
        onClick={() => setShowPages(!showPages)}
        active={showPages}
        label="Group by pages"
        icon="iconify material-symbols--note-stack-outline"
        withLabel={withLabel}
      />

      <ActionIcon
        onClick={() => setShowPinnedOnly(fileId, !showPinnedOnly)}
        active={showPinnedOnly}
        disabled={isPinnedEmpty}
        label="Show pinned only"
        icon={
          isPinnedEmpty
            ? `iconify material-symbols--bookmarks-outline`
            : `iconify material-symbols--bookmarks-rounded`
        }
        withLabel={withLabel}
      />

      <ActionIcon
        onClick={() => clearAllPinned(fileId)}
        disabled={isPinnedEmpty}
        label="Unpin all"
        icon="iconify material-symbols--bookmark-remove-outline-rounded"
        withLabel={withLabel}
      />

      <ExportHarBtn fileId={fileId} withLabel={withLabel} />

      {separator}

      <GroupTitle variant={variant}>Detail</GroupTitle>

      {Object.entries(formatters).map(([key, formatter]) => (
        <ActionIcon
          key={key}
          active={key === detailFormatterId}
          label={formatter.tooltip}
          icon={`iconify ${formatter.icon}`}
          onClick={() => setDetailFormatter(key)}
          withLabel={withLabel}
        />
      ))}

      {separator}
    </>
  );
}
