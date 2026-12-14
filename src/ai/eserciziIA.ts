// "New exercises (AI)": new exercises on the topics of a Course unit.
// No SDK dependencies: it also runs in the tests and on the Mac (tools/eval).
//
// On controlled schemas (Phase 0 decision, docs/technical-decisions.md):
// 1. the model only writes simple English sentences with their Italian translation, on the topic of a grammar card;
// 2. the app checks every sentence: length, no errors according to the rules (src/ai/regole.ts), words
//    at the student's level, no duplicates;
// 3. the model translates the Italian sentences back into English, without seeing the English ones: if the back-translation
//    does not match, the translation is unreliable and the sentence is discarded;
// 4. with the good sentences the app builds the exercises (translate, reorder, complete, multiple choice):
//    the wrong multiple-choice answers are made by the app, with typical errors that are certainly wrong.
// If there are not enough good sentences, it retries once; then it fills up with course exercises.

import { z } from 'zod';
import { frasiInglesi } from '../content/frasi';
import type { Esercizio, Livello, Scheda, TipoEsercizio, Unita } from '../content/tipi';
import { normalizza, varianti, verifica } from '../engine/check';
import { mescola } from '../engine/sessione';
import { problemaItaliano, lessicoItaliano } from './italiano';
import { estraiJson } from './json';
import { MASCHILI, FEMMINILI, REGOLE, erroriDalleRegole, plurale } from './regole';

export type TipoIA = Extract<TipoEsercizio, 'scelta' | 'completa' | 'traduci' | 'riordina'> | 'misti';
export const TIPI_IA: TipoIA[] = ['misti', 'scelta', 'completa', 'traduci', 'riordina'];
export const QUANTI_ESERCIZI = 6;

export type Frase = { en: string; it: string; schedaId: string };
/** An exercise made from a model sentence: it remembers the sentence (to report it) and the grammar card. */
export type EsercizioIA = Esercizio & { schedaId: string; origine: { en: string; it: string } };

// ── 1. The model's sentences ──

const DESCRIZIONE_LIVELLO: Record<Livello, string> = {
  A1: 'principiante assoluto: frasi brevissime e parole di tutti i giorni',
  A2: 'principiante: frasi brevi e parole di tutti i giorni',
  B1: 'intermedio',
  B2: 'intermedio avanzato',
  C1: 'avanzato',
  C2: 'quasi madrelingua',
};

export const PROMPT_FRASI =
  'Sei il Prof, insegnante di inglese per studenti italiani. Scrivi frasi in inglese per gli esercizi, con la traduzione italiana. ' +
  'Le frasi devono essere giuste, semplici, naturali, tutte diverse tra loro e diverse dagli esempi. ' +
  "La traduzione italiana deve essere corretta e naturale, come la direbbe un italiano (I'm 20 → Ho 20 anni; I'm cold → Ho freddo; my sister → mia sorella). " +
  'Rispondi solo con il JSON.';

const senzaEvidenziatore = (t: string) => t.replace(/==/g, '');

/** The message asking for `n` sentences on the card's topic, with some of the unit's words to use. */
export function messaggioFrasi(scheda: Scheda, livello: Livello, parole: string[], n: number): string {
  return [
    `LIVELLO: ${livello} (${DESCRIZIONE_LIVELLO[livello]}).`,
    `ARGOMENTO: ${scheda.titolo}. ${senzaEvidenziatore(scheda.regola)}`,
    'ESEMPI:',
    ...scheda.esempi.slice(0, 3).map((e) => `- ${e.en} (${e.it})`),
    `PAROLE DA USARE: ${parole.join(', ')}`,
    `Scrivi ${n} frasi nuove sull'argomento, da 4 a 8 parole. Ogni frase usa una delle PAROLE DA USARE. "it" è la traduzione italiana.`,
  ].join('\n');
}

export const schemaFrasi = (n: number) =>
  ({
    type: 'object',
    properties: {
      frasi: {
        type: 'array',
        minItems: n,
        maxItems: n,
        items: {
          type: 'object',
          properties: { en: { type: 'string', minLength: 3, maxLength: 70 }, it: { type: 'string', minLength: 3, maxLength: 90 } },
          required: ['en', 'it'],
          additionalProperties: false,
        },
      },
    },
    required: ['frasi'],
    additionalProperties: false,
  }) as const;

export function leggiFrasi(grezza: string): { en: string; it: string }[] {
  return z
    .object({ frasi: z.array(z.object({ en: z.string(), it: z.string() })).min(1) })
    .parse(estraiJson(grezza))
    .frasi.map((f) => ({ en: f.en.trim().replace(/\s+/g, ' '), it: f.it.trim().replace(/\s+/g, ' ') }));
}

// ── 3. Back-translation (checking the translations) ──

export const PROMPT_RITRADUZIONE =
  'Sei un traduttore. Traduci in inglese ogni frase italiana, in modo semplice e letterale: le traduzioni sono sempre in inglese, mai in italiano. ' +
  'Esempio: 1. Ciao, come ti chiami? 2. Ho due gatti. → {"traduzioni": ["Hi, what\'s your name?", "I have two cats."]}. ' +
  'Rispondi solo con il JSON {"traduzioni": [...]}, nello stesso ordine.';

export const messaggioRitraduzione = (frasi: { it: string }[]) => frasi.map((f, i) => `${i + 1}. ${f.it}`).join('\n');

export const schemaRitraduzione = (n: number) =>
  ({
    type: 'object',
    properties: { traduzioni: { type: 'array', minItems: n, maxItems: n, items: { type: 'string', minLength: 1, maxLength: 90 } } },
    required: ['traduzioni'],
    additionalProperties: false,
  }) as const;

export function leggiRitraduzione(grezza: string, n: number): string[] {
  return z.object({ traduzioni: z.array(z.string()).length(n) }).parse(estraiJson(grezza)).traduzioni;
}

/** The translation is reliable if, translated back into English, it returns the original sentence (apart from contractions and capitals). */
export const ritraduzioneTorna = (en: string, ritradotta: string) => verifica(ritradotta, [en]).corretto;

// ── 3b. The other correct translations (for "translate") ──
// The student can translate correctly with different words ("a sister named Anna" instead of "called Anna").
// The model suggests other translations; the app keeps only those with no errors according to its rules
// and that change only one or two "content" words (not a/the, is/are, in/on…): synonyms yes, rewritten sentences no.

export const PROMPT_ALTERNATIVE =
  "Sei un insegnante di inglese. Per ogni frase italiana c'è già una traduzione inglese giusta. " +
  'Scrivi fino a 2 altre traduzioni inglesi giuste e naturali, con lo stesso significato: cambia solo una o due parole ' +
  '(called → named, film → movie, begin → start). Se non ce ne sono, scrivi una lista vuota. Rispondi solo con il JSON.';

export const messaggioAlternative = (frasi: { it: string; en: string }[]) => frasi.map((f, i) => `${i + 1}. ${f.it} → ${f.en}`).join('\n');

export const schemaAlternative = (n: number) =>
  ({
    type: 'object',
    properties: {
      alternative: {
        type: 'array',
        minItems: n,
        maxItems: n,
        items: { type: 'array', maxItems: 2, items: { type: 'string', minLength: 3, maxLength: 70 } },
      },
    },
    required: ['alternative'],
    additionalProperties: false,
  }) as const;

export function leggiAlternative(grezza: string, n: number): string[][] {
  return z
    .object({ alternative: z.array(z.array(z.string())).length(n) })
    .parse(estraiJson(grezza))
    .alternative.map((a) => a.map((t) => t.trim().replace(/\s+/g, ' ')));
}

/**
 * "Grammar" words: if they change it is usually an error (a/the, is/are, in/on, he/she, have/am having),
 * not a synonym. Another translation may change only the other words.
 */
const PAROLE_DI_GRAMMATICA = new Set(
  ('a an the is am are was were be been being has have had having do does did will would can could shall should may might must ' +
    "i you he she it we they me him her us them my your his its our their this that these those there " +
    'to of in on at for with from by about into over under not no and or but so than then if when').split(' '),
);

/**
 * The words replaced between two sentences with the same number of words (apart from contractions and capitals);
 * null if the number of words changes (a word added or removed).
 */
export function paroleSostituite(a: string, b: string): [string, string][] | null {
  const x = varianti(a)[0].split(' ').filter(Boolean);
  const y = varianti(b)[0].split(' ').filter(Boolean);
  if (x.length !== y.length) return null;
  return x.map((p, i) => [p, y[i]] as [string, string]).filter(([p, q]) => p !== q);
}

/**
 * The other translations to accept: synonyms only. Same words except one or two, which are not
 * grammar words; no errors according to the app's rules; no duplicates.
 */
export function alternativeBuone(en: string, proposte: string[]): string[] {
  const tenute: string[] = [];
  for (const a of proposte) {
    if (!/[a-z]/i.test(a) || /[^A-Za-z0-9 ,.?!'’-]/.test(a)) continue;
    if (erroriDalleRegole(a).length) continue;
    const cambiate = paroleSostituite(en, a);
    if (!cambiate || cambiate.length === 0 || cambiate.length > 2) continue;
    if (cambiate.some(([p, q]) => PAROLE_DI_GRAMMATICA.has(p) || PAROLE_DI_GRAMMATICA.has(q))) continue;
    if ([en, ...tenute].some((t) => verifica(a, [t], false).corretto)) continue;
    tenute.push(a);
  }
  return tenute;
}

// ── 2. Checks on the sentences ──

/** Words every student knows, besides those in the content. */
const PAROLE_COMUNI = (
  'i you he she it we they me him her us them my your his its our their mine yours a an the this that these those ' +
  'is am are was were be do does did not no yes and but or because so to of in on at for with from by about up out ' +
  'very too also here there what where when who why how which much many some any all every one two three four five ' +
  'six seven eight nine ten eleven twelve twenty thirty forty fifty hundred hello hi please thank thanks sorry ok ' +
  'have has had can will would like love go come see look big small good bad new old nice happy today now'
).split(' ');

const paroleDi = (frase: string) =>
  varianti(frase)[0]
    .split(/[^a-z']+/)
    .map((p) => p.replace(/'s$/, '').replace(/'/g, ''))
    .filter(Boolean);

/** The words the student has already met in the content of their level (and the ones before). */
export function vocabolario(livello: Livello): Set<string> {
  return new Set([...PAROLE_COMUNI, ...frasiInglesi(livello).flatMap(paroleDi)]);
}

/** The English words in the sentence that the student does not know. Proper nouns (capital mid-sentence) are fine. */
export function paroleNuove(en: string, voc: Set<string>): string[] {
  const nomi = new Set([...en.matchAll(/(?<=\S\s+)([A-Z][a-z]+)/g)].map((m) => m[1].toLowerCase()));
  return paroleDi(en).filter((p) => !voc.has(p) && !nomi.has(p) && !/^\d+$/.test(p));
}

export type Scarto = { frase: { en: string; it: string }; motivo: string };

/**
 * The app's checks on a model sentence. Returns the reason to discard it, or null if it is fine.
 * `gia`: the sentences already used (course + other generated ones), normalised.
 */
export function motivoScarto(f: { en: string; it: string }, voc: Set<string>, gia: Set<string>): string | null {
  // Contractions count as two words: "I'm tired." is fine, "Hi, goodbye." is too short.
  const n = f.en.replace(/n't\b/g, ' not').replace(/'(m|re|s|ve|ll|d)\b/g, ' x').split(/\s+/).length;
  if (n < 3 || n > 10) return 'lunghezza';
  if (!/^[A-Z]/.test(f.en) || !/[.?!]$/.test(f.en)) return 'maiuscola o punto';
  if (/[^A-Za-z0-9 ,.?!'’-]/.test(f.en)) return 'caratteri strani';
  if (!/[a-zàèéìòù]/i.test(f.it) || normalizza(f.it) === normalizza(f.en)) return 'traduzione mancante';
  if (erroriDalleRegole(f.en).length) return `errore (${erroriDalleRegole(f.en)[0].regola.id})`;
  const italiano = problemaItaliano(f.it, lessicoItaliano());
  if (italiano) return `italiano sbagliato (${italiano})`;
  if (paroleNuove(f.en, voc).length > 1) return `parole nuove (${paroleNuove(f.en, voc).join(', ')})`;
  if (gia.has(normalizza(f.en))) return 'doppione';
  return null;
}

/** The sentences already in the course (so as not to generate duplicates). */
export const frasiGia = (livello: Livello) => new Set(frasiInglesi(livello).map(normalizza));

// ── 4. The exercises ──

/** A point in the sentence on which to build "complete" and the multiple-choice distractors. */
type Punto = {
  inizio: number;
  fine: number;
  parola: string;
  aiuto: string;
  /** Other forms in place of the word: they make the sentence certainly wrong. */
  sbagliate: string[];
  spiegazione: string;
};

const spiegazioneRegola = (id: string) => REGOLE.find((r) => r.id === id)?.spiegazione ?? '';

/** The sentence's "right by construction" points: verb to be, a/an, this/these, his/her, plurals. */
export function puntiDellaFrase(en: string): Punto[] {
  const punti: Punto[] = [];
  const aggiungi = (re: RegExp, f: (m: RegExpExecArray) => Omit<Punto, 'inizio' | 'fine' | 'parola'> | null) => {
    // Flag d: the exact position of group 1 (the word to change).
    for (const m of en.matchAll(new RegExp(re.source, `${re.flags}d`))) {
      const p = f(m as RegExpExecArray);
      const pos = (m as RegExpExecArray & { indices: [number, number][] }).indices[1];
      if (p) punti.push({ ...p, parola: m[1], inizio: pos[0], fine: pos[1] });
    }
  };
  // Verb to be: am / is / are, not in contractions.
  aggiungi(/(?<!['’])\b(am|is|are)\b(?!['’])/gi, (m) => {
    // "am" as a wrong form only after I: nobody would write "These apples am".
    const conI = /\bI\s*$/.test(en.slice(0, m.index)) || /^\s*I\b/.test(en.slice((m.index ?? 0) + m[0].length));
    const altre = ['am', 'is', 'are'].filter((x) => x !== m[1].toLowerCase() && (x !== 'am' || conI));
    return { aiuto: '(to be)', sbagliate: altre, spiegazione: 'Il verbo essere cambia con la persona: I am, you are, he/she/it is, we/they are.' };
  });
  // a / an
  aggiungi(/\b(a|an)\s+[a-z]/gi, (m) => {
    if (m[1] === 'A' && (m.index ?? 0) > 0) return null;
    return { aiuto: '(a / an)', sbagliate: [m[1].toLowerCase() === 'a' ? 'an' : 'a'], spiegazione: spiegazioneRegola('a-an') };
  });
  // this / these, that / those (together with the verb that follows them)
  aggiungi(/\b(this|these|that|those)\b/gi, (m) => {
    const l = m[1].toLowerCase();
    const altra = { this: 'these', these: 'this', that: 'those', those: 'that' }[l]!;
    return { aiuto: l === 'this' || l === 'these' ? '(this / these)' : '(that / those)', sbagliate: [altra], spiegazione: spiegazioneRegola('this-these') };
  });
  // his / her, only if the sentence contains the owner (a name or a male or female relative)
  aggiungi(/\b(his|her)\b/g, (m) => {
    const prima = en.slice(0, m.index);
    const maschio = MASCHILI.some((n) => prima.includes(n));
    const femmina = FEMMINILI.some((n) => prima.includes(n));
    if (maschio === femmina || (m[1] === 'his') !== maschio) return null;
    return { aiuto: '(his / her)', sbagliate: [m[1] === 'his' ? 'her' : 'his'], spiegazione: spiegazioneRegola('his-her') };
  });
  // Plurals after a number: two books
  aggiungi(/\b(?:two|three|four|five|six|seven|eight|nine|ten|many|[2-9])\s+(?:(?:new|old|big|small|good|nice|little|young|beautiful|happy)\s+)?([a-z]+)\b/gi, (m) => {
    const parola = m[1].toLowerCase();
    const singolare = Object.entries({ children: 'child', men: 'man', women: 'woman', people: 'person' }).find(([p]) => p === parola)?.[1] ?? parola.replace(/ies$/, 'y').replace(/(ches|shes|xes|sses)$/, (x) => x.slice(0, -2)).replace(/s$/, '');
    if (singolare === parola || plurale(singolare) !== parola) return null;
    const sbagliata = parola === plurale(singolare) && !/(ren|men|ple)$/.test(parola) ? `${singolare}${/(s|sh|ch|x)$/.test(singolare) ? 's' : 'es'}` : `${singolare}s`;
    return { aiuto: `(${singolare})`, sbagliate: [singolare, sbagliata].filter((x) => x !== parola), spiegazione: spiegazioneRegola('plurale-numero') };
  });
  return punti.sort((a, b) => a.inizio - b.inizio);
}

const sostituisci = (en: string, p: Pick<Punto, 'inizio' | 'fine'>, con: string) => en.slice(0, p.inizio) + con + en.slice(p.fine);
const comeLaParola = (parola: string, nuova: string) => (/^[A-Z]/.test(parola) ? nuova[0].toUpperCase() + nuova.slice(1) : nuova);

/** Wrong sentences for multiple choice: one typical error at a time, always different from the right one. */
export function frasiSbagliate(en: string): { frasi: string[]; spiegazione: string } | null {
  // Typical errors first (this/these, his/her, plurals, a/an), the verb to be last.
  const punti = [...puntiDellaFrase(en)].sort((a, b) => Number(a.aiuto === '(to be)') - Number(b.aiuto === '(to be)'));
  const fuori: string[] = [];
  let spiegazione = '';
  for (const p of punti) {
    for (const s of p.sbagliate) fuori.push(sostituisci(en, p, comeLaParola(p.parola, s)));
    spiegazione ||= p.spiegazione;
  }
  // More typical errors: "I have 20 years", "Where you are from?", missing subject.
  const eta = /\b(I am|I'm) (\d+|[a-z]+)( years old)?\b/.exec(en);
  if (eta) {
    fuori.unshift(en.replace(eta[0], `I have ${eta[2]} years`), en.replace(eta[0], `I have ${eta[2]} years old`));
    spiegazione = spiegazioneRegola('eta');
  }
  const domanda = /^(Where|What|Who|How old|How) (is|are) (you|he|she|it|they|we)\b/.exec(en);
  if (domanda) fuori.unshift(en.replace(domanda[0], `${domanda[1]} ${domanda[3]} ${domanda[2]}`));
  const uniche = [...new Set(fuori)].filter((f) => normalizza(f) !== normalizza(en) && !varianti(f).some((v) => varianti(en).includes(v)));
  return uniche.length >= 2 ? { frasi: uniche.slice(0, 2), spiegazione } : null;
}

let contatore = 0;
const nuovoId = () => `ia-${Date.now().toString(36)}-${++contatore}`;

/** An exercise of the requested type with this sentence, or null if the sentence does not suit that type. */
export function esercizioDaFrase(f: Frase, tipo: Exclude<TipoIA, 'misti'>, casuale: () => number = Math.random): Esercizio | null {
  const id = nuovoId();
  switch (tipo) {
    case 'traduci':
      return { id, tipo, testo: f.it, risposte: [f.en] };
    case 'riordina': {
      if (f.en.split(/\s+/).length > 9) return null;
      const extra = puntiDellaFrase(f.en)[0]?.sbagliate[0];
      return { id, tipo, soluzione: f.en, traduzione: f.it, ...(extra && { extra: [extra] }) };
    }
    case 'completa': {
      const punti = puntiDellaFrase(f.en);
      if (!punti.length) return null;
      const p = punti[Math.floor(casuale() * punti.length)];
      return { id, tipo, frase: sostituisci(f.en, p, '___'), risposte: [p.parola], aiuto: p.aiuto, traduzione: f.it, spiegazione: p.spiegazione };
    }
    case 'scelta': {
      const sbagliate = frasiSbagliate(f.en);
      if (!sbagliate) return null;
      const opzioni = mescola([f.en, ...sbagliate.frasi], casuale);
      return {
        id,
        tipo,
        consegna: 'Scegli la frase giusta.',
        domanda: `Come si dice: «${f.it}»`,
        opzioni,
        corretta: opzioni.indexOf(f.en),
        ...(sbagliate.spiegazione && { spiegazione: sbagliate.spiegazione }),
      };
    }
  }
}

/** The types to make, one per exercise. */
export function tipiPer(tipo: TipoIA, quanti: number): Exclude<TipoIA, 'misti'>[] {
  const giro: Exclude<TipoIA, 'misti'>[] = ['scelta', 'completa', 'traduci', 'riordina'];
  return Array.from({ length: quanti }, (_, i) => (tipo === 'misti' ? giro[i % giro.length] : tipo));
}

/**
 * With the good sentences, the exercises: for each requested type, look for a suitable sentence not yet used.
 * Returns the exercises made and the missing types (no suitable sentence).
 */
export function costruisciEsercizi(frasi: Frase[], tipi: Exclude<TipoIA, 'misti'>[], casuale: () => number = Math.random) {
  const libere = [...frasi];
  const esercizi: EsercizioIA[] = [];
  const mancano: Exclude<TipoIA, 'misti'>[] = [];
  for (const tipo of tipi) {
    let fatto = false;
    for (let i = 0; i < libere.length && !fatto; i++) {
      const e = esercizioDaFrase(libere[i], tipo, casuale);
      if (e) {
        esercizi.push({ ...e, schedaId: libere[i].schedaId, origine: { en: libere[i].en, it: libere[i].it } });
        libere.splice(i, 1);
        fatto = true;
      }
    }
    if (!fatto) mancano.push(tipo);
  }
  return { esercizi, mancano };
}

/** The unit's grammar cards to ask sentences about: those with the most points for "complete" and "choice" first. */
export function schedeUnita(unita: Unita, schede: Scheda[]): Scheda[] {
  return unita.lezioni.map((l) => schede.find((s) => s.id === l.schedaId)).filter((s): s is Scheda => !!s);
}

/** Some of the unit's words (from the cards), at random: they give variety to the sentences. */
export function paroleDaUsare(schede: Scheda[], quante = 6, casuale: () => number = Math.random): string[] {
  const tutte = schede.flatMap((s) => (s.parole ?? []).flatMap((p) => p.en.split(/\s*[/,]\s*/))).filter((p) => p.split(' ').length <= 2);
  return mescola([...new Set(tutte)], casuale).slice(0, quante);
}

/** Course exercises of the same type, when the model's sentences are not enough. */
export function eserciziDiRiserva(unita: Unita, tipi: Exclude<TipoIA, 'misti'>[], casuale: () => number = Math.random): Esercizio[] {
  const tutti = mescola(unita.lezioni.flatMap((l) => l.esercizi), casuale);
  const usati = new Set<string>();
  return tipi
    .map((t) => {
      const e = tutti.find((x) => x.tipo === t && !usati.has(x.id)) ?? tutti.find((x) => !usati.has(x.id));
      if (e) usati.add(e.id);
      return e;
    })
    .filter((e): e is Esercizio => !!e);
}
