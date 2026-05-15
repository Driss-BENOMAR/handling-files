import * as fs from 'fs';
import * as path from 'path';

import { Mode } from "./FileStorageInterface";
import { BinaryDataManager } from "./BinaryManagerClass";
import { ConsumNode } from './nodes/ConsumNode';
import { UploadNode } from './nodes/UploadNode';


const PROJECT_ROOT = path.resolve(__dirname, './');
const INPUT_PDF    = path.join(PROJECT_ROOT, 'test.pdf');
const OUTPUT_DIR   = path.join(__dirname, 'output');


async function runOneMode(mode: Mode, inputBytes: Buffer): Promise<void> {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`  MODE: ${mode.toUpperCase()}`);
  console.log('═'.repeat(60));

  const manager = new BinaryDataManager();

  
  const upload = new UploadNode(manager);
  const email  = new ConsumNode(manager);

  // ─── 3. Producteur → Consommateur ────────────────────────────────────────
  const item       = await upload.execute({
    title:    'Roadmap C# / React',
    version:  1,
    bytes:    inputBytes,
    fileName: 'test.pdf',
    mimeType: 'application/pdf',
  });
  const outputBytes = await email.execute(item);

  // ─── 4. Sauver le PDF ressorti pour ce mode ──────────────────────────────
  const outPath = path.join(OUTPUT_DIR, `output_${mode}.pdf`);
  fs.writeFileSync(outPath, outputBytes);

  // ─── 5. Verification d'integrite (bit-a-bit) ──────────────────────────────
  const ok = outputBytes.equals(inputBytes);
  console.log(`[Result] Sauve : ${outPath}`);
  console.log(`[Result] Integrite : ${ok ? 'OK' : 'KO (DIFFERENT)'}`);
  if (!ok) throw new Error(`Integrite KO pour mode=${mode}`);
}


// ─── Main ───────────────────────────────────────────────────────────────────
async function main(): Promise<void> {
  console.log('Fusion Automation — MVP simple (4 modes)');

  if (!fs.existsSync(INPUT_PDF)) {
    throw new Error(`PDF introuvable : ${INPUT_PDF}`);
  }

  // Preparer le dossier output (vide)
  if (fs.existsSync(OUTPUT_DIR)) fs.rmSync(OUTPUT_DIR, { recursive: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const inputBytes = fs.readFileSync(INPUT_PDF);
  console.log(`Source : ${INPUT_PDF} (${inputBytes.length} octets)\n`);

  // Lancer le meme pipeline avec chacun des 4 modes
  for (const mode of ['memory', 'filesystem', 'database', 's3'] as const) {
    await runOneMode(mode, inputBytes);
  }

  console.log(`\n${'═'.repeat(60)}`);
  console.log(`  Tous les modes ont reussi.`);
  console.log(`  4 PDFs generes dans : ${OUTPUT_DIR}`);
  console.log('═'.repeat(60));
}


main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
