
import initSqlJs from "sql.js";
import * as fs from 'fs';
import { randomUUID } from 'crypto';
import { Mode, FileStorageInterface } from "../FileStorageInterface";
import { FileRef } from "../types/ResponeUploadType";

type Db = import('sql.js').Database;


export class DatabaseAdapter implements FileStorageInterface {
  readonly mode: Mode = 'database';

  private readonly dbPath: string;

  private dbPromise: Promise<Db> | null = null;


  constructor(dbPath: string) {
    this.dbPath = dbPath;
  }
  // kanprepariw data li ghansaviw fiha o njibo mnha 
  //getDb() et persist() machi mohimin bzf f had mvp 
  private getDb(): Promise<Db> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = (async () => {
      const SQL = await initSqlJs();

      let db: Db;
      if (fs.existsSync(this.dbPath)) {
        db = new SQL.Database(fs.readFileSync(this.dbPath));
      } else {
        db = new SQL.Database();
      }
      db.run(`
        CREATE TABLE IF NOT EXISTS files (
          id        TEXT PRIMARY KEY,
          data      BLOB NOT NULL,
          file_name TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          file_size INTEGER NOT NULL
        )
      `);

      return db;
    })();

    return this.dbPromise;
  }

  private persist(db: Db): void {
    const data = db.export();
    fs.writeFileSync(this.dbPath, Buffer.from(data));
  }


  async save(buffer: Buffer, fileName: string, mimeType: string): Promise<FileRef> {
    const db = await this.getDb();
    const id = randomUUID();
    console.log("buffer view", buffer);

    db.run(
      `INSERT INTO files (id, data, file_name, mime_type, file_size)
       VALUES (?, ?, ?, ?, ?)`,
      [id, buffer, fileName, mimeType, buffer.length],
    );

    this.persist(db);

    return {
      location: id,
      fileName,
      mimeType,
      fileSize: buffer.length,
    };
  }

  async load(fileRef: FileRef): Promise<Buffer> {
    const db = await this.getDb();

    const result = db.exec(
      `SELECT data FROM files WHERE id = ?`,
      [fileRef.location],
    );

    if (!result.length || !result[0].values.length) {
      throw new Error(`[DatabaseAdapter] Row introuvable: ${fileRef.location}`);
    }
    const raw = result[0].values[0][0] as Uint8Array;
    console.log("raw data", Buffer.from(raw));
    return Buffer.from(raw);
  }


  async remove(fileRef: FileRef): Promise<void> {
    const db = await this.getDb();
    db.run(`DELETE FROM files WHERE id = ?`, [fileRef.location]);
    this.persist(db);
  }
}
