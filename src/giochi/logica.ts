// The logic of the six games, without React: who picks the words, how to play, what a game is worth.
// Every game ends with a score from 0 to 100 (which gives from 1 to 5 points and the stars).
//
// The games use the words and sentences of the "reached" units: those in which at least one lesson is unlocked.
// So at first you play with unit 1, and every new unit (unlocked by the previous unit's test, or skipped
// with the placement test) adds its words.

import { CACCIA, LEZIONI, ORDINE_LIVELLI, SCIOGLILINGUA, VOCABOLARIO, lezioneAperta, schedaPerId, type Avanzamento, type ErroreDaTrovare, type Livello, type Scioglilingua, type Vocabolo } from '../content';
import { normalizza } from '../engine/check';
import { mescola } from '../engine/sessione';

type Casuale = () => number;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Where the student is: lessons done, tests passed, level. The store state is fine. */
export type StatoGiochi = Avanzamento & { livello: Livello };

/** The course units (up to the student's level) with at least one unlocked lesson, in order. */
export function unitaRaggiunte(stato: StatoGiochi): string[] {
  const max = ORDINE_LIVELLI.indexOf(stato.livello);
  const ids = LEZIONI.filter((l) => ORDINE_LIVELLI.indexOf(l.corso.livello) <= max && lezioneAperta(l.id, stato)).map((l) => l.unita.id);
  return [...new Set(ids)];
}

/** The words for the games: those of the reached units. */
export function paroleDisponibili(stato: StatoGiochi): Vocabolo[] {
  const unita = new Set(unitaRaggiunte(stato));
  return VOCABOLARIO.filter((v) => unita.has(v.unitaId));
}

/** The main part of the translation: "casa (la propria)" → "casa". Two cards with the same one do not go together. */
const radice = (it: string) => it.replace(/\s*\(.*\)$/, '').toLowerCase();

/** `n` random words, with all-different translations (no "casa" and "casa (la propria)" together). */
export function sceltaParole(parole: Vocabolo[], n: number, casuale: Casuale = Math.random): Vocabolo[] {
  const scelte: Vocabolo[] = [];
  for (const v of mescola(parole, casuale)) {
    if (scelte.length === n) break;
    if (scelte.some((s) => radice(s.it) === radice(v.it) || s.en.toLowerCase() === v.en.toLowerCase())) continue;
    scelte.push(v);
  }
  return scelte;
}

// ───────── Word Memory ─────────

export const COPPIE_MEMORY = 6;
export type CartaMemory = { id: number; coppia: number; lato: 'en' | 'it'; testo: string };
export type StatoMemory = {
  carte: CartaMemory[];
  /** The cards turned over now (0, 1 or 2). */
  girate: number[];
  /** The pairs found. */
  trovate: number[];
  /** One move = two cards turned over. */
  mosse: number;
};

export function nuovoMemory(parole: Vocabolo[], casuale: Casuale = Math.random): StatoMemory {
  const scelte = sceltaParole(parole, COPPIE_MEMORY, casuale);
  const carte = scelte.flatMap((v, coppia) => [
    { coppia, lato: 'en' as const, testo: v.en },
    { coppia, lato: 'it' as const, testo: v.it },
  ]);
  return { carte: mescola(carte, casuale).map((c, id) => ({ ...c, id })), girate: [], trovate: [], mosse: 0 };
}

/** Turns a card. With two different cards turned over they must be covered first (`copriMemory`). */
export function giraMemory(s: StatoMemory, id: number): StatoMemory {
  const carta = s.carte[id];
  if (!carta || s.girate.length >= 2 || s.girate.includes(id) || s.trovate.includes(carta.coppia)) return s;
  const girate = [...s.girate, id];
  if (girate.length < 2) return { ...s, girate };
  const [a, b] = girate.map((i) => s.carte[i]);
  const mosse = s.mosse + 1;
  if (a.coppia === b.coppia) return { ...s, girate: [], trovate: [...s.trovate, a.coppia], mosse };
  return { ...s, girate, mosse };
}

export const copriMemory = (s: StatoMemory): StatoMemory => ({ ...s, girate: [] });
export const memoryFinito = (s: StatoMemory) => s.carte.length > 0 && s.trovate.length === s.carte.length / 2;
/** 8 moves or fewer = 100; every extra move takes off 10 (minimum 10). */
export const punteggioMemory = (mosse: number) => clamp(100 - (mosse - 8) * 10, 10, 100);

// ───────── Hangman ─────────

export const MAX_ERRORI = 6;
export const PAROLE_IMPICCATO = 3;
export const LETTERE = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** Simple words only: letters, from 3 to 10. */
export const adattaImpiccato = (v: Vocabolo) => /^[a-z]{3,10}$/i.test(v.en);

export type StatoImpiccato = {
  /** The letters of the word: those not found yet are null. */
  lettere: (string | null)[];
  errori: string[];
  vinta: boolean;
  persa: boolean;
};

export function statoImpiccato(parola: string, provate: string[]): StatoImpiccato {
  const p = parola.toLowerCase();
  // The letters found are shown as they are spelled (Italy with a capital).
  const lettere = parola.split('').map((c) => (provate.includes(c.toLowerCase()) ? c : null));
  const errori = provate.filter((c) => !p.includes(c));
  const vinta = lettere.every((c) => c !== null);
  return { lettere, errori, vinta, persa: !vinta && errori.length >= MAX_ERRORI };
}

/** Each guessed word is worth 1, minus 0.1 per mistake; the total goes from 0 to 100. */
export function punteggioImpiccato(risultati: { vinta: boolean; errori: number }[]): number {
  if (risultati.length === 0) return 0;
  const somma = risultati.reduce((n, r) => n + (r.vinta ? 1 - 0.1 * r.errori : 0), 0);
  return Math.round((100 * somma) / risultati.length);
}

// ───────── Flash sentence ─────────

export const DURATA_LAMPO = 90;
export const FRASI_PER_100 = 5;
export type FraseLampo = { en: string; it: string; alternative: string[] };

/** The card examples are fine if they are real sentences: from 3 to 8 words, with a final full stop. */
const fraseAdatta = (en: string) => {
  const n = en.split(' ').length;
  return n >= 3 && n <= 8 && /[.?!]$/.test(en) && !/[/()]/.test(en);
};

/** The sentences to reorder: the "reorder" exercises and the card examples of the reached units. */
export function frasiLampo(stato: StatoGiochi): FraseLampo[] {
  const unita = new Set(unitaRaggiunte(stato));
  const nelleUnita = LEZIONI.filter((l) => unita.has(l.unita.id));
  const frasi = new Map<string, FraseLampo>();
  for (const l of nelleUnita) {
    for (const e of l.esercizi) {
      if (e.tipo === 'riordina' && !e.extra?.length && fraseAdatta(e.soluzione)) {
        frasi.set(normalizza(e.soluzione), { en: e.soluzione, it: e.traduzione, alternative: e.alternative ?? [] });
      }
    }
    for (const es of schedaPerId(l.schedaId)?.esempi ?? []) {
      if (fraseAdatta(es.en) && !frasi.has(normalizza(es.en))) frasi.set(normalizza(es.en), { en: es.en, it: es.it, alternative: [] });
    }
  }
  return [...frasi.values()];
}

export type Tessera = { id: number; parola: string };

/** The sentence's words shuffled (never already in order). */
export function tessereLampo(f: FraseLampo, casuale: Casuale = Math.random): Tessera[] {
  const tessere = f.en.split(' ').map((parola, id) => ({ id, parola }));
  let mescolate = mescola(tessere, casuale);
  for (let i = 0; i < 10 && mescolate.map((t) => t.parola).join(' ') === f.en; i++) mescolate = mescola(tessere, casuale);
  return mescolate;
}

/** Is the built sentence right? (Capitals and punctuation do not count: they are already on the tiles.) */
export function lampoGiusta(f: FraseLampo, parole: string[]): boolean {
  const data = normalizza(parole.join(' '));
  return [f.en, ...f.alternative].some((g) => normalizza(g) === data);
}

export const punteggioLampo = (giuste: number) => clamp(Math.round((100 * giuste) / FRASI_PER_100), 0, 100);

// ───────── Quick listening ─────────

export const DOMANDE_ASCOLTO = 8;
export type DomandaAscolto = { parola: Vocabolo; opzioni: string[]; corretta: number };

/** `n` words to listen to, each with 4 translations to choose from. */
export function giroAscolto(parole: Vocabolo[], n = DOMANDE_ASCOLTO, casuale: Casuale = Math.random): DomandaAscolto[] {
  return sceltaParole(parole, n, casuale).map((parola) => {
    const altre = sceltaParole(
      parole.filter((v) => radice(v.it) !== radice(parola.it) && v.en !== parola.en),
      3,
      casuale,
    );
    const opzioni = mescola([parola.it, ...altre.map((v) => v.it)], casuale);
    return { parola, opzioni, corretta: opzioni.indexOf(parola.it) };
  });
}

/** Right answer within 2 seconds of the voice speaking = 10; then one point less per second (minimum 5). */
export function puntiAscolto(giusta: boolean, ms: number): number {
  if (!giusta) return 0;
  return clamp(10 - Math.max(0, Math.floor((ms - 2000) / 1000) + 1), 5, 10);
}

export const punteggioAscolto = (punti: number, domande: number) => (domande ? Math.round((100 * punti) / (10 * domande)) : 0);

// ───────── Spot the mistake ─────────

export const FRASI_CACCIA = 8;
/** `errore`: the wrong word; `vale`: tapping it counts as found (it is the error, or another word to change). */
export type PezzoCaccia = { testo: string; errore: boolean; vale: boolean };

const nucleo = (parola: string) => parola.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');

/** The sentence in pieces (words), with the wrong word marked. */
export function pezziCaccia(e: ErroreDaTrovare): PezzoCaccia[] {
  return e.frase.split(' ').map((testo) => {
    const errore = nucleo(testo) === e.sbagliata;
    return { testo, errore, vale: errore || (!!e.ancheGiusta && nucleo(testo) === e.ancheGiusta) };
  });
}

/** The sentence with the right word in place of the wrong one (punctuation stays). */
export function fraseCorretta(e: ErroreDaTrovare): string {
  return e.frase
    .split(' ')
    .map((t) => (nucleo(t) === e.sbagliata ? t.replace(e.sbagliata, e.corretta) : t))
    .join(' ');
}

/** `n` sentences from the reached units. */
export function giroCaccia(stato: StatoGiochi, n = FRASI_CACCIA, casuale: Casuale = Math.random): ErroreDaTrovare[] {
  const unita = new Set(unitaRaggiunte(stato));
  return mescola(
    CACCIA.filter((e) => unita.has(e.unitaId)),
    casuale,
  ).slice(0, n);
}

export const punteggioCaccia = (trovati: number, frasi: number) => (frasi ? Math.round((100 * trovati) / frasi) : 0);

// ───────── Tongue twisters ─────────

export const SCIOGLILINGUA_PER_PARTITA = 3;

/** Three tongue twisters at the student's level (or easier). */
export function giroScioglilingua(livello: Livello, n = SCIOGLILINGUA_PER_PARTITA, casuale: Casuale = Math.random): Scioglilingua[] {
  const max = ORDINE_LIVELLI.indexOf(livello);
  return mescola(
    SCIOGLILINGUA.filter((s) => ORDINE_LIVELLI.indexOf(s.livello) <= max),
    casuale,
  ).slice(0, n);
}

/** The average of the best scores of each tongue twister in the game. */
export const punteggioScioglilingua = (migliori: number[]) => (migliori.length ? Math.round(migliori.reduce((a, b) => a + b, 0) / migliori.length) : 0);
