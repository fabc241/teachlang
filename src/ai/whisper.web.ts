// Voice recognition in the browser preview: QVAC only runs on the phone.
// Same interface as whisper.ts. The simulated "recording" (microfono.web.ts) already carries the
// "spoken" text: the transcription returns it as it is.

import { attesa, scaricamentoFinto, type Avanzamento } from './comune';
import type { Sentito } from './scoring';

export const DIMENSIONE_WHISPER = 81_781_811 + 885_098;
export const SIMULATO = true;

let scaricato = false;
let caricato = false;

export async function whisperScaricato() {
  return scaricato;
}

export const scaricaWhisper = (onAvanzamento: (a: Avanzamento) => void) =>
  scaricamentoFinto(DIMENSIONE_WHISPER, 10, 100, onAvanzamento, () => (scaricato = true));

export async function caricaWhisper() {
  if (caricato) return 0;
  await attesa(300);
  caricato = true;
  return 300;
}

export async function trascrivi(uri: string): Promise<Sentito & { caricamentoMs: number; trascrizioneMs: number }> {
  const caricamentoMs = await caricaWhisper();
  await attesa(500);
  return { testo: uri.replace(/^simulato:/, ''), caricamentoMs, trascrizioneMs: 500 };
}

export async function liberaWhisper() {
  caricato = false;
}

export const whisperCaricato = () => caricato;
