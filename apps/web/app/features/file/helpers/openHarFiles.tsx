import { openFiles } from "./openFile";
import { WrongFile } from "../components/WrongFile";

/** Opens picked or dropped files; a non-HAR file shows a "wrong file" toast. */
export const openHarFiles = (files: Iterable<File> | null | undefined) =>
  files ? openFiles(files, (file) => <WrongFile name={file.name} />) : undefined;
