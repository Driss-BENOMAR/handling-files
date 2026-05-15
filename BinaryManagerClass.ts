
import { DatabaseAdapter } from "./adapters/DatabaseAdapter";
import { FilesystemAdapter } from "./adapters/FilesystemAdapter";
import { MemoryAdapter } from "./adapters/MemoryAdapter";
import { S3Adapter } from "./adapters/S3Adapter";
import { Mode, FileStorageInterface } from "./FileStorageInterface";
import { FileRef } from "./types/ResponeUploadType";




export class BinaryDataManager {
  private readonly storage: FileStorageInterface;

  public modeNow: Mode = "memory";

  constructor() {
    switch (this.modeNow as Mode) {
      case 'memory':
        this.storage = new MemoryAdapter();
        break;

      case 'filesystem':
        this.storage = new FilesystemAdapter(
          process.env.filesystemDir ?? '/tmp/fusion-files',
        );
        break;

      case 'database':
        this.storage = new DatabaseAdapter(
          process.env.databasePath ?? '/tmp/fusion-files.db',
        );
        break;

      case 's3':
        this.storage = new S3Adapter(
          process.env.s3RootDir ?? '/tmp/fusion-s3',
          process.env.s3Bucket  ?? 'fusion-default',
        );
        break;

      default:
        throw new Error(`Mode inconnu: ${process.env.mode}`);
    }

    console.log(`[Manager] Mode actif : ${this.storage.mode}`);
  }

  save(buffer: Buffer, fileName: string, mimeType: string): Promise<FileRef> {
    return this.storage.save(buffer, fileName, mimeType);
  }

  load(fileRef: FileRef): Promise<Buffer> {
    return this.storage.load(fileRef);
  }

  remove(fileRef: FileRef): Promise<void> {
    return this.storage.remove(fileRef);
  }

  get mode(): Mode {
    return this.storage.mode;
  }
}
