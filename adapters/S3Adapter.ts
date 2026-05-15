import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { Mode, FileStorageInterface } from "../FileStorageInterface";
import { FileRef } from "../types/ResponeUploadType";

// machi mohim hit fake kay3tini ghir les operation li n9dro ndiro f s3
class FakeS3Client {
  constructor(private readonly rootDir: string) {
    if (!fs.existsSync(rootDir)) fs.mkdirSync(rootDir, { recursive: true });
  }

  private pathOf(bucket: string, key: string): string {
    return path.join(this.rootDir, bucket, key);
  }

  putObject(bucket: string, key: string, body: Buffer): void {
    const p = this.pathOf(bucket, key);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, body);
  }

  getObject(bucket: string, key: string): Buffer {
    const p = this.pathOf(bucket, key);
    if (!fs.existsSync(p)) {
      throw new Error(`[S3] Objet introuvable: s3://${bucket}/${key}`);
    }
    return fs.readFileSync(p);
  }

  deleteObject(bucket: string, key: string): void {
    const p = this.pathOf(bucket, key);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
}


export class S3Adapter implements FileStorageInterface {
  readonly mode: Mode = 's3';

  private readonly bucket: string;
  private readonly client: FakeS3Client;


  constructor(rootDir: string, bucket: string) {
    this.bucket = bucket;
    this.client = new FakeS3Client(rootDir);
  }


  async save(buffer: Buffer, fileName: string, mimeType: string): Promise<FileRef> {

    const key = `uploads/${randomUUID()}`;
    this.client.putObject(this.bucket, key, buffer);

    return {
      location: `${this.bucket}/${key}`,
      fileName,
      mimeType,
      fileSize: buffer.length,
    };
  }


  async load(fileRef: FileRef): Promise<Buffer> {
    // On separe "bucket/uploads/abc" → bucket="bucket", key="uploads/abc"
    const slash = fileRef.location.indexOf('/');
    const bucket = fileRef.location.slice(0, slash);
    const key    = fileRef.location.slice(slash + 1);
    return this.client.getObject(bucket, key);
  }


  // ─── REMOVE : deleteObject ────────────────────────────────────────────────
  async remove(fileRef: FileRef): Promise<void> {
    const slash = fileRef.location.indexOf('/');
    const bucket = fileRef.location.slice(0, slash);
    const key    = fileRef.location.slice(slash + 1);
    this.client.deleteObject(bucket, key);
  }
}
