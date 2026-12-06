import React, { useCallback } from "react";
import { useFileId } from "../../file/FileIdContext";
import { setRowId, togglePinnedRow } from "../actions";
import type { ListItem as ListItemType } from "../types";
import { Method } from "@repo/ui/method";
import { Url } from "@repo/ui/url";
import { Status } from "@repo/ui/status";
import { DateTime } from "@repo/ui/date-time";
import { formatDateTime } from "../../../core/helpers/formatDateTime";
import { getUrlParts } from "../../../core/helpers/getUrlParts";
import { Time } from "../../detail/components/Time";
import ListItemWrapper from "./ListItemWrapper";

const Separator = () => <div className="text-mirage-600">|</div>;

function ListItemComponent({
  item,
  isSelected,
  isPinned,
}: {
  item: ListItemType;
  isSelected: boolean;
  isPinned: boolean;
}): React.JSX.Element {
  const fileId = useFileId();
  const {
    pageref,
    status,
    statusText,
    method,
    url,
    startedDateTime,
    time,
    $$id,
    $$hidden,
  } = item;

  const isError = status <= 599 && status >= 400;

  const highlightNum = false;
  const numClasses = highlightNum
    ? "text-mirage-200 dark:bg-accent-600 rounded-sm px-1 dark:text-black"
    : "";

  const pinnedClasses = isPinned
    ? "iconify material-symbols--bookmark-check-rounded text-lg text-yellow-600"
    : "iconify material-symbols--bookmark-outline-rounded hover:text-accent-700 dark:text-mirage-200 dark:hover:text-accent-200 text-lg";

  const handleRowClick = useCallback(() => setRowId(fileId, $$id), [fileId, $$id]);
  const handlePinClick = useCallback(
    () => togglePinnedRow(fileId, $$id),
    [fileId, $$id],
  );

  return (
    <ListItemWrapper
      selected={isSelected}
      pinned={isPinned}
      error={isError}
      hidden={!!$$hidden}
      rowId={$$id}
      onClick={handleRowClick}
    >
      <div className="flex items-center justify-between gap-1">
        <Status status={status} text={statusText} colored={true} />

        <div className="flex items-center gap-1 text-sm">
          <div>{(pageref ?? "").toUpperCase()}</div>
          <Separator />
          <Time time={time} />
          <Separator />
          <DateTime value={formatDateTime(startedDateTime, true)} />
          <Separator />
          <div className={`${numClasses}`}>#{$$id + 1}</div>
          <Separator />
          <div
            className={`${pinnedClasses}`}
            onClick={handlePinClick}
          ></div>
        </div>
      </div>

      <div className="flex gap-2">
        <Method method={method} colored={true} />
        <Url {...getUrlParts(url)} />
      </div>
    </ListItemWrapper>
  );
}

export const ListItem = React.memo(ListItemComponent);
