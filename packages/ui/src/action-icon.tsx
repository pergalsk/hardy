// typescript-eslint v8.74: unused React import removed (automatic JSX runtime)
import { Tooltip } from "./tooltip";

export function ActionIcon({
  onClick,
  active,
  disabled,
  icon,
  label,
  shortcut,
  withLabel = false,
}: {
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  icon?: string;
  label: string;
  shortcut?: string;
  // menu row: icon and visible label, no tooltip
  withLabel?: boolean;
}) {
  const base = "my-auto text-xl";

  const colorClasses = active
    ? "text-accent-300 dark:text-accent-500"
    : "text-slate-300 dark:bg-slate-400";

  const hoverClasses = active
    ? "hover:text-accent-100 dark:hover:text-accent-300"
    : "hover:text-white dark:hover:bg-slate-300";

  // aria-disabled (not `disabled` / pointer-events-none) keeps hover and focus, so the tooltip still shows
  const stateClasses = disabled
    ? `${colorClasses} opacity-50 cursor-default`
    : `${colorClasses} ${hoverClasses}`;

  const handleClick = () => {
    if (!disabled) onClick?.();
  };

  if (withLabel) {
    // the icon takes the state colors; the row gets its own text color and hover
    const textClasses = active
      ? "text-accent-300 dark:text-accent-500"
      : "text-slate-300";
    const rowClasses = disabled
      ? "opacity-50 cursor-default"
      : "hover:bg-white/10";
    return (
      <button
        type="button"
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-pressed={active}
        onClick={handleClick}
        className={`${rowClasses} ${textClasses} flex w-full items-center gap-3 rounded px-2 py-1.5 text-left text-sm`}
      >
        <span className={`${colorClasses} shrink-0 text-xl ${icon ?? ""}`} />
        <span className="truncate">{label}</span>
      </button>
    );
  }

  return (
    <Tooltip content={label} shortcut={shortcut}>
      <button
        type="button"
        aria-label={label}
        aria-disabled={disabled || undefined}
        onClick={handleClick}
        className={`${stateClasses} ${base} ${icon ?? ""}`}
      />
    </Tooltip>
  );
}
