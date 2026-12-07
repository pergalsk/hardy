"use client";
import React, { createContext, useContext } from "react";
import { useDragging } from "../../list/hooks/useDragging";
import { openHarFiles } from "../helpers/openHarFiles";

const DraggingContext = createContext(false);

/** True while files are dragged over the page (for highlighting drop areas). */
export const useIsDragging = () => useContext(DraggingContext);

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
      <DraggingContext.Provider value={isDragging}>
        {children}
      </DraggingContext.Provider>
      {isDragging && (
        <div className="ring-accent-600 bg-accent-600/10 pointer-events-none absolute inset-0 z-50 rounded-2xl ring-4 ring-inset" />
      )}
    </div>
  );
}
