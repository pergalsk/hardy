import type React from "react";
import { Navigation } from "./Navigation";
import { Logo } from "./Logo";
import { FileTabs } from "../../file/components/FileTabs";
import { AppHeaderActions } from "./AppHeaderActions";

export function Header(): React.JSX.Element {
  return (
    <Navigation>
      <Logo />
      <FileTabs />
      {/* the toolbar keeps its full width, tabs get the rest */}
      <div className="flex shrink-0">
        <AppHeaderActions />
      </div>
    </Navigation>
  );
}
