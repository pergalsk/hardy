"use client";
import React, { useRef } from "react";
import { openHarFiles } from "../helpers/openHarFiles";

const processInputFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
  // copy the files, clearing the input empties its live list
  const files = Array.from(e.target.files ?? []);
  e.target.value = "";
  openHarFiles(files);
};

export const FileOpener = ({ children }: { children?: React.ReactNode }) => {
  const ref = useRef<HTMLInputElement>(null);

  const openFileSelector = () => {
    ref.current?.click();
  };

  let trigger: React.ReactNode = null;

  if (React.isValidElement(children)) {
    const childProps = (children.props as Record<string, unknown>);
    const existingOnClick = childProps.onClick as ((e?: unknown) => void) | undefined;
    const mergedOnClick = (e?: unknown) => {
      try {
        existingOnClick && existingOnClick(e);
      } finally {
        openFileSelector();
      }
    };

    trigger = React.cloneElement(
      children as React.ReactElement<{ onClick?: (e?: unknown) => void }>,
      { onClick: mergedOnClick },
    );
  } else if (children != null) {
    trigger = <div onClick={openFileSelector}>{children}</div>;
  }

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept=".har"
        multiple
        onChange={processInputFiles}
        className="hidden"
      />
      {trigger}
    </>
  );
};
