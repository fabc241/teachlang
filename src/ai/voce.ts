// The English voice (Supertonic 3, 127 MB) with the QVAC SDK: download, loading, synthesis and playback.
// Everything runs on the phone. In the browser (preview) voce.web.ts is used, with the browser's voice.
//
// Every generated sentence is saved as WAV in the cache: the second time it plays straight away.
// Only one voice at a time stays in memory (about 300 MB); changing voice or speed reloads it.

import * as sdk from '@qvac/sdk';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { attesa, type Avanzamento, type Download } from './comune';
import { TTS_MODEL, TTS_MODEL_VECCHIO_FILE } from './models';
import { modoAscolto } from './modoAudio';
import { PAUSA_BATTUTE_MS, RITMO_LENTO, nomeFileAudio, ordinePreparazione, ordineRichieste, testoDaLeggere, type Pezzo, type VoceId } from './voce-logica';
import { scaricaModello, sorgente } from './sdkModelli';
import { pcm16ToWav } from './wav';

const MODELLO = sorgente(TTS_MODEL);

/** 127 MB: we say so before the download. */
export const DIMENSIONE_VOCE = MODELLO.expectedSize;
export const SIMULATA = false;

/** Timings of a playback, to measure the wait before hearing the voice. */
export type Tempi = { attesaMs: number; caricamentoMs: number; generazioneMs: number; generati: number; secondiAudio: number };

// The folder name changes with the voice model: the old voice's audio is no longer used.
const cartella = new Directory(Paths.cache, 'voce-s3');
const VECCHIE_CARTELLE = ['voce'];

export async function voceScaricata(): Promise<boolean> {
  const info = await sdk.getModelInfo({ name: TTS_MODEL });
  if (info.isCached) void pulisciVoceVecchia();
  return !!info.isCached;
}

let pulita = false;
/** Deletes the first version's voice (252 MB) and its audio from the phone, only once. */
async function pulisciVoceVecchia() {
  if (pulita) return;
  pulita = true;
  try {
    for (const nome of VECCHIE_CARTELLE) {
      const d = new Directory(Paths.cache, nome);
      if (d.exists) d.delete();
    }
    const { apps } = await sdk.cleanupStorage({ action: 'list' });
    const vecchi = apps.filter((a) => a.current).flatMap((a) => a.models.filter((m) => m.model.endsWith(TTS_MODEL_VECCHIO_FILE)));
    for (const m of vecchi) await sdk.cleanupStorage({ action: 'removeModel', model: m.model, ...(m.modelsDir && { modelsDir: m.modelsDir }) });
  } catch {
    // Not serious: it will be retried at the next launch.
    pulita = false;
  }
}

/** Downloads the voice. `annulla` stops the download (the promise then rejects). */
export const scaricaVoce = (onAvanzamento: (a: Avanzamento) => void): Download => scaricaModello(MODELLO, onAvanzamento);

// ── The model in memory: one at a time, one request at a time ──

let caricato: { id: string; chiave: string } | null = null;
let coda: Promise<unknown> = Promise.resolve();

function inCoda<T>(lavoro: () => Promise<T>): Promise<T> {
  const p = coda.then(lavoro, lavoro);
  coda = p.catch(() => undefined);
  return p;
}

/** The model for this voice and speed; also returns the ms spent loading it. */
async function modello(voce: VoceId, velocita: number): Promise<{ id: string; ms: number }> {
  const chiave = `${voce}-${velocita}`;
  if (caricato?.chiave === chiave) return { id: caricato.id, ms: 0 };
  const inizio = Date.now();
  if (caricato) {
    const vecchio = caricato.id;
    caricato = null;
    await sdk.unloadModel({ modelId: vecchio, clearStorage: false }).catch(() => undefined);
  }
  const id = await sdk.loadModel({
    modelSrc: MODELLO as never,
    modelType: 'tts',
    modelConfig: { ttsEngine: 'supertonic', language: 'en', voice: voce, ttsSpeed: velocita },
  } as never);
  caricato = { id, chiave };
  return { id, ms: Date.now() - inizio };
}

type Generato = { uri: string; caricamentoMs: number; generazioneMs: number; generato: boolean; secondi: number };

/** The WAV file of a sentence: from the cache, or generated now. */
function fileAudio(p: Pezzo, velocita: number): Promise<Generato> {
  const file = new File(cartella, nomeFileAudio(p, velocita));
  if (file.exists) return Promise.resolve({ uri: file.uri, caricamentoMs: 0, generazioneMs: 0, generato: false, secondi: 0 });
  return inCoda(async () => {
    if (file.exists) return { uri: file.uri, caricamentoMs: 0, generazioneMs: 0, generato: false, secondi: 0 };
    const { id, ms } = await modello(p.voce, velocita);
    const inizio = Date.now();
    const run = sdk.textToSpeech({ modelId: id, text: testoDaLeggere(p.testo), inputType: 'text', stream: false } as never) as unknown as {
      buffer: Promise<number[]>;
      sampleRate: Promise<number | undefined>;
    };
    const pcm = await run.buffer;
    const rate = (await run.sampleRate) ?? 44100;
    const generazioneMs = Date.now() - inizio;
    if (!cartella.exists) cartella.create({ intermediates: true, idempotent: true });
    // First a temporary file, then it is renamed: a half-written file never ends up in the cache.
    const temporaneo = new File(cartella, `${file.name}.tmp`);
    if (temporaneo.exists) temporaneo.delete();
    await temporaneo.write(pcm16ToWav(pcm, rate));
    await temporaneo.move(file);
    return { uri: file.uri, caricamentoMs: ms, generazioneMs, generato: true, secondi: pcm.length / rate };
  });
}

/** Generates the audio of several sentences in advance (one at a time, so a listen request does not wait). */
export async function preparaAudio(pezzi: Pezzo[], velocita: number, fermato: () => boolean = () => false) {
  const tempi = { frasi: 0, generati: 0, caricamentoMs: 0, generazioneMs: 0, secondiAudio: 0, totaleMs: 0 };
  const inizio = Date.now();
  for (const p of ordinePreparazione(pezzi)) {
    if (fermato()) break;
    const g = await fileAudio(p, velocita).catch(() => null);
    tempi.frasi++;
    if (!g?.generato) continue;
    tempi.generati++;
    tempi.caricamentoMs += g.caricamentoMs;
    tempi.generazioneMs += g.generazioneMs;
    tempi.secondiAudio += g.secondi;
  }
  tempi.totaleMs = Date.now() - inizio;
  return tempi;
}

// ── Playback ──

let fermaCorrente: (() => void) | null = null;

function suona(uri: string, ritmo: number, fermato: () => boolean): Promise<void> {
  return new Promise((risolvi) => {
    if (fermato()) return risolvi();
    const lettore: AudioPlayer = createAudioPlayer({ uri });
    let finito = false;
    const fine = () => {
      if (finito) return;
      finito = true;
      clearTimeout(sicurezza);
      sub.remove();
      try {
        lettore.pause();
        lettore.remove();
      } catch {}
      risolvi();
    };
    const sub = lettore.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) fine();
    });
    // If the player does not report the end (should not happen), we do not stay stuck.
    const sicurezza = setTimeout(fine, 60_000);
    fermaCorrente = fine;
    lettore.setPlaybackRate(ritmo, 'high');
    lettore.play();
  });
}

/**
 * Reads the sentences aloud one after the other (a dialogue: the lines with their voice).
 * `onInizio` fires when the first word is heard. `ferma` stops immediately.
 */
export function parla(pezzi: Pezzo[], opzioni: { velocita: { voce: number; ritmo: number }; lento?: boolean }, onInizio?: () => void) {
  const ritmo = opzioni.velocita.ritmo * (opzioni.lento ? RITMO_LENTO : 1);
  let fermato = false;
  const eFermato = () => fermato;
  const fatto = (async (): Promise<Tempi> => {
    const inizio = Date.now();
    // It plays even with the silent switch on; it lowers other apps' music while it speaks.
    await modoAscolto();
    const tempi: Tempi = { attesaMs: 0, caricamentoMs: 0, generazioneMs: 0, generati: 0, secondiAudio: 0 };
    // The first sentence straight away; the others are generated while the first is playing.
    const daLeggere = pezzi.filter((p) => testoDaLeggere(p.testo));
    // If it stops early, nobody waits for the audio already requested: an error there must not go unhandled.
    const chiedi = (p: Pezzo) => {
      const g = fileAudio(p, opzioni.velocita.voce);
      g.catch(() => undefined);
      return g;
    };
    const files = daLeggere.map((p, i) => (i === 0 ? chiedi(p) : null));
    const altre = (async () => {
      await files[0]?.catch(() => undefined);
      // One voice at a time (not in the order of the lines): the voice changes at most once.
      for (const i of ordineRichieste(daLeggere)) files[i] = chiedi(daLeggere[i]);
    })();
    for (let i = 0; i < daLeggere.length; i++) {
      if (fermato) break;
      if (i > 0) {
        await altre;
        await attesa(PAUSA_BATTUTE_MS);
        if (fermato) break;
      }
      const g = await files[i]!;
      tempi.caricamentoMs += g.caricamentoMs;
      tempi.generazioneMs += g.generazioneMs;
      tempi.secondiAudio += g.secondi;
      if (g.generato) tempi.generati++;
      if (i === 0) {
        tempi.attesaMs = Date.now() - inizio;
        if (!fermato) onInizio?.();
      }
      await suona(g.uri, ritmo, eFermato);
    }
    return tempi;
  })();
  return {
    fatto,
    ferma: () => {
      fermato = true;
      fermaCorrente?.();
      fermaCorrente = null;
    },
  };
}

/** The audio file of a sentence (generated if needed): for the automatic speaking test. */
export async function audioDellaFrase(p: Pezzo, velocita: number): Promise<string> {
  return (await fileAudio(p, velocita)).uri;
}

/** Frees the voice's memory (the model file stays on the phone, and so do the cached audios). */
export function liberaVoce(): Promise<void> {
  return inCoda(async () => {
    if (!caricato) return;
    const id = caricato.id;
    caricato = null;
    await sdk.unloadModel({ modelId: id, clearStorage: false }).catch(() => undefined);
  });
}

export const voceCaricata = () => caricato !== null;
