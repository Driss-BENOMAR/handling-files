import { FileRef } from "./ResponeUploadType";

export interface Item {
  data: Record<string, string | number | boolean>;
  files: Record<string, FileRef>;
}