

import { BinaryDataManager } from '../BinaryManagerClass';
import { Item } from '../types/ItemType';


export class ConsumNode {
  constructor(private readonly manager: BinaryDataManager) {}


  // On retourne le Buffer relu pour que l'appelant puisse verifier l'integrite.
  async execute(item: Item): Promise<Buffer> {
    console.log(`[Consum] Reception de l'item`);

    // ─── 1. Champs JSON : on les lit directement ────────────────────────────
    const title   = item.data.title   as string;
    const version = item.data.version as number;

    // ─── 2. Recuperer le fichier via le Manager ─────────────────────────────
    const fileRef = item.files.attachment;
    if (!fileRef) {
      throw new Error(`[Consum] Pas de piece jointe "attachment" dans l'item`);
    }

    console.log(`[Consum] Lecture du fichier (mode: ${this.manager.mode})...`);
    const bytes: Buffer = await this.manager.load(fileRef);

    // ─── 3. "Simuler" l'envoi de l'email ────────────────────────────────────
    const result = {
      subject: `${title} v${version}`,
      attachment: {
        filename: fileRef.fileName,
        size:     bytes.length,
        content:  bytes.toString('base64').slice(0, 40) + '...',
      },
    };
    console.log(`[Consum] Envoye :`, result);

    // ─── 4. Liberer le stockage (nettoyage) ─────────────────────────────────
    // await this.manager.remove(fileRef);

    return bytes;
  }
}
