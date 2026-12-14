// Speaking score: compares the expected sentence with what Whisper heard, word by word.
// Pure logic (no SDK or React), used by the "Read aloud" and "Answer aloud" exercises.
//
// How it works:
// 1. Both sentences become lists of "normal" words: lowercase, no punctuation, contractions expanded
//    (I'm = I am), numbers in words (Whisper writes "25", the sentence says "twenty-five").
// 2. They are aligned with Levenshtein distance over words: each expected word comes out right,
//    almost right (similar word, or heard with low confidence), wrong (another word) or missing.
//    Extra words said by the student do not cost points.
// 3. The score is the percentage of right words (the "almost" ones count half).
//
// In the accepted answers of "Answer aloud", * matches any word (from 1 to 4): "My name is *";
// # matches a number: "He's # years old".

import { distanza, normalizza } from '../engine/check';

export type StatoParola = 'giusta' | 'quasi' | 'sbagliata' | 'mancante';

/** A word of the sentence to show, coloured according to how it was said. */
export type ParolaValutata = {
  /** How it is written in the sentence (with capitals and punctuation). */
  testo: string;
  stato: StatoParola;
  /** What Whisper heard in its place, if different. */
  sentita?: string;
  /** Only punctuation or symbols: it does not count. */
  segno?: boolean;
};

export type Punteggio = {
  /** Da 0 a 100. */
  punteggio: number;
  parole: ParolaValutata[];
  /** Whisper's transcription, cleaned up. */
  sentito: string;
  /** The expected words counted (without punctuation). */
  totale: number;
};

/** A word heard by Whisper, with its confidence (0–1) if the SDK provides it. */
export type ParolaSentita = { testo: string; probabilita?: number };
export type Sentito = { testo: string; parole?: ParolaSentita[] };

/** From this score upward the exercise is right. */
export const SOGLIA_GIUSTO = 85;
/** Below this Whisper confidence a right word becomes "almost": maybe it was not clear. */
export const SICUREZZA_MINIMA = 0.35;
/** How many words a * can stand for in the accepted answers. */
const MAX_JOLLY = 4;
/** * = any word (a name), # = a number ("He's # years old"). */
export const JOLLY = '*';
export const JOLLY_NUMERO = '#';

// ───────── Normalisation ─────────

const UNITA = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DECINE = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const PAROLE_NUMERO = new Set([...UNITA, ...DECINE.filter(Boolean), 'hundred', 'thousand', 'oh']);

function sotto100(n: number): string {
  if (n < 20) return UNITA[n];
  return DECINE[Math.floor(n / 10)] + (n % 10 ? ` ${UNITA[n % 10]}` : '');
}

/** A number in words, as an English speaker says it: 25 → "twenty five", 1990 → "nineteen ninety". */
export function numeroInLettere(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 9999) return String(n);
  if (n < 100) return sotto100(n);
  // Years are read in pairs: 1990 → nineteen ninety; 2025 → twenty twenty five (but 2005 → two thousand five).
  if (n >= 1100 && n < 2100 && n % 100 !== 0 && !(n >= 2000 && n < 2010)) {
    const resto = n % 100;
    return `${sotto100(Math.floor(n / 100))} ${resto < 10 ? `oh ${UNITA[resto]}` : sotto100(resto)}`;
  }
  const parti: string[] = [];
  if (n >= 1000) parti.push(`${UNITA[Math.floor(n / 1000)]} thousand`);
  const centinaia = Math.floor((n % 1000) / 100);
  if (centinaia) parti.push(`${UNITA[centinaia]} hundred`);
  if (n % 100) parti.push(sotto100(n % 100));
  return parti.join(' ');
}

const CONTRAZIONI: Record<string, string> = {
  "i'm": 'i am',
  "can't": 'can not',
  cannot: 'can not',
  "won't": 'will not',
  "shan't": 'shall not',
  "let's": 'let us',
  "ain't": 'is not',
};
/** After these, 's means is/has; after a noun it is a possessive ("Anna's"). */
const PRONOMI_S = new Set(['he', 'she', 'it', 'that', 'what', 'where', 'who', 'there', 'here', 'how', 'this', 'when', 'why']);
/** Different spellings of the same word: Whisper picks one. */
const SINONIMI: Record<string, string> = { okay: 'ok', mister: 'mr', missus: 'mrs', grey: 'gray', colour: 'color', favourite: 'favorite', mum: 'mom', mummy: 'mommy', theatre: 'theater', centre: 'center' };

function sciogli(parola: string): string {
  if (CONTRAZIONI[parola]) return CONTRAZIONI[parola];
  const nt = parola.match(/^([a-z]+)n't$/);
  if (nt) return `${nt[1]} not`;
  const m = parola.match(/^([a-z]+)'(re|ve|ll|d|s|m)$/);
  if (!m) return parola.replace(/'/g, '');
  const [, base, fine] = m;
  switch (fine) {
    case 're':
      return `${base} are`;
    case 've':
      return `${base} have`;
    case 'll':
      return `${base} will`;
    case 'd':
      return `${base} would`;
    case 'm':
      return `${base} am`;
    case 's':
      return PRONOMI_S.has(base) ? `${base} is` : `${base}s`;
  }
  return parola;
}

/** The "normal" words of a piece of text (one written word can become more than one: I'm → i am). */
export function paroleNormali(testo: string): string[] {
  const pulito = normalizza(testo.replace(/(\d),(\d{3})/g, '$1$2'));
  return pulito
    .split(' ')
    .filter(Boolean)
    .flatMap((p) => {
      const numero = p.match(/^(\d+)(st|nd|rd|th)?$/);
      if (numero && !numero[2]) return numeroInLettere(Number(numero[1])).split(' ');
      return sciogli(p).split(' ');
    })
    .map((p) => SINONIMI[p] ?? p)
    .filter(Boolean);
}

/** Removes Whisper's notes such as [BLANK_AUDIO], (music), *coughs* from the transcription. */
export function pulisciTrascrizione(testo: string): string {
  return testo
    .replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|<\|[^|]*\|>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The words heard with their confidence. Whisper tokens are pieces of words: a token that
 * starts with a space opens a new word; a word's confidence is that of its most
 * uncertain piece.
 */
export function paroleDaToken(token: { text: string; probability: number }[]): ParolaSentita[] {
  const parole: ParolaSentita[] = [];
  for (const t of token) {
    if (/^\s*(\[|<\|)/.test(t.text)) continue; // special tokens ([_BEG_], <|endoftext|>…)
    const nuova = /^\s/.test(t.text) || parole.length === 0;
    if (nuova) parole.push({ testo: t.text.trim(), probabilita: t.probability });
    else {
      const ultima = parole[parole.length - 1];
      ultima.testo += t.text;
      ultima.probabilita = Math.min(ultima.probabilita ?? 1, t.probability);
    }
  }
  return parole.filter((p) => p.testo);
}

// ───────── Alignment ─────────

type Attesa = { parola: string; indice: number; jolly: false | 'parola' | 'numero' };
/** `grezza`: the word as Whisper wrote it (to show it), `n`: which written word it belongs to. */
type Udita = { parola: string; probabilita: number; grezza: string; n: number };

/** Two similar words: probably the same one mispronounced (book/books, three/tree). */
export function simili(a: string, b: string): boolean {
  if (a === b) return true;
  const corta = Math.min(a.length, b.length);
  if (corta < 3) return false; // a/an, is/his, he/she: different words, not mispronunciations
  if (a.replace(/e?s$/, '') === b.replace(/e?s$/, '')) return true;
  return distanza(a, b) <= (corta >= 6 ? 2 : 1);
}

type Passo = { tipo: 'uguale' | 'simile' | 'diversa' | 'mancante' | 'extra' | 'jolly'; i: number; j: number; n?: number };

/**
 * Aligns the expected words with the heard ones (Levenshtein over words). A wildcard (*) swallows
 * from 1 to MAX_JOLLY heard words at no cost. Extra heard words cost little: they are not pronunciation
 * errors but they help avoid misaligning the rest.
 */
function allinea(attese: Attesa[], udite: Udita[]): Passo[] {
  const N = attese.length;
  const M = udite.length;
  const INSERIMENTO = 0.6;
  const costo: number[][] = Array.from({ length: N + 1 }, () => Array(M + 1).fill(Infinity));
  const da: (Passo | null)[][] = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null));
  costo[0][0] = 0;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= M; j++) {
      const c = costo[i][j];
      if (c === Infinity) continue;
      const prova = (ni: number, nj: number, aggiunta: number, passo: Passo) => {
        if (c + aggiunta < costo[ni][nj]) {
          costo[ni][nj] = c + aggiunta;
          da[ni][nj] = passo;
        }
      };
      if (j < M) prova(i, j + 1, INSERIMENTO, { tipo: 'extra', i, j });
      if (i < N) {
        const a = attese[i];
        prova(i + 1, j, 1, { tipo: 'mancante', i, j });
        if (a.jolly) {
          for (let n = 1; n <= MAX_JOLLY && j + n <= M; n++) {
            if (a.jolly === 'numero' && !PAROLE_NUMERO.has(udite[j + n - 1].parola)) break;
            prova(i + 1, j + n, 0, { tipo: 'jolly', i, j, n });
          }
        } else if (j < M) {
          const u = udite[j].parola;
          if (u === a.parola) prova(i + 1, j + 1, 0, { tipo: 'uguale', i, j });
          else if (simili(a.parola, u)) prova(i + 1, j + 1, 0.5, { tipo: 'simile', i, j });
          else prova(i + 1, j + 1, 1, { tipo: 'diversa', i, j });
        }
      }
    }
  }
  const passi: Passo[] = [];
  let i = N;
  let j = M;
  while (i > 0 || j > 0) {
    const p = da[i][j];
    if (!p) break;
    passi.push(p);
    i = p.i;
    j = p.j;
  }
  return passi.reverse();
}

// ───────── Score ─────────

/** The state of a written word made of several normal words (I'm = i + am). */
function statoComplessivo(stati: StatoParola[]): StatoParola {
  if (stati.every((s) => s === 'giusta')) return 'giusta';
  if (stati.every((s) => s === 'mancante' || s === 'sbagliata')) return stati.includes('sbagliata') ? 'sbagliata' : 'mancante';
  return 'quasi';
}

/** The words heard, from the transcription or (better) from the tokens with confidence. */
function udite(sentito: Sentito): Udita[] {
  const sorgente: ParolaSentita[] = sentito.parole?.length ? sentito.parole : [{ testo: sentito.testo }];
  const grezze = sorgente.flatMap((p) =>
    pulisciTrascrizione(p.testo)
      .split(' ')
      .filter(Boolean)
      .map((testo) => ({ testo, probabilita: p.probabilita ?? 1 })),
  );
  return grezze.flatMap((g, n) =>
    paroleNormali(g.testo).map((parola) => ({ parola, probabilita: g.probabilita, grezza: g.testo.replace(/[.,!?;:"]+$/g, ''), n })),
  );
}

/**
 * Compound words are written in several ways: "mouth-watering" / "mouthwatering", "e-mail" / "email",
 * "every day" / "everyday". Whisper picks one: if the heard one is the other, it is rewritten as
 * in the expected sentence (it sounds the same, so it is not an error).
 */
function adattaComposti(attese: Attesa[], lista: Udita[]): Udita[] {
  const attesePiene = new Set(attese.filter((a) => !a.jolly).map((a) => a.parola));
  const sentitePiene = new Set(lista.map((u) => u.parola));
  const divise = new Map<string, string[]>();
  attese.forEach((a, k) => {
    for (const n of [2, 3]) {
      const gruppo = attese.slice(k, k + n);
      if (gruppo.length === n && !gruppo.some((g) => g.jolly)) {
        const chiave = gruppo.map((g) => g.parola).join('');
        if (!divise.has(chiave)) divise.set(chiave, gruppo.map((g) => g.parola));
      }
    }
  });
  const risultato: Udita[] = [];
  for (let j = 0; j < lista.length; j++) {
    const u = lista[j];
    // One heard word in place of two or three expected ones ("mouthwatering" for "mouth-watering").
    const parti = attesePiene.has(u.parola) ? undefined : divise.get(u.parola);
    if (parti) {
      risultato.push(...parti.map((parola) => ({ ...u, parola })));
      continue;
    }
    // Two or three heard words in place of one expected ("e mail" for "email").
    const n = [3, 2].find((m) => {
      const gruppo = lista.slice(j, j + m);
      const parola = gruppo.map((g) => g.parola).join('');
      return gruppo.length === m && attesePiene.has(parola) && !sentitePiene.has(parola) && gruppo.some((g) => !attesePiene.has(g.parola));
    });
    if (n) {
      const gruppo = lista.slice(j, j + n);
      risultato.push({
        parola: gruppo.map((g) => g.parola).join(''),
        probabilita: Math.min(...gruppo.map((g) => g.probabilita)),
        grezza: gruppo.map((g) => g.grezza).join(' '),
        n: u.n,
      });
      j += n - 1;
      continue;
    }
    risultato.push(u);
  }
  return risultato;
}

/**
 * Scores what was said against an expected sentence.
 * @param attesa the sentence as shown; it may contain * (any word) in free answers.
 */
export function valutaParlato(attesa: string, sentito: Sentito): Punteggio {
  const pezzi = attesa.split(/\s+/).filter(Boolean);
  const attese: Attesa[] = [];
  pezzi.forEach((pezzo, indice) => {
    const segnaposto = pezzo.replace(/[.,!?;:]+$/, '');
    if (segnaposto === JOLLY) attese.push({ parola: JOLLY, indice, jolly: 'parola' });
    else if (segnaposto === JOLLY_NUMERO) attese.push({ parola: JOLLY_NUMERO, indice, jolly: 'numero' });
    else for (const parola of paroleNormali(pezzo)) attese.push({ parola, indice, jolly: false });
  });
  const lista = adattaComposti(attese, udite(sentito));
  const stati: StatoParola[][] = pezzi.map(() => []);
  const sentite: string[][] = pezzi.map(() => []);
  let giuste = 0;
  for (const p of allinea(attese, lista)) {
    if (p.tipo === 'extra') continue;
    const a = attese[p.i];
    let stato: StatoParola;
    switch (p.tipo) {
      case 'uguale':
        stato = lista[p.j].probabilita < SICUREZZA_MINIMA ? 'quasi' : 'giusta';
        break;
      case 'jolly':
        stato = 'giusta';
        // The words said as Whisper wrote them ("Sarah", not "sarah"); a word split
        // in two (I'm = i + am) is shown only once.
        for (let k = p.j; k < p.j + (p.n ?? 1); k++) if (k === p.j || lista[k].n !== lista[k - 1].n) sentite[a.indice].push(lista[k].grezza);
        break;
      case 'simile':
        stato = 'quasi';
        sentite[a.indice].push(lista[p.j].parola);
        break;
      case 'diversa':
        stato = 'sbagliata';
        sentite[a.indice].push(lista[p.j].parola);
        break;
      default:
        stato = 'mancante';
    }
    stati[a.indice].push(stato);
    giuste += stato === 'giusta' ? 1 : stato === 'quasi' ? 0.5 : 0;
  }
  const parole: ParolaValutata[] = pezzi.map((pezzo, k) => {
    const contate = stati[k];
    const jolly = attese.some((a) => a.indice === k && a.jolly);
    if (contate.length === 0) return { testo: pezzo, stato: 'giusta', segno: true };
    const stato = statoComplessivo(contate);
    // In place of the * what the student said is shown ("My name is Sarah").
    const testo = jolly ? pezzo.replace(/^[*#]/, sentite[k].length ? sentite[k].join(' ') : '…') : pezzo;
    return { testo, stato, ...(!jolly && stato !== 'giusta' && sentite[k].length > 0 && { sentita: sentite[k].join(' ') }) };
  });
  const totale = attese.length;
  return {
    punteggio: totale ? Math.round((giuste / totale) * 100) : 0,
    parole,
    sentito: pulisciTrascrizione(sentito.testo),
    totale,
  };
}

/** For free answers: the accepted answer closest to what was said. */
export function valutaRisposta(accettate: string[], sentito: Sentito): Punteggio & { risposta: string } {
  let migliore: (Punteggio & { risposta: string }) | null = null;
  for (const risposta of accettate) {
    const p = valutaParlato(risposta, sentito);
    if (!migliore || p.punteggio > migliore.punteggio) migliore = { ...p, risposta };
  }
  return migliore ?? { ...valutaParlato('', sentito), risposta: '' };
}

/** Whisper heard no words (silence, noise, covered microphone). */
export const nienteSentito = (sentito: Sentito) => paroleNormali(pulisciTrascrizione(sentito.testo)).length === 0;

/** The sentence with the words as they should be shown, for screen readers. */
export const fraseValutata = (p: Punteggio) => p.parole.map((x) => x.testo).join(' ');
