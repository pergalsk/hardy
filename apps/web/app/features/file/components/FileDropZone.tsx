"use client";
import React from "react";
import { useDragging } from "../../list/hooks/useDragging";
import { openHarFiles } from "../helpers/openHarFiles";

const processDroppedFiles = (e: DragEvent) =>
  openHarFiles(Array.from(e.dataTransfer?.files ?? []));

/** Opens HAR files dropped anywhere on the page. */
export function FileDropZone({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const [ref, isDragging] = useDragging<HTMLDivElement>(processDroppedFiles);

  return (
    <div ref={ref} className={`relative ${className ?? ""}`}>
      {children}
      {isDragging && (
        <div className="ring-accent-600 bg-accent-600/10 pointer-events-none absolute inset-0 z-50 rounded-2xl ring-4 ring-inset" />
      )}
    </div>
  );
}
