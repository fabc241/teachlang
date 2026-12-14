// The Prof's "brain" without the model: finds the right grammar card for a question and prepares
// the messages for the LLM. No SDK dependencies: it also runs in the tests and on the Mac (tools/eval).

import { ORDINE_LIVELLI, type Esempio, type Livello, type Scheda } from '../content/tipi';

export type Trovata = { scheda: Scheda; punteggio: number };

/**
 * Very common words in an Italian sentence that are also keys of some grammar card
 * (e.g. "a", English article / Italian preposition): they only count when in quotes.
 * English words always count instead: in a question written in Italian they point to the topic.
 */
const SOLO_TRA_VIRGOLETTE = new Set([
  'a', 'i', 'e', 'o', 'il', 'lo', 'la', 'le', 'gli', 'un', 'uno', 'una', 'da', 'dal', 'di',
  'in', 'che', 'se', 'sono', 'sei', 'ce', 'mio', 'tuo', 'suo', 'loro', 'do', 'so',
]);

/**
 * English words so common that a question written in English always contains them ("What is the past
 * of go?"): there they are worth little, so on their own they do not pick a card (the → articles, do you → do/does).
 * Two together do ("some or any?"). In quotes, or in a question in Italian, they count like the others.
 */
const COMUNI_IN_INGLESE = new Set([
  'the', 'a', 'an', 'is', 'are', 'am', 'be', 'what', 'that', 'this', 'do', 'does', 'for', 'from', 'by',
  'so', 'my', 'your', 'i', 'if', 'just', 'some', 'any', 'you', 'he', 'she', 'it', 'we', 'they',
]);
/** A key made only of common words ("the", "do you"). */
const soloComuni = (chiave: string) => chiave.split(' ').every((p) => COMUNI_IN_INGLESE.has(p));
const PAROLE_INGLESI = new Set(['what', 'how', 'why', 'when', 'which', 'where', 'who', 'is', 'are', 'do', 'does', 'did', 'the', 'of', 'can', 'you', 'it', 'this', 'that', 'to', 'my', 'should', 'mean', 'say', 'use']);
const PAROLE_ITALIANE = new Set(['che', 'come', 'quando', 'perche', 'cosa', 'cos', 'qual', 'quale', 'si', 'dice', 'usa', 'il', 'la', 'di', 'del', 'della', 'tra', 'non', 'mi', 'per', 'un', 'una', 'sono', 'ho', 'vuol', 'dire', 'differenza', 'quali']);

/** The question is written in English (not: a question in Italian about an English word). */
export function domandaInInglese(domanda: string): boolean {
  const parole = pulisci(domanda).split(' ');
  const inglesi = parole.filter((p) => PAROLE_INGLESI.has(p)).length;
  const italiane = parole.filter((p) => PAROLE_ITALIANE.has(p.replace(/'.*$/, ''))).length;
  return inglesi >= 2 && inglesi > italiane;
}

/** Lowercase, no accents, straight apostrophes; keeps only letters, digits, apostrophes and hyphens. */
export function pulisci(testo: string): string {
  return testo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[^a-z0-9'\- ]+/g, ' ')
    .replace(/(^|\s)['-]+|['-]+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The parts of the question in quotes ("…", “…”, «…», '…'): usually the English words the doubt
 * is about. Single quotes only count when detached from words, so as not to mistake them for
 * apostrophes ("cos'è l'inversione").
 */
export function traVirgolette(domanda: string): string[] {
  const doppie = domanda.match(/["“”«»][^"“”«»]+["“”«»]/g) ?? [];
  const semplici = [...domanda.matchAll(/(?:^|[\s(])['‘]([^'‘’\n]+?)['’](?=[\s?!.,;:)]|$)/g)].map((m) => m[1]);
  return [...doppie, ...semplici].map((t) => pulisci(t)).filter(Boolean);
}

const contiene = (testo: string, frase: string) => ` ${testo} `.includes(` ${frase} `);
const distanzaLivello = (a: Livello, b: Livello) => Math.abs(ORDINE_LIVELLI.indexOf(a) - ORDINE_LIVELLI.indexOf(b));

/** How relevant a grammar card is to the question. 0 = not at all. */
export function punteggio(scheda: Scheda, domanda: string): number {
  const testo = pulisci(domanda);
  const citate = traVirgolette(domanda);
  const inInglese = domandaInInglese(domanda);
  // The common-word keys found in a question in English: they are counted at the end, only once
  // ("do" inside "do you" does not count again).
  const deboli: string[] = [];
  let totale = 0;
  for (const chiave of new Set((scheda.chiavi ?? []).map(pulisci))) {
    if (!chiave) continue;
    const parole = chiave.split(' ').length;
    if (citate.includes(chiave)) totale += 8;
    else if (citate.some((c) => contiene(c, chiave))) totale += SOLO_TRA_VIRGOLETTE.has(chiave) ? 2 : 4;
    else if (inInglese && soloComuni(chiave) && contiene(testo, chiave)) deboli.push(chiave);
    else if (!SOLO_TRA_VIRGOLETTE.has(chiave) && contiene(testo, chiave)) totale += 1 + parole;
  }
  return totale + deboli.filter((k) => !deboli.some((altra) => altra !== k && contiene(altra, k))).length;
}

/** The longest question sent to the Prof (characters). */
export const MAX_DOMANDA = 300;

/** Below this score the card is not used: better to say "I don't know" than to answer at random. */
export const SOGLIA = 2;

/** The most relevant cards, best first. On equal score the one closest to the student's level wins. */
export function cercaSchede(domanda: string, schede: Scheda[], livello: Livello, quante = 3): Trovata[] {
  return schede
    .map((scheda) => ({ scheda, punteggio: punteggio(scheda, domanda) }))
    .filter((t) => t.punteggio >= SOGLIA)
    .sort(
      (a, b) =>
        b.punteggio - a.punteggio ||
        distanzaLivello(a.scheda.livello, livello) - distanzaLivello(b.scheda.livello, livello),
    )
    .slice(0, quante);
}

const senzaEvidenziatore = (t: string) => t.replace(/==/g, '');

/** The grammar card as plain text, for the prompt. */
export function schedaInTesto(s: Scheda): string {
  const righe = [`${s.titolo} (${s.livello})`, senzaEvidenziatore(s.regola)];
  for (const p of s.punti) righe.push(`- ${senzaEvidenziatore(p)}`);
  if (s.esempi.length) righe.push('Esempi:');
  for (const e of s.esempi) righe.push(`- ${e.en} (${e.it})`);
  for (const a of s.attenzione ?? []) righe.push(`Errore tipico: "${a.sbagliato}" è sbagliato, si dice "${a.giusto}". ${a.nota}`);
  return righe.join('\n');
}

const DESCRIZIONE_LIVELLO: Record<Livello, string> = {
  A1: 'principiante assoluto: frasi brevissime, niente termini tecnici',
  A2: 'principiante: parole semplici, esempi di vita quotidiana',
  B1: 'intermedio: puoi nominare i tempi verbali',
  B2: 'intermedio avanzato: puoi parlare di sfumature',
  C1: 'avanzato: sfumature, registro, eccezioni',
  C2: 'quasi madrelingua: stile e registro',
};

/**
 * The Prof's system prompt. It is short and identical for every question at the same level,
 * so the model processes it only once and then takes it from the cache (kvCache).
 * The grammar card goes into the student's message.
 *
 * The model writes only the explanation: the examples and the typical error are added by the app,
 * copied from the card (a small model sometimes gets them wrong if it rewrites them).
 */
export function promptProf(livello: Livello): string {
  return [
    'Sei il Prof, insegnante di inglese gentile per studenti italiani.',
    `Livello dello studente: ${livello} (${DESCRIZIONE_LIVELLO[livello]}).`,
    'Regole:',
    '- Rispondi in italiano, con parole semplici, in 2-4 frasi (massimo 70 parole).',
    '- Usa SOLO quello che dice la SCHEDA nel messaggio: è verificata. Non aggiungere regole, sfumature o eccezioni.',
    '- Non inventare frasi in inglese: cita solo parole e frasi che sono nella scheda.',
    '- Niente elenchi, titoli o tabelle: gli esempi e l\'errore tipico li mostra l\'app sotto la tua risposta.',
    '- Ogni frase inglese che citi deve essere giusta: non scrivere mai frasi sbagliate, nemmeno come esempio.',
    '- Se lo studente chiede altri esempi, riporta 2 o 3 esempi della scheda con la traduzione tra parentesi.',
    '',
    'Esempio 1.',
    'SCHEDA: Comparativi. Aggettivi corti: -er (tall, taller). Aggettivi lunghi: more (more expensive). "Di" nel paragone si dice than.',
    'DOMANDA: Come si fa il comparativo?',
    'RISPOSTA: Dipende da quanto è lungo l\'aggettivo. Agli aggettivi corti si aggiunge -er: "tall" diventa "taller". Davanti a quelli lunghi si mette "more": "more expensive". E "di" nel paragone si dice "than".',
    '',
    'Esempio 2.',
    'SCHEDA: There is e there are. "C\'è" si dice there is (there\'s), "ci sono" si dice there are. Al passato: there was (c\'era), there were (c\'erano).',
    'DOMANDA: Come si dice "c\'è"?',
    'RISPOSTA: "C\'è" si dice "there is", che spesso si accorcia in "there\'s". Se la cosa è al plurale, cioè "ci sono", si usa "there are". Al passato diventano "there was" (c\'era) e "there were" (c\'erano).',
  ].join('\n');
}

/**
 * The part of the card needed for this question: the rule and the 2 points closest to the question.
 * Not the examples and typical errors: the app shows them. Errors above all: if the model reads a wrong
 * sentence, it sometimes copies it as a correct example ("You are Italian?").
 * Less text = the phone reads it sooner (about 40 words per second) and the model gets less confused.
 */
export function schedaPerDomanda(s: Scheda, domanda: string): Scheda {
  const punti = s.punti
    .map((p, i) => ({ p, i, v: vicinanza(p, domanda) }))
    .sort((a, b) => b.v - a.v || a.i - b.i)
    .slice(0, 2)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.p);
  return { ...s, punti, esempi: [], attenzione: [] };
}

/** The student's message with (the needed part of) the grammar card in front. */
export function messaggioConScheda(scheda: Scheda, domanda: string): string {
  return `SCHEDA:\n${schedaInTesto(schedaPerDomanda(scheda, domanda))}\n\nDOMANDA: ${domanda.trim()}\n(Rispondi in 2-4 frasi, solo con quello che dice la scheda.)`;
}

const parolePiene = (t: string) => pulisci(t).split(' ').filter((p) => p.length >= 3 || /\d/.test(p));

/** How many words (of at least 3 letters) a text has in common with the question; quoted words count more. */
function vicinanza(testo: string, domanda: string): number {
  const citate = new Set(traVirgolette(domanda).flatMap((c) => c.split(' ')));
  const nellaDomanda = new Set(parolePiene(domanda));
  let punti = 0;
  for (const p of new Set(parolePiene(testo))) {
    if (citate.has(p)) punti += 3;
    else if (nellaDomanda.has(p)) punti += 1;
  }
  return punti;
}

/** From the card: the examples closest to the question (on a tie, those that come first). */
export function esempiPertinenti(scheda: Scheda, domanda: string, quanti = 3): Esempio[] {
  return scheda.esempi
    .map((e, i) => ({ e, i, punti: vicinanza(e.en, domanda) }))
    .sort((a, b) => b.punti - a.punti || a.i - b.i)
    .slice(0, quanti)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.e);
}

/** From the card: the typical error closest to the question (or the first one). */
export function errorePertinente(scheda: Scheda, domanda: string) {
  const errori = scheda.attenzione ?? [];
  if (!errori.length) return undefined;
  return errori
    .map((a, i) => ({ a, i, punti: vicinanza(`${a.sbagliato} ${a.giusto}`, domanda) }))
    .sort((x, y) => y.punti - x.punti || x.i - y.i)[0].a;
}

/** A quoted sentence, to compare with the card's errors: lowercase, straight apostrophes, no final full stop. */
const normalizzaCitazione = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[,;:]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[\s.!…]+$/, '')
    .trim();

const NEGAZIONE = /\b(non|sbagliat\w*|errat\w*|errore|invece|evita\w*|mai|attenzione)\b/;

/**
 * Check on the model's explanation: removes sentences quoting a form the card marks as
 * wrong (e.g. "You are Italian?") without saying it is wrong. Also works halfway through the answer: a sentence
 * stays hidden until the "not"/"wrong" that makes it correct arrives.
 * If nothing is left at the end (`finale`), the explanation becomes the card's rule.
 */
export function controllaRisposta(testo: string, scheda: Scheda, finale = false): string {
  const sbagliate = new Set((scheda.attenzione ?? []).map((a) => normalizzaCitazione(a.sbagliato)));
  if (!sbagliate.size) return testo;
  const frasi = testo.split(/(?<=[.!?])\s+/);
  const buone = frasi.filter((f) => {
    const citate = (f.match(/["“”«»][^"“”«»]+["“”«»]/g) ?? []).map((c) => normalizzaCitazione(c.slice(1, -1)));
    if (!citate.some((c) => sbagliate.has(c))) return true;
    return NEGAZIONE.test(pulisci(f));
  });
  if (buone.length === frasi.length) return testo;
  const resto = buone.join(' ').trim();
  return finale && !resto ? senzaEvidenziatore(scheda.regola) : resto;
}

export type Messaggio = { role: 'system' | 'user' | 'assistant'; content: string };

/**
 * The conversation to send to the model.
 * - New topic (different card): start from scratch, so the prompt stays short and the cached prefix is valid.
 * - Same card or follow-up question ("give me another example"): continue, keeping at most `scambiMax` exchanges.
 */
export function conversazione(
  livello: Livello,
  precedente: Messaggio[],
  schedaPrecedente: string | null,
  scheda: Scheda,
  domanda: string,
  scambiMax = 3,
): Messaggio[] {
  const system: Messaggio = { role: 'system', content: promptProf(livello) };
  const continua = schedaPrecedente === scheda.id && precedente[0]?.content === system.content;
  if (!continua) return [system, { role: 'user', content: messaggioConScheda(scheda, domanda) }];
  // The oldest exchange is removed while there are too many; the first message carries the card and stays.
  const storia = precedente.slice(1);
  while (storia.length / 2 >= scambiMax) storia.splice(1, 2);
  return [system, ...storia, { role: 'user', content: domanda.trim() }];
}

/** Fixed answer when there is no grammar card: the Prof does not answer from memory. */
export const NESSUNA_SCHEDA =
  'Rispondo solo con le mie schede verificate di grammatica inglese, e su questo non ne ho ancora una: preferisco non rispondere a memoria, perché potrei sbagliare. Prova a chiedermelo in un altro modo (scrivi tra virgolette le parole inglesi, per esempio "since" e "for"), oppure scegli una di queste domande.';

/** Questions to suggest: those of the cards at the student's level and the one before. */
export function domandeSuggerite(schede: Scheda[], livello: Livello, quante = 4, seme = 0): { domanda: string; schedaId: string }[] {
  const max = ORDINE_LIVELLI.indexOf(livello);
  const tutte = schede
    .filter((s) => ORDINE_LIVELLI.indexOf(s.livello) <= max && ORDINE_LIVELLI.indexOf(s.livello) >= max - 1)
    .flatMap((s) => (s.domande ?? []).slice(0, 1).map((domanda) => ({ domanda, schedaId: s.id })));
  if (tutte.length <= quante) return tutte;
  // Simple, predictable rotation: it changes with the seed, without repetitions.
  const inizio = ((seme % tutte.length) + tutte.length) % tutte.length;
  return Array.from({ length: quante }, (_, i) => tutte[(inizio + i * Math.max(1, Math.floor(tutte.length / quante))) % tutte.length]);
}

/**
 * Turns the model's text into pieces to show: removes markdown headings
 * and marks the **bold**.
 */
export function pezziTesto(testo: string): { testo: string; grassetto: boolean }[] {
  const pulito = testo.replace(/^#{1,6}\s*/gm, '').replace(/^\s*[*-]\s+/gm, '• ');
  const pezzi = pulito.split('**');
  return pezzi.map((t, i) => ({ testo: t, grassetto: i % 2 === 1 })).filter((p) => p.testo.length > 0);
}
