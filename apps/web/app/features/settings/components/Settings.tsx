"use client";
import { ActionIcon } from "@repo/ui/action-icon";

// opens the settings modal; the toolbar owns the modal, so the button
// can sit in the bar or in the kebab menu
export function SettingsButton({
  onClick,
  withLabel,
}: {
  onClick: () => void;
  withLabel?: boolean;
}) {
  return (
    <ActionIcon
      onClick={onClick}
      label="Settings"
      icon="iconify material-symbols--settings-outline-rounded"
      withLabel={withLabel}
    />
  );
}
