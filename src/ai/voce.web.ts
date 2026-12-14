// The voice in the browser preview: QVAC only runs on the phone, here the browser's English voice
// reads (speechSynthesis). Same interface as voce.ts; the "download" lasts a few seconds.

import { attesa, scaricamentoFinto, type Avanzamento } from './comune';
import { PAUSA_BATTUTE_MS, RITMO_LENTO, testoDaLeggere, type Pezzo } from './voce-logica';

export const DIMENSIONE_VOCE = 126_745_792;
export const SIMULATA = true;

export type Tempi = { attesaMs: number; caricamentoMs: number; generazioneMs: number; generati: number; secondiAudio: number };

let scaricata = false;
const sintesi = () => (typeof window !== 'undefined' ? window.speechSynthesis : undefined);

export async function voceScaricata() {
  return scaricata;
}

export const scaricaVoce = (onAvanzamento: (a: Avanzamento) => void) =>
  scaricamentoFinto(DIMENSIONE_VOCE, 10, 100, onAvanzamento, () => (scaricata = true));

/** An English browser voice, female or male as requested if possible. */
function voceBrowser(donna: boolean): SpeechSynthesisVoice | undefined {
  const voci = sintesi()?.getVoices().filter((v) => v.lang.startsWith('en')) ?? [];
  const nomiDonna = /samantha|karen|serena|moira|tessa|victoria|female|zira|susan|kate|fiona/i;
  const nomiUomo = /daniel|alex|fred|oliver|male|david|george|arthur|tom|rishi/i;
  return voci.find((v) => (donna ? nomiDonna : nomiUomo).test(v.name)) ?? voci[donna ? 0 : 1] ?? voci[0];
}

function pronuncia(p: Pezzo, rate: number, fermato: () => boolean): Promise<void> {
  return new Promise((risolvi) => {
    const s = sintesi();
    if (!s || fermato()) return risolvi();
    const u = new SpeechSynthesisUtterance(testoDaLeggere(p.testo));
    u.lang = 'en-GB';
    u.rate = rate;
    const v = voceBrowser(p.voce === 'F1');
    if (v) u.voice = v;
    else u.pitch = p.voce === 'F1' ? 1.2 : 0.8;
    u.onend = () => risolvi();
    u.onerror = () => risolvi();
    s.speak(u);
  });
}

export async function preparaAudio(_pezzi: Pezzo[], _velocita: number, _fermato?: () => boolean) {
  return { frasi: 0, generati: 0, caricamentoMs: 0, generazioneMs: 0, secondiAudio: 0, totaleMs: 0 };
}

export function parla(pezzi: Pezzo[], opzioni: { velocita: { voce: number; ritmo: number }; lento?: boolean }, onInizio?: () => void) {
  let fermato = false;
  const fatto = (async (): Promise<Tempi> => {
    const inizio = Date.now();
    const rate = opzioni.velocita.voce * opzioni.velocita.ritmo * (opzioni.lento ? RITMO_LENTO : 1);
    for (const [i, p] of pezzi.entries()) {
      if (fermato) break;
      if (i > 0) await attesa(PAUSA_BATTUTE_MS);
      if (i === 0) onInizio?.();
      await pronuncia(p, rate, () => fermato);
    }
    return { attesaMs: Date.now() - inizio, caricamentoMs: 0, generazioneMs: 0, generati: 0, secondiAudio: 0 };
  })();
  return {
    fatto,
    ferma: () => {
      fermato = true;
      sintesi()?.cancel();
    },
  };
}

/** There are no audio files in the browser: the simulated "recording" carries the text itself. */
export async function audioDellaFrase(p: Pezzo, _velocita: number): Promise<string> {
  return `simulato:${p.testo}`;
}

export async function liberaVoce() {}

export const voceCaricata = () => scaricata;
