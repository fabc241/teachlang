// Voice recognition (English Whisper base, 82 MB, + Silero VAD, 1 MB) with the QVAC SDK:
// download, loading, transcription of a recording. Everything runs on the phone: the student's
// voice never leaves the phone. In the browser (preview) whisper.web.ts, a simulation, is used.

import * as sdk from '@qvac/sdk';
import type { Avanzamento, Download } from './comune';
import { ASR_MODEL, VAD_MODEL, WHISPER_CONFIG_PARLATO } from './models';
import { paroleDaToken, type Sentito } from './scoring';
import { sorgente } from './sdkModelli';

const ASR = sorgente(ASR_MODEL);
const VAD = sorgente(VAD_MODEL);

/** 83 MB in total: we say so before the download. */
export const DIMENSIONE_WHISPER = ASR.expectedSize + VAD.expectedSize;
export const SIMULATO = false;

const percorso = (uri: string) => decodeURIComponent(uri.replace(/^file:\/\//, ''));

export async function whisperScaricato(): Promise<boolean> {
  const [asr, vad] = await Promise.all([sdk.getModelInfo({ name: ASR_MODEL }), sdk.getModelInfo({ name: VAD_MODEL })]);
  return !!asr.isCached && !!vad.isCached;
}

/** Downloads Whisper and the VAD, one after the other. `annulla` stops the download (the promise then rejects). */
export function scaricaWhisper(onAvanzamento: (a: Avanzamento) => void): Download {
  let annullato = false;
  let corrente: { requestId?: string } | null = null;
  const fatto = (async () => {
    let gia = 0;
    for (const m of [ASR, VAD]) {
      if (annullato) throw new Error('annullato');
      const op = sdk.downloadAsset({
        assetSrc: m,
        onProgress: (p: { downloaded: number }) => {
          const scaricati = gia + p.downloaded;
          onAvanzamento({ scaricati, totale: DIMENSIONE_WHISPER, percentuale: Math.min(100, (scaricati / DIMENSIONE_WHISPER) * 100) });
        },
      } as never) as Promise<unknown> & { requestId?: string };
      corrente = op;
      await op;
      gia += m.expectedSize;
    }
  })();
  return {
    fatto,
    annulla: async () => {
      annullato = true;
      if (corrente?.requestId) await sdk.cancel({ requestId: corrente.requestId }).catch(() => undefined);
    },
  };
}

let modelId: string | null = null;
let caricamento: Promise<string> | null = null;

/** Loads Whisper into memory (about 150 MB), only once. Returns the ms spent loading it. */
export async function caricaWhisper(): Promise<number> {
  if (modelId) return 0;
  const inizio = Date.now();
  caricamento ??= sdk
    .loadModel({
      modelSrc: ASR as never,
      modelType: 'whisper',
      modelConfig: { ...WHISPER_CONFIG_PARLATO, vadModelSrc: VAD },
    } as never)
    .then((id) => (modelId = id))
    .finally(() => (caricamento = null));
  await caricamento;
  return Date.now() - inizio;
}

/** Transcribes a recording: the text and the words with their confidence. */
export async function trascrivi(uri: string): Promise<Sentito & { caricamentoMs: number; trascrizioneMs: number }> {
  const caricamentoMs = await caricaWhisper();
  const inizio = Date.now();
  const segmenti = (await sdk.transcribe({ modelId: modelId!, audioChunk: percorso(uri), metadata: true } as never)) as unknown as {
    text: string;
    tokens?: { text: string; probability: number }[];
  }[];
  return {
    testo: segmenti
      .map((s) => s.text)
      .join(' ')
      .trim(),
    parole: segmenti.flatMap((s) => paroleDaToken(s.tokens ?? [])),
    caricamentoMs,
    trascrizioneMs: Date.now() - inizio,
  };
}

/** Frees the memory (the file stays on the phone). */
export async function liberaWhisper(): Promise<void> {
  if (caricamento) await caricamento.catch(() => undefined);
  if (!modelId) return;
  const id = modelId;
  modelId = null;
  await sdk.unloadModel({ modelId: id, clearStorage: false }).catch(() => undefined);
}

export const whisperCaricato = () => modelId !== null;
