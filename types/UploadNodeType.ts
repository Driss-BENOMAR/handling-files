// Ce que UploadNode recoit en entree (forme simplifiee d'un upload)
export interface UploadInput {
  title:   string;
  version: number;
  bytes:   Buffer;    // le contenu du fichier
  fileName: string;
  mimeType: string;
}
