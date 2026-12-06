"use client";

import React from "react";
import { useAppStore } from "../../../store/store";
import { useFileId } from "../../file/FileIdContext";
import { selectFilterFields } from "../selectors";
import { setFilterFields, clearFilter } from "../actions";
import { Tooltip } from "@repo/ui/tooltip";

export function ListFilter() {
  const fileId = useFileId();
  const fields = useAppStore((state) => selectFilterFields(state, fileId));

  const { url, status, method } = fields;

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFilterFields(fileId, { ...fields, url });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const status = e.target.value;
    setFilterFields(fileId, { ...fields, status });
  };

  const handleMethodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const method = e.target.value;
    setFilterFields(fileId, { ...fields, method });
  };

  const isFilled: boolean = !!(url.trim() || status.trim() || method.trim());

  const highlightPanelClasses = isFilled
    ? "bg-accent-700 text-white dark:bg-accent-800 dark:text-white"
    : "bg-mirage-50 text-black dark:bg-bunker-500 dark:text-mirage-200";

  const highlightInputClasses = isFilled
    ? "text-black dark:bg-bunker-600 dark:focus:ring-accent-600"
    : "text-black dark:bg-bunker-700 dark:focus:ring-mirage-700";

  const highlightButtonClasses = isFilled
    ? "dark:hover:bg-accent-700 hover:bg-accent-800 dark:hover:text-white"
    : "opacity-25";

  const highlightIconClasses = isFilled
    ? "dark:text-accent-100 text-accent-100"
    : "dark:text-accent-100 text-accent-800";

  return (
    <div
      className={`${highlightPanelClasses} flex gap-2 rounded-md px-2 py-2 transition-colors duration-200`}
    >
      <div
        className={`${highlightIconClasses} flex select-none rounded-md p-1 text-xl`}
      >
        <span className="iconify material-symbols--filter-alt-outline my-auto"></span>
      </div>

      <div className="flex flex-1 gap-4">
        <div className="flex basis-[66%] flex-row items-center gap-2 p-0">
          <span className="select-none font-bold uppercase">URL</span>
          <input
            type="text"
            className={`${highlightInputClasses} focus:border-accent-800 w-full rounded-md px-2 py-1 text-sm text-black transition-colors duration-200 focus:outline-hidden focus:ring-2 dark:text-white`}
            value={url}
            onChange={handleUrlChange}
          />
        </div>
        <div className="flex flex-row items-center gap-2 p-0">
          <span className="select-none font-bold uppercase">Status</span>
          <input
            type="text"
            className={`${highlightInputClasses} focus:border-accent-800 w-full rounded-md px-2 py-1 text-sm text-black transition-colors duration-200 focus:outline-hidden focus:ring-2 dark:text-white`}
            value={status}
            onChange={handleStatusChange}
          />
        </div>
        <div className="flex flex-row items-center gap-2 p-0">
          <span className="select-none font-bold uppercase">Method</span>
          <input
            type="text"
            className={`${highlightInputClasses} focus:border-accent-800 w-full rounded-md px-2 py-1 text-sm text-black transition-colors duration-200 focus:outline-hidden focus:ring-2 dark:text-white`}
            value={method}
            onChange={handleMethodChange}
          />
        </div>
      </div>

      <Tooltip content="Clear filter">
        <button
          type="button"
          aria-label="Clear filter"
          className={`${highlightButtonClasses} flex rounded-md p-1 text-xl`}
          onClick={() => isFilled && clearFilter(fileId)}
          aria-disabled={!isFilled || undefined}
        >
          <span className="iconify material-symbols--delete-outline-rounded my-auto"></span>
        </button>
      </Tooltip>
    </div>
  );
}
