// What the voice must read for a listening exercise, and with which voice.
import type { Esercizio } from '../content/tipi';
import { pezziDaTesto, type Pezzo, type VoceId } from '../ai/voce-logica';

export const voceDi = (v: 'donna' | 'uomo' = 'donna'): VoceId => (v === 'uomo' ? 'M1' : 'F1');

/** The sentences to read for an exercise (empty if the exercise has no audio). */
export function pezziEsercizio(e: Esercizio): Pezzo[] {
  switch (e.tipo) {
    case 'dettato':
      return pezziDaTesto(e.testo, voceDi(e.voce));
    case 'ascolta':
      return typeof e.audio === 'string'
        ? pezziDaTesto(e.audio, voceDi(e.voce))
        : e.audio.map((r) => ({ testo: r.en, voce: voceDi(r.voce) }));
    case 'leggi':
      return pezziDaTesto(e.testo, voceDi(e.voce));
    case 'rispondi':
      return pezziDaTesto(e.domanda, voceDi(e.voce));
    default:
      return [];
  }
}

export const conAudio = (e: Esercizio) => e.tipo === 'dettato' || e.tipo === 'ascolta';

/** Exercises where you speak into the microphone. */
export const conMicrofono = (e: Esercizio) => e.tipo === 'leggi' || e.tipo === 'rispondi';

/** Exercises where the right answer is an English sentence: after checking it can be listened to. */
export const rispostaInInglese = (e: Esercizio) => e.tipo === 'completa' || e.tipo === 'traduci' || e.tipo === 'riordina' || e.tipo === 'dettato';
