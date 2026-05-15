import { BinaryDataManager } from '../BinaryManagerClass';
import { Item } from '../types/ItemType';
import { UploadInput } from '../types/UploadNodeType';



export class UploadNode {
  constructor(private readonly manager: BinaryDataManager) {}


  async execute(input: UploadInput): Promise<Item> {
    console.log(`[Upload] Reception du fichier "${input.fileName}"`);

    const fileRef = await this.manager.save(
      input.bytes,
      input.fileName,
      input.mimeType,
    );

    const item: Item = {
      data: {
        title:   input.title,
        version: input.version,
      },
      files: {
        attachment: fileRef,    
      },
    };
    console.log("base64", input.bytes.toString('base64').slice(0, 30) + '...');

    console.log(`[Upload] FileRef cree :`, {
      location: fileRef.location.length > 40
        ? fileRef.location.slice(0, 40) + '...'
        : fileRef.location,
      fileName: fileRef.fileName,
      fileSize: fileRef.fileSize,
    });

    return item;
  }
}
