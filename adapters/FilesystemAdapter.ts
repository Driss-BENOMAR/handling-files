import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { Mode, FileStorageInterface } from "../FileStorageInterface";
import { FileRef } from "../types/ResponeUploadType";


export class FilesystemAdapter implements FileStorageInterface {
  readonly mode: Mode = 'filesystem';

  private readonly dir: string;


  constructor(dir: string) {
    this.dir = dir;
    if (!fs.existsSync(this.dir)) {
      fs.mkdirSync(this.dir, { recursive: true });
    }
  }


  async save(buffer: Buffer, fileName: string, mimeType: string): Promise<FileRef> {
    const id = randomUUID();

    //    Ex: "/tmp/my-storage/550e8400-..."
    const filePath = path.join(this.dir, id);

    // 3. On ecrit les bytes
    fs.writeFileSync(filePath, buffer);

    return {
      location: id,
      fileName,
      mimeType,
      fileSize: buffer.length,
    };
  }


  async load(fileRef: FileRef): Promise<Buffer> {
    const filePath = path.join(this.dir, fileRef.location);

    if (!fs.existsSync(filePath)) {
      throw new Error(`[FilesystemAdapter] Fichier introuvable: ${filePath}`);
    }

    return fs.readFileSync(filePath);
  }

  async remove(fileRef: FileRef): Promise<void> {
    const filePath = path.join(this.dir, fileRef.location);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}
