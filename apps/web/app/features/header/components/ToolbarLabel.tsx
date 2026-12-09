import type React from "react";
import { ActionText } from "@repo/ui/action-text";

// Toolbar group label; hidden on narrow windows (the icons keep their tooltips).
// Step 1 of collapsing the toolbar, step 2 is ToolbarMenu (breakpoints are measured
// for the header: logo + tab bar min width + toolbar).
export function ToolbarLabel({
  children,
}: {
  children: string;
}): React.JSX.Element {
  return (
    <span className="hidden min-[1040px]:contents">
      <ActionText>{children}</ActionText>
    </span>
  );
}

// group heading inside the kebab menu
export function ToolbarMenuHeading({
  children,
}: {
  children: string;
}): React.JSX.Element {
  return (
    <div className="px-2 pb-1 pt-2 text-xs uppercase text-slate-500">
      {children}
    </div>
  );
}
