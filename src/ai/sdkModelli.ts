// The models in the QVAC SDK catalogue and their download. Phone only: in the browser the .web.ts files
// that would use it (qvac, voce, whisper, modelli) are replaced by the simulations.

import * as sdk from '@qvac/sdk';
import { File, Paths } from 'expo-file-system';
import type { Avanzamento, Download } from './comune';

/**
 * The SDK's settings on the phone: it reads them from Documents/qvac.config.json when its worker starts
 * (the qvac.config.json in the project only chooses the bundled plugins). Written here, at import time,
 * before the first SDK call.
 * The models come from a peer-to-peer registry: by default a download fails after 3 waits of 60 s with no
 * data, and on a slow or patchy connection the 1.3 GB Prof then needed many "Riprova" taps (13 on the
 * Android emulator). Each retry resumes from the blocks already downloaded.
 */
export const CONFIG_SDK = { registryDownloadMaxRetries: 30, registryStreamTimeoutMs: 90_000 };

function scriviConfig() {
  try {
    const file = new File(Paths.document, 'qvac.config.json');
    const testo = JSON.stringify(CONFIG_SDK);
    if (file.exists && file.textSync() === testo) return;
    file.write(testo);
  } catch {
    // Without the file the SDK uses its defaults: the download still works, with fewer retries.
  }
}
scriviConfig();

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
