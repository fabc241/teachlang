// Simulation of the Prof for the browser preview: QVAC only runs on the phone.
// Same interface as qvac.ts. The "download" lasts a few seconds and the answer
// repeats the card found, so the whole interface can be tried out.

import type { Livello } from '../content/tipi';
import { attesa, scaricamentoFinto, type Avanzamento } from './comune';
import { mescola } from '../engine/sessione';
import type { Messaggio } from './prof';

export const DIMENSIONE_PROF = 1_329_851_808;
export const SIMULATO = true;

export type Statistiche = { primoToken?: number; tokenAlSecondo?: number };

let scaricato = false;
let caricato = false;

export async function profScaricato() {
  return scaricato;
}

export const scaricaProf = (onAvanzamento: (a: Avanzamento) => void) =>
  scaricamentoFinto(DIMENSIONE_PROF, 4, 120, onAvanzamento, () => (scaricato = true));

export async function caricaProf(_livello: Livello) {
  if (!caricato) await attesa(800);
  caricato = true;
}

export function chiediAlProf(storia: Messaggio[], _livello: Livello, _nuova: boolean, onTesto: (testo: string) => void) {
  let annullato = false;
  const fatto = (async (): Promise<Statistiche> => {
    await attesa(1200);
    const conScheda = storia.find((m) => m.role === 'user' && m.content.startsWith('SCHEDA:'))?.content ?? '';
    const scheda = conScheda.replace(/^SCHEDA:\n/, '').split('\n\nDOMANDA:')[0];
    const regola = scheda.split('\n')[1] ?? '';
    const risposta = `(Anteprima nel browser: qui il Prof ripete la regola della scheda; sul telefono spiega il modello vero.) ${regola}`;
    let testo = '';
    for (const parola of risposta.split(/(?<= )/)) {
      if (annullato) break;
      testo += parola;
      onTesto(testo);
      await attesa(25);
    }
    return { primoToken: 1200, tokenAlSecondo: 40 };
  })();
  return { fatto, annulla: () => void (annullato = true) };
}

export async function liberaProf() {
  caricato = false;
}

export const profCaricato = () => caricato;

/** There is no SDK in the browser: no memory data. */
export const risorseDiSistema = async (): Promise<unknown> => ({});

export async function caricaModelloIA() {
  if (!caricato) await attesa(800);
  caricato = true;
}

export type OpzioniJson = { temperatura?: number; predict?: number };

/** Example sentences for the preview (the real model writes them on the phone). */
const FRASI_ANTEPRIMA = [
  { en: 'My brother is a nurse.', it: 'Mio fratello è infermiere.' },
  { en: 'These apples are very good.', it: 'Queste mele sono molto buone.' },
  { en: 'Is your sister at home?', it: 'Tua sorella è a casa?' },
  { en: 'I have two new books.', it: 'Ho due libri nuovi.' },
  { en: 'That is an old phone.', it: 'Quello è un telefono vecchio.' },
  { en: 'We are tired today.', it: 'Oggi siamo stanchi.' },
  { en: 'Her name is Anna.', it: 'Si chiama Anna.' },
  { en: 'Those shoes are new.', it: 'Quelle scarpe sono nuove.' },
  { en: 'I have a sister called Anna.', it: 'Ho una sorella che si chiama Anna.' },
];

/**
 * Browser preview: fake but valid answers for every schema. The correction returns the text
 * as it is (so the rules-only correction can be seen), the exercises use example sentences.
 */
export function chiediJson(_sistema: string, messaggio: string, schema: object, _opzioni: OpzioniJson = {}, onTesto?: (grezza: string) => void) {
  let annullato = false;
  const fatto = (async () => {
    await attesa(900);
    if (annullato) throw new Error('annullato');
    const proprieta = (schema as { properties: Record<string, { minItems?: number }> }).properties;
    let risposta: unknown;
    if ('testoCorretto' in proprieta) {
      risposta = { testoCorretto: messaggio.match(/^TESTO: (.*)$/m)?.[1] ?? '' };
    } else if ('spiegazioni' in proprieta) {
      const n = proprieta.spiegazioni.minItems ?? 1;
      risposta = { spiegazioni: Array.from({ length: n }, () => '(Anteprima: sul telefono qui spiega il modello.)') };
    } else if ('alternative' in proprieta) {
      // Other translations: for the preview sentence "called", also "named".
      const righe = messaggio.split('\n').map((r) => r.replace(/^\d+\. .* → /, ''));
      risposta = { alternative: righe.map((en) => (/\bcalled\b/.test(en) ? [en.replace(/\bcalled\b/, 'named')] : [])) };
    } else if ('frasi' in proprieta) {
      const n = proprieta.frasi.minItems ?? 4;
      risposta = { frasi: mescola(FRASI_ANTEPRIMA).slice(0, n) };
    } else {
      const righe = messaggio.split('\n').map((r) => r.replace(/^\d+\. /, ''));
      risposta = { traduzioni: righe.map((it) => FRASI_ANTEPRIMA.find((f) => f.it === it)?.en ?? it) };
    }
    const grezza = JSON.stringify(risposta);
    onTesto?.(grezza);
    return { grezza, ms: 900 };
  })();
  return { fatto, annulla: () => void (annullato = true) };
}

const BATTUTE_ANTEPRIMA = ['Of course. Can you tell me a little more?', 'That sounds good. What else would you like?', 'I see. And how about you?', 'Great, thank you. Anything else?'];

/** Browser preview: a fake line (on the phone the model answers). */
export function chiediTesto(storia: Messaggio[], _opzioni: OpzioniJson = {}, onTesto?: (testo: string) => void) {
  let annullato = false;
  const fatto = (async () => {
    await attesa(900);
    if (annullato) throw new Error('annullato');
    const utente = storia.filter((m) => m.role === 'user').length;
    const ultimo = storia[storia.length - 1]?.content.includes('last exchange');
    const testo = ultimo ? 'Of course, no problem.' : BATTUTE_ANTEPRIMA[utente % BATTUTE_ANTEPRIMA.length];
    onTesto?.(testo);
    return { testo, ms: 900, primoToken: 900, tokenAlSecondo: 10 };
  })();
  return { fatto, annulla: () => void (annullato = true) };
}
