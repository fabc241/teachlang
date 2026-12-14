// Checking the answers written by the student.
// Tolerant of capitals, accents, punctuation, spaces and contractions (I'm = I am);
// it accepts a small typo in long words ("almost right"),
// but never in the grammar words that are the very point of the exercise (a/an, is/his…).

import type { Punteggio } from '../ai/scoring';

export type Esito = {
  corretto: boolean;
  /** Right, but with a typo: we show the exact spelling. */
  quasi: boolean;
  /** The reference answer to show the student. */
  atteso: string;
  /** Speaking exercises: the score and how each word was said. */
  parlato?: Punteggio;
  /** Wrong for the app, but the student counted it as right (see accettataDalloStudente). */
  tua?: boolean;
};

export function normalizza(testo: string): string {
  return testo
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // accents
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'") // typographic apostrophes
    .replace(/[“”«»]/g, '"')
    .replace(/[-–—/]/g, ' ')
    .replace(/[.,!?;:"()¡¿…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Contractions → full forms. Some are ambiguous (he's = he is / he has): we give all readings.
const NEGAZIONI: Record<string, string[]> = {
  "isn't": ['is not'],
  "aren't": ['are not'],
  "wasn't": ['was not'],
  "weren't": ['were not'],
  "don't": ['do not'],
  "doesn't": ['does not'],
  "didn't": ['did not'],
  "haven't": ['have not'],
  "hasn't": ['has not'],
  "hadn't": ['had not'],
  "won't": ['will not'],
  "can't": ['cannot'],
  "couldn't": ['could not'],
  "shouldn't": ['should not'],
  "wouldn't": ['would not'],
  "mustn't": ['must not'],
  "let's": ['let us'],
  "i'm": ['i am'],
};
const PRONOMI_S = new Set(['he', 'she', 'it', 'that', 'what', 'where', 'who', 'there', 'here', 'how', 'this']);

function espandiParola(parola: string): string[] {
  if (NEGAZIONI[parola]) return NEGAZIONI[parola];
  const m = parola.match(/^([a-z]+)'(re|ve|ll|d|s)$/);
  if (!m) return [parola];
  const [, base, fine] = m;
  switch (fine) {
    case 're':
      return [`${base} are`];
    case 've':
      return [`${base} have`];
    case 'll':
      return [`${base} will`];
    case 'd':
      return [`${base} would`, `${base} had`];
    case 's':
      // Only after pronouns: "Anna's" stays a possessive.
      return PRONOMI_S.has(base) ? [`${base} is`, `${base} has`] : [parola];
  }
  return [parola];
}

/** All possible readings of a sentence, with contractions expanded. */
export function varianti(testo: string): string[] {
  const parole = normalizza(testo).split(' ').filter(Boolean);
  let frasi: string[] = [''];
  for (const p of parole) {
    const opzioni = espandiParola(p);
    const prossime: string[] = [];
    for (const f of frasi) for (const o of opzioni) prossime.push(f ? `${f} ${o}` : o);
    frasi = prossime.slice(0, 64); // safety limit
  }
  return [...new Set(frasi.map((f) => f.replace(/\bcan not\b/g, 'cannot')))];
}

// Pairs where one letter changes the grammatical meaning: never "almost right".
const PAROLE_GRAMMATICALI = new Set([
  'a', 'an', 'the', 'is', 'his', 'its', "it's", 'are', 'our', 'were', 'where', 'was', 'has', 'have',
  'this', 'these', 'that', 'than', 'then', 'there', 'their', 'they', 'them', 'he', 'she', 'her', 'here',
  'my', 'me', 'we', 'you', 'your', 'am', 'i', 'no', 'not', 'now', 'on', 'in', 'at', 'of', 'off', 'to', 'too', 'two',
  'man', 'men', 'woman', 'women', 'who', 'how', 'whose',
]);

/**
 * The student says their answer was right (only where the app allows it, such as translations
 * written by the Prof): the exercise counts as right, and the expected sentence is still shown.
 */
export const accettataDalloStudente = (e: Esito): Esito => ({ ...e, corretto: true, quasi: false, tua: true });

/** Damerau-Levenshtein distance ("optimal string alignment" version). */
export function distanza(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Removes the plural ending: "boxes" and "boxs" both become "box". */
const senzaPlurale = (p: string) => p.replace(/e?s$/, '');

/** x is the word written by the student, y the expected one. */
function erroreDiBattitura(x: string, y: string): boolean {
  if (PAROLE_GRAMMATICALI.has(x)) return false; // they wrote another real word (a/an, is/his…)
  if (senzaPlurale(x) === senzaPlurale(y)) return false; // wrong plural (boxs, womens)
  return Math.min(x.length, y.length) >= 3 && distanza(x, y) === 1;
}

function quasiUguale(risposta: string, attesa: string): boolean {
  const r = risposta.split(' ');
  const a = attesa.split(' ');
  if (r.length !== a.length) return false;
  const diverse = r.map((p, i) => [p, a[i]] as const).filter(([x, y]) => x !== y);
  return diverse.length === 1 && erroreDiBattitura(diverse[0][0], diverse[0][1]);
}

/**
 * @param tolleraBattitura false in exercises where the word to write is the very
 *   topic of the lesson (complete the sentence): there every letter counts.
 */
export function verifica(risposta: string, accettate: string[], tolleraBattitura = true): Esito {
  const normale = normalizza(risposta);
  if (!normale) return { corretto: false, quasi: false, atteso: accettate[0] ?? '' };
  const dalloStudente = varianti(risposta);
  for (const giusta of accettate) {
    const buone = varianti(giusta);
    if (dalloStudente.some((v) => buone.includes(v))) return { corretto: true, quasi: false, atteso: giusta };
  }
  if (tolleraBattitura) {
    for (const giusta of accettate) {
      const buone = varianti(giusta);
      if (dalloStudente.some((v) => buone.some((b) => quasiUguale(v, b)))) return { corretto: true, quasi: true, atteso: giusta };
    }
  }
  // Wrong: we show the solution closest to what the student wrote.
  const vicina = [...accettate].sort((a, b) => distanza(normale, normalizza(a)) - distanza(normale, normalizza(b)))[0] ?? '';
  return { corretto: false, quasi: false, atteso: vicina };
}

/** For "complete the sentence": accepts the missing word or the whole sentence. */
export function accettateCompleta(frase: string, risposte: string[]): string[] {
  return [...risposte, ...risposte.map((r) => frase.replace('___', r))];
}
