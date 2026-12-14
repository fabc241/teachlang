// The models in the QVAC SDK catalogue and their download. Phone only: in the browser the .web.ts files
// that would use it (qvac, voce, whisper, modelli) are replaced by the simulations.

import * as sdk from '@qvac/sdk';
import type { Avanzamento, Download } from './comune';

/** A model from the SDK catalogue (e.g. 'WHISPER_EN_BASE_Q8_0'). */
export type Sorgente = { src: string; modelId: string; expectedSize: number };

export const sorgente = (nome: string): Sorgente => (sdk as unknown as Record<string, Sorgente>)[nome];

/** Downloads a model. `annulla` stops the download (the promise then rejects). */
export function scaricaModello(modello: Sorgente, onAvanzamento: (a: Avanzamento) => void): Download {
  const op = sdk.downloadAsset({
    assetSrc: modello,
    onProgress: (p: { downloaded: number; total: number; percentage: number }) =>
      onAvanzamento({ scaricati: p.downloaded, totale: p.total || modello.expectedSize, percentuale: p.percentage }),
  } as never);
  return {
    fatto: op.then(() => undefined),
    annulla: () => sdk.cancel({ requestId: op.requestId }).catch(() => undefined),
  };
}
