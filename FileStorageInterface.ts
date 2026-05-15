import { FileRef } from "./types/ResponeUploadType";

export type Mode = 'memory' | 'filesystem' | 'database' | 's3';
export interface FileStorageInterface {
  readonly mode: Mode;

  save(buffer: Buffer, fileName: string, mimeType: string): Promise<FileRef>;
  load(fileRef: FileRef): Promise<Buffer>;
  remove(fileRef: FileRef): Promise<void>;
}