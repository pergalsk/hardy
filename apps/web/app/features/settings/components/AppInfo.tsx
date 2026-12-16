"use client";
import type React from "react";
import { useState } from "react";
import Image from "next/image";
import { Tooltip } from "@repo/ui/tooltip";
import logo from "../../../assets/logo.svg";
import { APP_VERSION } from "../../../core/appVersion";

// feedback stays on the button: a toast would sit under the modal's backdrop
function CopyVersionButton(): React.JSX.Element {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard
      .writeText(APP_VERSION)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch((err) => console.error("Failed to copy to clipboard:", err));
  };

  const label = copied ? "Copied" : "Copy version";
  const icon = copied
    ? "material-symbols--check-rounded text-accent-600 dark:text-accent-400"
    : "material-symbols--content-copy-outline-rounded hover:text-accent-600 dark:hover:text-white";

  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        className={`iconify ${icon} text-base`}
        onClick={copy}
      />
    </Tooltip>
  );
}

export function AppInfo(): React.JSX.Element {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-md bg-slate-100 p-3 pl-5 dark:bg-slate-900">
      <Image src={logo} alt="HARDY logo" width={40} height={40} />
      <div className="min-w-0">
        <div className="font-black tracking-wide text-black dark:text-white">
          HARDY
        </div>
        <div className="text-sm text-black dark:text-white">
          App for viewing HAR files
        </div>
        <div className="dark:text-mirage-300 flex items-center gap-1 text-sm text-slate-500">
          Version{" "}
          <span className="select-text" data-testid="app-version">
            {APP_VERSION}
          </span>
          <CopyVersionButton />
        </div>
      </div>
    </div>
  );
}
