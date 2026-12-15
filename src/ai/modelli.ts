// The models on the phone (Settings → Models): how much space they take and how to remove them.
// A deleted model can be downloaded again when needed; the Course, the Games and Writing with the rules only
// work without it too. In the browser (preview) modelli.web.ts is used.

import * as sdk from '@qvac/sdk';
import { Directory, Paths } from 'expo-file-system';
import { ASR_MODEL, LLM_MODEL, TTS_MODEL, VAD_MODEL } from './models';
import { telefonoAdatto } from './dispositivo';
import { sorgente } from './sdkModelli';
import { useParlato } from './statoParlato';
import { useProf } from './statoProf';
import { useVoce } from './statoVoce';
import { liberaVoce } from './voce';
import { liberaWhisper } from './whisper';

export type IdModello = 'prof' | 'whisper' | 'voce';

export type Modello = { id: IdModello; sulTelefono: boolean; bytes: number };

/** The files (in the SDK registry) of each of the app's models. */
const FILE: Record<IdModello, string[]> = {
  prof: [sorgente(LLM_MODEL).modelId],
  whisper: [sorgente(ASR_MODEL).modelId, sorgente(VAD_MODEL).modelId],
  voce: [sorgente(TTS_MODEL).modelId],
};

type Voce = { model: string; bytes: number; modelsDir?: string };

async function elencoFile(): Promise<{ miei: Voce[]; altri: Voce[] }> {
  const { apps, unlinked } = await sdk.cleanupStorage({ action: 'list' });
  const collegati = apps.filter((a) => a.current).flatMap((a) => a.models);
  // Android does not let apps create hard links, so the SDK cannot link the models to the app: they stay
  // "unlinked" in the shared folder (and load from there). The folder is private to the app, so the files
  // with our models' names are ours: without this, Settings showed them as not downloaded and offered to
  // delete them as unused.
  const nostri = unlinked.filter((v) => tuttiINomi.some((n) => eDi(v, n)));
  return { miei: [...collegati, ...nostri], altri: unlinked.filter((v) => !nostri.includes(v)) };
}

const eDi = (v: Voce, nome: string) => v.model.endsWith(`_${nome}`) || v.model === nome;
const tuttiINomi = Object.values(FILE).flat();

/** Which of the app's models are on the phone and how big they are. */
export async function elencaModelli(): Promise<Modello[]> {
  const { miei } = await elencoFile();
  return (Object.keys(FILE) as IdModello[]).map((id) => {
    const trovati = FILE[id].map((nome) => miei.find((v) => eDi(v, nome)));
    return { id, sulTelefono: trovati.every(Boolean), bytes: trovati.reduce((n, v) => n + (v?.bytes ?? 0), 0) };
  });
}

/**
 * Model files the app no longer uses (the voices and models tried in the first phase, old versions):
 * they can be removed to free space.
 */
export async function modelliInutili(): Promise<{ quanti: number; bytes: number }> {
  const { miei, altri } = await elencoFile();
  const inutili = [...miei.filter((v) => !tuttiINomi.some((n) => eDi(v, n))), ...altri];
  return { quanti: inutili.length, bytes: inutili.reduce((n, v) => n + v.bytes, 0) };
}

export async function eliminaInutili(): Promise<void> {
  const { miei, altri } = await elencoFile();
  for (const v of [...miei.filter((x) => !tuttiINomi.some((n) => eDi(x, n))), ...altri]) {
    await sdk.cleanupStorage({ action: 'removeModel', model: v.model, ...(v.modelsDir && { modelsDir: v.modelsDir }) }).catch(() => undefined);
  }
}

/** Removes the model from memory and from the phone. The app goes back to offering the download. */
export async function eliminaModello(id: IdModello): Promise<void> {
  if (id === 'prof') await useProf.getState().libera().catch(() => undefined);
  if (id === 'whisper') await liberaWhisper();
  if (id === 'voce') await liberaVoce();
  const { miei } = await elencoFile();
  for (const nome of FILE[id]) {
    const v = miei.find((x) => eDi(x, nome));
    if (v) await sdk.cleanupStorage({ action: 'removeModel', model: v.model, ...(v.modelsDir && { modelsDir: v.modelsDir }) });
  }
  if (id === 'prof') useProf.setState({ fase: telefonoAdatto() ? 'da-scaricare' : 'non-adatto', battute: [], storia: [], schedaCorrente: null });
  if (id === 'whisper') useParlato.setState({ fase: 'da-scaricare' });
  if (id === 'voce') useVoce.setState({ fase: 'da-scaricare' });
}

// ── Already generated voice audio (cache) ──

const cartellaAudio = () => new Directory(Paths.cache, 'voce-s3');

export function spazioAudio(): number {
  try {
    const d = cartellaAudio();
    return d.exists ? (d.info().size ?? 0) : 0;
  } catch {
    return 0;
  }
}

/** Deletes the cached audio: it is regenerated when needed. */
export function svuotaAudio(): void {
  try {
    const d = cartellaAudio();
    if (d.exists) d.delete();
  } catch {
    // Not serious: the audio stays and we try again.
  }
}
