import type React from "react";
import { useRef, useState } from "react";
import { Tooltip } from "@repo/ui/tooltip";
import { useDismiss } from "../../../core/hooks/useDismiss";
import { SettingsButton } from "../../settings/components/Settings";
import { ToolbarActions } from "./ToolbarActions";
import { ToolbarMenuHeading } from "./ToolbarLabel";

/** Kebab (⋮) menu with the List, Detail and Options actions, for narrow windows. */
export function ToolbarMenu({
  fileId,
  onOpenSettings,
}: {
  fileId: string;
  onOpenSettings: () => void;
}): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useDismiss(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative flex">
      <Tooltip content="More actions">
        <button
          type="button"
          aria-label="More actions"
          aria-haspopup="true"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`${open ? "text-white" : "text-slate-300"} iconify material-symbols--more-vert my-auto text-xl hover:text-white`}
        />
      </Tooltip>
      {open && (
        <div
          role="group"
          aria-label="More actions"
          // same dark background as the header, so the icon colors fit
          className="dark:bg-bunker-500 bg-bunker-300 absolute right-0 top-full z-50 mt-3 flex w-60 max-w-[calc(100vw-1rem)] flex-col gap-0.5 rounded-md p-1 shadow-lg"
        >
          <ToolbarActions fileId={fileId} variant="menu" />
          <ToolbarMenuHeading>Options</ToolbarMenuHeading>
          <SettingsButton
            withLabel
            onClick={() => {
              setOpen(false);
              onOpenSettings();
            }}
          />
        </div>
      )}
    </div>
  );
}
