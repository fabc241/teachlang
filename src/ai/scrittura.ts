// Writing with the Prof's correction: the prompt, the JSON schema of the answer and the checks
// the app runs on the model's correction. No SDK dependencies: it also runs in the tests and on the Mac.
//
// How it works (why it works this way: see docs/phase-5.md):
// 1. The model rewrites the student's text correcting only the wrong words: { testoCorretto }.
//    That is what a small model does best. Explanations and advice written by it were often wrong.
// 2. The app compares the student's text with the corrected one word by word: every difference is an error.
// 3. The verified rules (src/ai/regole.ts) find the typical Italian errors even if the model
//    did not see them, and give the right explanation to those they recognise.
// 4. Only for the errors no rule knows does the model write a short explanation (second pass),
//    which the app shows as the "Prof's explanation".
// 5. Mark and advice ("to review: …" with the grammar cards) are computed by the app from the errors.

import { z } from 'zod';
import { ORDINE_LIVELLI, type Livello, type Scheda, type Traccia } from '../content/tipi';
import { estraiJson } from './json';
import { erroriDalleRegole, regolaPer, sonoSinonimi } from './regole';

/** The student can write at most this much (an A1-A2 text of 5-10 sentences). */
export const MAX_CARATTERI = 700;
export const MIN_PAROLE = 5;

const DESCRIZIONE_LIVELLO: Record<Livello, string> = {
  A1: 'principiante assoluto',
  A2: 'principiante',
  B1: 'intermedio',
  B2: 'intermedio avanzato',
  C1: 'avanzato',
  C2: 'quasi madrelingua',
};

/**
 * The correction's system prompt. It is the same for every text at the same level:
 * the model reads it once and then takes it from the cache.
 */
export function promptCorrezione(livello: Livello): string {
  return [
    'Sei il Prof, insegnante di inglese per studenti italiani. Correggi il testo in inglese scritto dallo studente.',
    `Livello dello studente: ${livello} (${DESCRIZIONE_LIVELLO[livello]}).`,
    'In "testoCorretto" riscrivi il testo cambiando SOLO le parole sbagliate. Tutto quello che è giusto resta identico: non cambiare saluti (Hello va bene), contrazioni (I\'m va bene), nomi, parole o stile.',
    'Errori tipici degli italiani da controllare: età con have (I have 20 years) invece di be; a/an; articolo con i mestieri (I am a doctor); -s alla terza persona (he likes, she doesn\'t); plurali (two books, children, people are); his/her; its/it\'s; soggetto mancante (it is); domande (Where are you from?, Can you…?); maiuscole (I, nazionalità, lingue); tempi verbali.',
    'La punteggiatura non conta. Se il testo è tutto giusto, testoCorretto è uguale al testo.',
    '',
    'Esempio.',
    'TESTO: Hi! My name is Anna and I have 20 years. I am italian. My brother is doctor and he live in Milan.',
    'RISPOSTA: {"testoCorretto":"Hi! My name is Anna and I am 20 years old. I am Italian. My brother is a doctor and he lives in Milan."}',
  ].join('\n');
}

/** The message with the student's text (and the prompt, if there is one). */
export function messaggioCorrezione(testo: string, traccia?: Pick<Traccia, 'titolo' | 'consegna'>): string {
  const righe = [];
  if (traccia) righe.push(`TRACCIA: ${traccia.titolo}. ${traccia.consegna}`);
  righe.push(`TESTO: ${testo.trim().replace(/\s+/g, ' ')}`);
  righe.push('Correggi il TESTO. Rispondi solo con il JSON.');
  return righe.join('\n');
}

/** The model's answer, checked with zod. */
export const TestoCorretto = z.object({ testoCorretto: z.string().min(1) });

/**
 * The same schema for llama.cpp (responseFormat json_schema): the model cannot write anything else.
 * The length limit stops a model that never stops writing.
 */
export const SCHEMA_CORREZIONE = {
  type: 'object',
  properties: { testoCorretto: { type: 'string', minLength: 1, maxLength: MAX_CARATTERI + 200 } },
  required: ['testoCorretto'],
  additionalProperties: false,
} as const;

/** Reads and checks the model's answer. Throws if it is invalid (the app retries once). */
export function leggiCorrezione(grezza: string): string {
  return TestoCorretto.parse(estraiJson(grezza)).testoCorretto;
}

/** The corrected text while it is still arriving (to show how far the Prof has got). */
export function testoCorrettoParziale(grezza: string): string {
  const m = /"testoCorretto"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(grezza);
  if (!m) return '';
  try {
    return JSON.parse(`"${m[1].replace(/\\$/, '')}"`) as string;
  } catch {
    return m[1];
  }
}

// ── Second pass: explanations of the errors no rule knows ──

export function promptSpiegazioni(livello: Livello): string {
  return [
    'Sei il Prof, insegnante di inglese per studenti italiani.',
    `Livello dello studente: ${livello} (${DESCRIZIONE_LIVELLO[livello]}).`,
    'Ti do un testo e alcune correzioni già fatte. Per ogni correzione scrivi in italiano una frase brevissima (massimo 15 parole) che spiega la regola.',
    'Non inventare regole. Se non sei sicuro, scrivi: "In inglese si dice così."',
    'Rispondi con {"spiegazioni": [...]}, una spiegazione per correzione, nello stesso ordine.',
  ].join('\n');
}

export function messaggioSpiegazioni(testo: string, errori: Pick<ErroreTrovato, 'originale' | 'corretto'>[]): string {
  return [
    `TESTO: ${testo.trim().replace(/\s+/g, ' ')}`,
    'CORREZIONI:',
    ...errori.map((e, i) => `${i + 1}. "${e.originale}" → "${e.corretto}"`),
  ].join('\n');
}

export const schemaSpiegazioni = (n: number) =>
  ({
    type: 'object',
    properties: { spiegazioni: { type: 'array', minItems: n, maxItems: n, items: { type: 'string', minLength: 1, maxLength: 140 } } },
    required: ['spiegazioni'],
    additionalProperties: false,
  }) as const;

export function leggiSpiegazioni(grezza: string, n: number): string[] {
  return z.object({ spiegazioni: z.array(z.string().min(1)).length(n) }).parse(estraiJson(grezza)).spiegazioni.map((s) => s.trim());
}

/** The errors waiting for the model's explanation. */
export const daSpiegare = (c: Correzione) => c.errori.filter((e) => e.fonte === 'prof' && !e.spiegazione);

// ── The app's checks on the model's correction ──

export type ErroreTrovato = {
  /** The wrong chunk, as it is in the student's text. */
  originale: string;
  corretto: string;
  spiegazione: string;
  /** Position in the student's text. */
  inizio: number;
  fine: number;
  /** The words before and after the error, to show it in context: I am ~~a~~ an engineer. */
  prima: string;
  dopo: string;
  /** The grammar card on this topic, if there is one. */
  schedaId?: string;
  /**
   * Where the explanation comes from: 'regola' = hand-written and verified (src/ai/regole.ts);
   * 'prof' = written by the model (it can be wrong: the app says so).
   */
  fonte: 'regola' | 'prof';
  /** Found only by the rules (the model had not seen it). */
  soloRegola?: boolean;
};

export type Correzione = {
  /** From 1 to 10, computed by the app from the errors per 10 words. */
  voto: number;
  errori: ErroreTrovato[];
  /** The student's text with the corrections applied. */
  testoCorretto: string;
  consiglio: string;
  /** The grammar cards to review (most useful first). */
  ripassare: string[];
  /** The Prof could not correct: there are only the errors found by the rules. */
  soloRegole: boolean;
  /** Model corrections discarded by the checks (for the test bench). */
  scartate: { originale: string; corretto: string; motivo: string }[];
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const APOSTROFI = /[‘’ʼ`´']/g;

/** Looks for `pezzo` in the text ignoring case, double spaces and apostrophe type. */
export function trovaNelTesto(testo: string, pezzo: string, da = 0): { inizio: number; fine: number } | null {
  const pulito = pezzo.trim();
  if (!pulito) return null;
  const sorgente = escapeRe(pulito).replace(/\s+/g, '\\s+').replace(APOSTROFI, "['‘’ʼ`´]");
  // Word boundaries only where the chunk starts or ends with a letter/digit.
  const prima = /^[\p{L}\p{N}]/u.test(pulito) ? '(?<![\\p{L}\\p{N}])' : '';
  const dopo = /[\p{L}\p{N}]$/u.test(pulito) ? '(?![\\p{L}\\p{N}])' : '';
  const re = new RegExp(prima + sorgente + dopo, 'giu');
  re.lastIndex = da;
  const m = re.exec(testo);
  return m ? { inizio: m.index, fine: m.index + m[0].length } : null;
}

/** The comparison that decides whether a correction really changes something: spaces, apostrophes, punctuation and contractions do not count. */
function sostanza(t: string): string {
  return t
    .replace(APOSTROFI, "'")
    .replace(/[.,!?;:…"“”«»()]/g, ' ')
    .replace(/\b(I|i)'m\b/g, '$1 am')
    .replace(/n't\b/gi, ' not')
    .replace(/'re\b/gi, ' are')
    .replace(/'ve\b/gi, ' have')
    .replace(/'ll\b/gi, ' will')
    .replace(/\b(it|he|she|that|what|there)'s\b/gi, '$1 is')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Wrong forms from the grammar cards ("I'm doctor."), so that none of them is ever accepted as right. */
function formeSbagliate(schede: Scheda[]): Set<string> {
  return new Set(schede.flatMap((s) => (s.attenzione ?? []).map((a) => sostanza(a.sbagliato))));
}

// ── Word-by-word comparison between the student's text and the model's corrected one ──

type Parola = { p: string; inizio: number; fine: number };

function parole(testo: string): Parola[] {
  return [...testo.matchAll(/[\p{L}\p{N}]+(?:['‘’ʼ\-][\p{L}\p{N}]+)*/gu)].map((m) => ({
    p: m[0].replace(APOSTROFI, "'"),
    inizio: m.index ?? 0,
    fine: (m.index ?? 0) + m[0].length,
  }));
}

/** A change: the student's words [i0, i1) become words [j0, j1) of the corrected text. */
type Blocco = { i0: number; i1: number; j0: number; j1: number };

/** The differing parts between the two word lists (alignment with the longest common subsequence). */
function blocchiDiversi(a: Parola[], b: Parola[]): Blocco[] {
  const n = a.length;
  const m = b.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = a[i].p === b[j].p ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const blocchi: Blocco[] = [];
  let i = 0;
  let j = 0;
  let aperto: Blocco | null = null;
  const chiudi = () => {
    if (aperto) blocchi.push({ ...aperto, i1: i, j1: j });
    aperto = null;
  };
  while (i < n || j < m) {
    if (i < n && j < m && a[i].p === b[j].p) {
      chiudi();
      i++;
      j++;
      continue;
    }
    aperto ??= { i0: i, i1: i, j0: j, j1: j };
    if (j < m && (i >= n || lcs[i][j + 1] >= lcs[i + 1][j])) j++;
    else i++;
  }
  chiudi();
  return blocchi;
}

/**
 * An added or removed word is shown together with a neighbouring word: "doctor" → "a doctor",
 * "am agree" → "agree". The word after is taken, or the one before if the sentence ends there.
 */
function ancora(b: Blocco, a: Parola[], testo: string): Blocco {
  if (b.i0 < b.i1 && b.j0 < b.j1) return b;
  const finisceFrase = b.i0 > 0 && /[.!?,;:]/.test(testo.slice(a[b.i0 - 1].fine, b.i0 < a.length ? a[b.i0].inizio : testo.length));
  if (b.i0 < a.length && (b.i0 === 0 || !finisceFrase)) return { ...b, i1: b.i1 + 1, j1: b.j1 + 1 };
  if (b.i0 > 0) return { ...b, i0: b.i0 - 1, j0: b.j0 - 1 };
  return b;
}

/** The grammar cards useful for the student: up to one level above theirs. */
export const schedeFinoA = (schede: Scheda[], livello: Livello) => schede.filter((s) => ORDINE_LIVELLI.indexOf(s.livello) <= ORDINE_LIVELLI.indexOf(livello) + 1);

const sovrappone = (a: { inizio: number; fine: number }, b: { inizio: number; fine: number }) => a.inizio < b.fine && b.inizio < a.fine;

/** The word after `fine`, in the same sentence. */
function parolaDopo(testo: string, fine: number): string {
  const m = /^[^\p{L}\p{N}.!?]*([\p{L}\p{N}'’]+)/u.exec(testo.slice(fine));
  return m && !/[.!?]/.test(testo.slice(fine, fine + m[0].length - m[1].length)) ? m[1] : '';
}

/** The (at most) two words before `inizio`, in the same sentence. */
function parolePrima(testo: string, inizio: number): string {
  const frase = testo.slice(0, inizio).split(/[.!?]\s/).pop() ?? '';
  const m = /(?:\S+\s+){0,2}$/.exec(frase);
  return (m?.[0] ?? '').trimStart();
}

/** Less than half of the student's words remain: the model's "corrected text" is not a correction but a rewrite. */
const riscritto = (a: Parola[], blocchi: Blocco[]) => a.length - blocchi.reduce((t, b) => t + (b.i1 - b.i0), 0) < a.length / 2;

const stessaFrase = (testo: string, da: number, a: number) => !/[.!?]/.test(testo.slice(da, a));

/**
 * Moved words: a word removed at one point and put back a little further on in the same sentence
 * ("Where you are from" → "Where are you from") becomes a single error.
 */
function unisciSpostamenti(blocchi: Blocco[], a: Parola[], b: Parola[], testo: string): Blocco[] {
  const fuori = [...blocchi];
  for (let x = 0; x < fuori.length; x++) {
    for (let y = x + 1; y < fuori.length; y++) {
      const [p, q] = [fuori[x], fuori[y]];
      const tolte = a.slice(p.i0, p.i1).map((w) => w.p.toLowerCase()).join(' ');
      const messe = b.slice(q.j0, q.j1).map((w) => w.p.toLowerCase()).join(' ');
      const tolte2 = a.slice(q.i0, q.i1).map((w) => w.p.toLowerCase()).join(' ');
      const messe2 = b.slice(p.j0, p.j1).map((w) => w.p.toLowerCase()).join(' ');
      const spostata = (p.j0 === p.j1 && q.i0 === q.i1 && tolte === messe) || (p.i0 === p.i1 && q.j0 === q.j1 && messe2 === tolte2);
      const pos = (i: number) => (i < a.length ? a[i].inizio : testo.length);
      if (spostata && stessaFrase(testo, pos(p.i0), pos(Math.max(q.i0, q.i1 - 1)))) {
        fuori.splice(y, 1);
        fuori[x] = { i0: p.i0, i1: Math.max(p.i1, q.i1), j0: p.j0, j1: Math.max(p.j1, q.j1) };
        break;
      }
    }
  }
  return fuori;
}

const nuovoErrore = (testo: string, inizio: number, fine: number, corretto: string): Omit<ErroreTrovato, 'spiegazione' | 'fonte'> => ({
  originale: testo.slice(inizio, fine),
  corretto,
  inizio,
  fine,
  prima: parolePrima(testo, inizio),
  dopo: parolaDopo(testo, fine),
});

/**
 * From the model's answer to the correction to show.
 * 1. The errors are the differences between the student's text and the model's corrected text
 *    (word-by-word comparison). `testoCorretto` null = the model did not answer: rules only.
 * 2. Corrections that change nothing (punctuation, contractions), those between two forms that are
 *    both correct (cook/chef) and those towards a form the cards mark as wrong are discarded.
 * 3. The verified rules (src/ai/regole.ts) find the typical errors even if the model did not see them,
 *    and give the right explanation to the corrections they recognise.
 * 4. Corrected text, mark and advice are built by the app.
 */
export function controllaCorrezione(testo: string, testoCorretto: string | null, schede: Scheda[], livello: Livello): Correzione {
  const sbagliate = formeSbagliate(schede);
  const utili = new Set(schedeFinoA(schede, livello).map((s) => s.id));
  const scartate: Correzione['scartate'] = [];
  const errori: ErroreTrovato[] = [];
  let soloRegole = testoCorretto === null;
  /** The rule that explains a model correction: if the same rule finds the error, it is already corrected. */
  const regolaDelModello = new Map<ErroreTrovato, string>();

  const a = parole(testo);
  if (testoCorretto !== null) {
    const b = parole(testoCorretto);
    const blocchi = unisciSpostamenti(blocchiDiversi(a, b), a, b, testo).map((x) => ancora(x, a, testo));
    if (riscritto(a, blocchi)) {
      // The model rewrote the text instead of correcting it: only the rules are kept.
      scartate.push({ originale: testo, corretto: testoCorretto, motivo: 'testo corretto troppo diverso' });
      soloRegole = true;
    } else {
      for (const x of blocchi) {
        if (x.i0 >= x.i1) continue;
        const inizio = a[x.i0].inizio;
        const fine = a[x.i1 - 1].fine;
        const originale = testo.slice(inizio, fine);
        const corretto = x.j0 < x.j1 ? testoCorretto.slice(b[x.j0].inizio, b[x.j1 - 1].fine) : '';
        const scarta = (motivo: string) => scartate.push({ originale, corretto, motivo });
        if (sostanza(originale) === sostanza(corretto)) scarta('non cambia niente');
        else if (sonoSinonimi(originale, corretto)) scarta('giusto anche prima (sinonimo)');
        else if (sbagliate.has(sostanza(corretto))) scarta('forma sbagliata secondo le schede');
        else if (errori.some((e) => sovrappone(e, { inizio, fine }))) scarta('ripetuto');
        else {
          const e = nuovoErrore(testo, inizio, fine, corretto);
          const regola = regolaPer(originale, corretto, e.prima, e.dopo);
          const nuovo: ErroreTrovato = {
            ...e,
            ...(regola ? { spiegazione: regola.spiegazione, schedaId: regola.schedaId, fonte: 'regola' as const } : { spiegazione: '', fonte: 'prof' as const }),
          };
          errori.push(nuovo);
          if (regola) regolaDelModello.set(nuovo, regola.id);
        }
      }
    }
  }

  // The typical errors found by the rules (verified). If the model corrected a larger chunk
  // at the same spot (e.g. the whole question), its correction stays with the verified explanation;
  // otherwise the rule wins.
  for (const r of erroriDalleRegole(testo)) {
    const stessoPunto = errori.filter((x) => sovrappone(x, r));
    // The model already corrected the same error another way, in the same sentence
    // ("If I saw him, I would tell him" instead of "…I will tell him"): two corrections together would be wrong.
    const giaCorretto = [...regolaDelModello].some(
      ([x, id]) => id === r.regola.id && !sovrappone(x, r) && stessaFrase(testo, Math.min(x.inizio, r.inizio), Math.max(x.fine, r.fine)),
    );
    if (giaCorretto) continue;
    const piuGrande = stessoPunto.find((x) => x.fine - x.inizio > r.fine - r.inizio);
    if (piuGrande) {
      if (piuGrande.fonte === 'prof') Object.assign(piuGrande, { spiegazione: r.regola.spiegazione, schedaId: r.regola.schedaId, fonte: 'regola' });
      continue;
    }
    for (const d of stessoPunto) errori.splice(errori.indexOf(d), 1);
    // A chunk the model changed right next to it, already included in the rule's correction
    // (e.g. "I have 19 years and" → "I am 19 years old old"): it was the same error, it is removed.
    const pulita = (x: string) => x.toLowerCase().replace(/[^a-z'’\s-]/g, '').split(/\s+/).filter(Boolean);
    const paroleRegola = new Set(pulita(r.corretto));
    for (const d of errori.filter((x) => x.fonte === 'prof' && (Math.abs(x.inizio - r.fine) <= 2 || Math.abs(r.inizio - x.fine) <= 2))) {
      // The words the model added there (e.g. "and" → "old and": it added "old").
      const prima = new Set(pulita(d.originale));
      const aggiunte = pulita(d.corretto).filter((p) => !prima.has(p));
      if (aggiunte.length && aggiunte.every((p) => paroleRegola.has(p))) errori.splice(errori.indexOf(d), 1);
    }
    errori.push({
      ...nuovoErrore(testo, r.inizio, r.fine, r.corretto),
      spiegazione: r.regola.spiegazione,
      schedaId: r.regola.schedaId,
      fonte: 'regola',
      soloRegola: stessoPunto.length === 0,
    });
  }
  errori.sort((x, y) => x.inizio - y.inizio);
  // The grammar card is suggested only if it is at the student's level (or the next one).
  for (const e of errori) if (e.schedaId && !utili.has(e.schedaId)) delete e.schedaId;

  const ripassare = schedeDaRipassare(errori);
  return {
    voto: votoDaErrori(errori.length, contaParole(testo)),
    errori,
    testoCorretto: applicaCorrezioni(testo, errori),
    consiglio: consiglioDaErrori(errori, ripassare, schede, contaParole(testo)),
    ripassare,
    soloRegole,
    scartate,
  };
}

/** The grammar cards of the errors, most frequent first. */
function schedeDaRipassare(errori: ErroreTrovato[]): string[] {
  const conta = new Map<string, number>();
  for (const e of errori) if (e.schedaId) conta.set(e.schedaId, (conta.get(e.schedaId) ?? 0) + 1);
  return [...conta.entries()].sort((x, y) => y[1] - x[1]).map(([id]) => id).slice(0, 3);
}

/** The advice, built by the app: no model sentences (it often quoted errors that were not there). */
export function consiglioDaErrori(errori: ErroreTrovato[], ripassare: string[], schede: Scheda[], parole: number): string {
  if (errori.length === 0) {
    return parole < 25
      ? 'Nessun errore: ottimo lavoro! La prossima volta prova a scrivere qualche frase in più.'
      : 'Nessun errore: ottimo lavoro!';
  }
  const titoli = ripassare.map((id) => schede.find((s) => s.id === id)?.titolo).filter(Boolean);
  if (titoli.length) return `Da ripassare: ${titoli.join('; ')}. Poi riscrivi il testo e fallo correggere di nuovo.`;
  return 'Rileggi le correzioni, poi riscrivi il testo e fallo correggere di nuovo.';
}

export const contaParole = (t: string) => t.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;

/**
 * The mark, from the errors per 10 words: no errors 10; one error in 20 words 8;
 * two errors in 20 words 7; four errors in 20 words 5. Never below 3.
 */
export function votoDaErrori(errori: number, parole: number): number {
  if (errori === 0) return 10;
  const ogni10 = (errori * 10) / Math.max(parole, 10);
  return Math.max(3, Math.min(9, Math.round(9 - ogni10 * 2)));
}

/** The text with the corrections in place of the errors. */
export function applicaCorrezioni(testo: string, errori: Pick<ErroreTrovato, 'inizio' | 'fine' | 'corretto'>[]): string {
  let fuori = '';
  let i = 0;
  for (const e of [...errori].sort((a, b) => a.inizio - b.inizio)) {
    if (e.inizio < i) continue;
    fuori += testo.slice(i, e.inizio) + e.corretto;
    i = e.fine;
  }
  return fuori + testo.slice(i);
}

/** The student's text in pieces: the correct ones and those with an error (index into `errori`). */
export function pezziCorretti(testo: string, errori: Pick<ErroreTrovato, 'inizio' | 'fine'>[]): { testo: string; errore?: number }[] {
  const pezzi: { testo: string; errore?: number }[] = [];
  let i = 0;
  errori.forEach((e, n) => {
    if (e.inizio < i) return;
    if (e.inizio > i) pezzi.push({ testo: testo.slice(i, e.inizio) });
    pezzi.push({ testo: testo.slice(e.inizio, e.fine), errore: n });
    i = e.fine;
  });
  if (i < testo.length) pezzi.push({ testo: testo.slice(i) });
  return pezzi;
}

/** Whether the text can be sent to the Prof: enough words, and in English (not Italian). */
export function testoValido(testo: string): 'corto' | 'italiano' | 'ok' {
  if (contaParole(testo) < MIN_PAROLE) return 'corto';
  const parole = testo.toLowerCase().match(/\p{L}+/gu) ?? [];
  const italiane = parole.filter((p) => PAROLE_ITALIANE.has(p)).length;
  return italiane / parole.length > 0.25 ? 'italiano' : 'ok';
}

const PAROLE_ITALIANE = new Set([
  'il', 'lo', 'la', 'gli', 'le', 'di', 'del', 'della', 'che', 'e', 'è', 'sono', 'ho', 'mi', 'chiamo', 'non', 'per',
  'con', 'una', 'uno', 'mio', 'mia', 'anni', 'sei', 'ciao', 'io', 'tu', 'lui', 'lei', 'noi', 'voi', 'loro', 'ma', 'anche',
]);
