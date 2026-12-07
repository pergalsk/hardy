/**
 * Tab label of a file, unique among the open files:
 * "file.har", "file (1).har", "file (2).har" (like Windows downloads).
 */
export function uniqueFileLabel(name: string, usedLabels: string[]): string {
  if (!usedLabels.includes(name)) {
    return name;
  }
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : "";
  for (let n = 1; ; n++) {
    const label = `${base} (${n})${extension}`;
    if (!usedLabels.includes(label)) {
      return label;
    }
  }
}
