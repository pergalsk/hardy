"use client";

// import Image from "next/image";
// import { Card } from "@repo/ui/card";
// import { Code } from "@repo/ui/code";
// import styles from "./page.module.css";
// import { Button } from "@repo/ui/button";

import React from "react";
import { Header } from "./features/header";
import { MainContent } from "./components/MainContent";
import { Footer } from "./features/footer";
import { ToastList } from "./features/notifications";
import { FileDropZone } from "./features/file/components/FileDropZone";

export default function Page(): React.JSX.Element {
  return (
    <FileDropZone className="dark:bg-bunker-900 selection:bg-accent-50 dark:selection:bg-mirage-800 flex h-screen w-screen flex-col bg-white font-mono text-base font-bold selection:text-black dark:selection:text-white">
      <Header />
      <MainContent />
      <ToastList />
      <Footer />
    </FileDropZone>
  );
}
