import type { File } from "../../../store/store";

// Tab sizes in px (tab height is h-8, gap is gap-2).
export const TAB_MIN_WIDTH = 96;
export const TAB_GAP = 8;
const SQUARE = 32; // "+" button, same as the tab height
const MORE_WIDTH = 56; // overflow menu button

/** How many tabs fit into `width`; the rest goes to the overflow menu. */
export function tabCapacity(width: number, count: number): number {
  // n tabs (at minimum width) with gaps between them and before the other buttons
  const tabsWidth = (n: number) => n * TAB_MIN_WIDTH + (n - 1) * TAB_GAP;
  if (tabsWidth(count) + TAB_GAP + SQUARE <= width) {
    return count;
  }
  const room = width - SQUARE - MORE_WIDTH - 2 * TAB_GAP;
  // 0 when there is no room for a tab at all: every file is in the menu
  return Math.max(0, Math.min(count, Math.floor((room + TAB_GAP) / (TAB_MIN_WIDTH + TAB_GAP))));
}

/**
 * Splits files into tabs and overflow menu. The active file is always a tab
 * (it takes the place of the last tab when it would be in the menu).
 */
export function splitTabs(
  files: File[],
  activeFileId: string,
  capacity: number,
): { tabs: File[]; hidden: File[] } {
  if (capacity >= files.length) {
    return { tabs: files, hidden: [] };
  }
  if (capacity <= 0) {
    return { tabs: [], hidden: files };
  }
  const shownIds = new Set(files.slice(0, capacity).map((f) => f.fileId));
  const active = files.find((f) => f.fileId === activeFileId);
  if (active && !shownIds.has(active.fileId)) {
    const last = files[Math.max(0, capacity - 1)];
    if (last) {
      shownIds.delete(last.fileId);
    }
    shownIds.add(active.fileId);
  }
  return {
    tabs: files.filter((f) => shownIds.has(f.fileId)),
    hidden: files.filter((f) => !shownIds.has(f.fileId)),
  };
}
