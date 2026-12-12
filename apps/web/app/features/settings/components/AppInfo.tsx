import type React from "react";
import Image from "next/image";
import logo from "../../../assets/logo.svg";
import { APP_VERSION } from "../../../core/appVersion";

export function AppInfo(): React.JSX.Element {
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-gray-200 pt-3 dark:border-slate-700">
      <Image src={logo} alt="HARDY logo" width={40} height={40} />
      <div className="min-w-0">
        <div className="font-black tracking-wide text-black dark:text-white">HARDY</div>
        <div className="text-sm text-black dark:text-white">App for viewing HAR files</div>
        <div
          className="dark:text-mirage-300 text-xs text-slate-500"
          data-testid="app-version"
        >
          Version {APP_VERSION}
        </div>
      </div>
    </div>
  );
}
