import { Mode, FileStorageInterface } from "../FileStorageInterface";
import { FileRef } from "../types/ResponeUploadType";


export class MemoryAdapter implements FileStorageInterface {
  readonly mode: Mode = 'memory';

  async save(buffer: Buffer, fileName: string, mimeType: string): Promise<FileRef> {

    const base64 = buffer.toString('base64');

    return {
      location: base64,
      fileName,
      mimeType,
      fileSize: buffer.length,
    };
  }

  async load(fileRef: FileRef): Promise<Buffer> {
    return Buffer.from(fileRef.location, 'base64');
  }


  // ─── REMOVE : rien a faire ! ──────────────────────────────────────────────
  async remove(_fileRef: FileRef): Promise<void> {
    // En mode memory, les bytes vivent dans la FileRef.
    // Quand l'Item n'est plus reference, le garbage collector libere tout.
    // Donc on n'a strictement rien a faire ici.
  }
}
