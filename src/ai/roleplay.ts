// The voice conversation (Phase 8), without the model: the character's prompt, cleaning and checking
// its line, the student's goals and the final summary. No SDK or React:
// it also runs in the tests and on the Mac (tools/eval/roleplay-eval.ts).
//
// The model (Qwen3.5 2B) is small and sometimes makes mistakes: every line goes through the checks below
// (correct English according to the app's rules, no Italian, no stage directions, not too long) and,
// if it fails, it retries once; then the character says a hand-written question
// from the scenario. This way a wrong sentence is never heard.

import { normalizza } from '../engine/check';
import { MAX_PAROLE_BATTUTA, TURNI_MASSIMI, TURNI_MINIMI, type Obiettivo, type Scenario } from '../content/scenari';
import type { Livello } from '../content/tipi';
import { erroriDalleRegole } from './regole';

export type Battuta = { autore: 'studente' | 'personaggio'; testo: string };
export type Messaggio = { role: 'system' | 'user' | 'assistant'; content: string };

const DESCRIZIONE_LIVELLO: Record<Livello, string> = {
  A1: 'absolute beginner: very short sentences, only the most common words, present simple',
  A2: 'beginner: short simple sentences, everyday words',
  B1: 'intermediate: clear sentences, common expressions, past and future are fine',
  B2: 'upper-intermediate: natural sentences, some phrasal verbs and polite formulas',
  C1: 'advanced: natural, nuanced English, idiomatic when it fits',
  C2: 'near-native: fluent, idiomatic, precise',
};

/** The character's system prompt: the same for the whole conversation, so the model reads it once. */
export function promptPersonaggio(s: Scenario): string {
  const max = MAX_PAROLE_BATTUTA[s.livello];
  return [
    `You are ${s.personaggio}. You are talking with an Italian student who is practising English (level ${s.livello}: ${DESCRIZIONE_LIVELLO[s.livello]}).`,
    s.situazione,
    'During the conversation you talk about these things, one at a time, in this order:',
    ...s.agenda.map((a, i) => `${i + 1}. ${a}`),
    'Rules:',
    `- Reply with one or two short sentences, at most ${max} words in total.`,
    `- Use simple English that fits level ${s.livello}.`,
    '- Speak only English, in your own voice. Never write the student\'s words, never write your name or a label before your sentence.',
    '- No stage directions, no emojis, no lists, no explanations. Just the words you say.',
    '- If the student makes a mistake, do not correct it: just answer naturally.',
    '- If the student only greets you or says a single word, go on with the next thing on your list.',
    '- Never repeat a sentence you have already said.',
    '- If you did not understand, politely ask the student to say it again.',
    '- Do not end the conversation yourself.',
  ].join('\n');
}

/** The conversation to send to the model: prompt, opening line and everything said so far. */
export function messaggiPersonaggio(s: Scenario, battute: Battuta[], ultimo = false): Messaggio[] {
  const messaggi: Messaggio[] = [{ role: 'system', content: promptPersonaggio(s) }];
  battute.forEach((b, i) => {
    const eUltima = i === battute.length - 1;
    if (b.autore === 'personaggio') messaggi.push({ role: 'assistant', content: b.testo });
    else messaggi.push({ role: 'user', content: eUltima && ultimo ? `${b.testo}\n(This is the last exchange: answer in one short sentence and do not ask a question.)` : b.testo });
  });
  return messaggi;
}

// ───────── Cleaning and checking the model's line ─────────

const perRegExp = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const contaParole = (t: string) => t.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;

/** Removes what the model adds without being asked: thinking, name, quotes, stage directions, emoji. */
export function pulisciBattuta(grezza: string, s: Scenario): string {
  let t = grezza
    .replace(/<think>[\s\S]*?(<\/think>|$)/g, ' ')
    .replace(/\*[^*\n]*\*/g, ' ') // *smiles*
    .replace(/\([^)\n]*\)|\[[^\]\n]*\]/g, ' ') // (smiling)
    .replace(/[\p{Extended_Pictographic}‍️]/gu, ' ')
    .trim();
  // Only the first line: the rest is usually an invented student line.
  t = t.split(/\n+/)[0] ?? '';
  const nome = perRegExp(s.nome.replace(/^(il|la|l')\s*/i, ''));
  const personaggio = perRegExp(s.personaggio.split(',')[0]);
  t = t.replace(new RegExp(`^(${nome}|${personaggio}|waiter|barista|doctor|manager|agent|receptionist|assistant|colleague|sam|npc|character)\\s*:\\s*`, 'i'), '');
  t = t.replace(/^[A-Z][A-Za-z ]{0,20}:\s+/, '');
  t = t.replace(/^["“”'‘’]+|["“”'‘’]+$/g, '').replace(/\s+/g, ' ').trim();
  // At most two sentences.
  const frasi = t.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)?.map((f) => f.trim()).filter(Boolean) ?? [];
  if (frasi.length > 2) t = frasi.slice(0, 2).join(' ');
  return t;
}

const LETTERE_ITALIANE = /[àèìòù]/i;
const PAROLE_ITALIANE = /\b(il|lo|gli|che|sono|non|per|una|con|grazie|prego|buongiorno|buonasera|ciao|signore|signora|vorrei|quanto|costa)\b/i;

export type Controllo = { ok: true } | { ok: false; motivo: string };

/** A character line can be spoken only if it passes all the checks. */
export function controllaBattuta(testo: string, s: Scenario, studente = '', precedenti: string[] = []): Controllo {
  if (!testo) return { ok: false, motivo: 'vuota' };
  const parole = contaParole(testo);
  if (parole < 2) return { ok: false, motivo: 'troppo corta' };
  const max = MAX_PAROLE_BATTUTA[s.livello];
  if (parole > Math.round(max * 1.4)) return { ok: false, motivo: `troppo lunga (${parole} parole)` };
  if (LETTERE_ITALIANE.test(testo) || PAROLE_ITALIANE.test(testo)) return { ok: false, motivo: 'in italiano' };
  if (/\b(student|user|assistant)\s*:/i.test(testo)) return { ok: false, motivo: 'parla per lo studente' };
  if (/[#*_`<>{}|]/.test(testo)) return { ok: false, motivo: 'simboli' };
  if (studente && normalizza(testo) === normalizza(studente)) return { ok: false, motivo: 'ripete lo studente' };
  if (precedenti.some((p) => normalizza(p) === normalizza(testo))) return { ok: false, motivo: 'ripete se stesso' };
  const errori = erroriDalleRegole(testo);
  if (errori.length) return { ok: false, motivo: `errore: "${testo.slice(errori[0].inizio, errori[0].fine)}" → "${errori[0].corretto}"` };
  return { ok: true };
}

/** If the line ends halfway (the model was stopped), it is cut at the last complete sentence. */
export function finisciBattuta(testo: string): string {
  if (/[.!?]$/.test(testo)) return testo;
  const fine = Math.max(testo.lastIndexOf('.'), testo.lastIndexOf('!'), testo.lastIndexOf('?'));
  return fine > 0 ? testo.slice(0, fine + 1) : `${testo}.`;
}

// ───────── Goals ─────────

/** The goals not reached yet, in the scenario's order. */
export const obiettiviMancanti = (s: Scenario, fatti: ReadonlySet<string>): Obiettivo[] => s.obiettivi.filter((o) => !fatti.has(o.id));

/** The goals the student's sentence reaches now (those already done do not count again). */
export function obiettiviRaggiunti(frase: string, s: Scenario, fatti: ReadonlySet<string>): string[] {
  const t = normalizza(frase);
  return obiettiviMancanti(s, fatti)
    .filter((o) => o.riconosci.test(t))
    .map((o) => o.id);
}

/** Does the conversation end after the student's sentence? (all goals and at least a few exchanges, or too many exchanges). */
export function fineConversazione(s: Scenario, fatti: ReadonlySet<string>, scambi: number): boolean {
  return (fatti.size >= s.obiettivi.length && scambi >= TURNI_MINIMI) || scambi >= TURNI_MASSIMI;
}

/** The fallback line when the model does not give a good one: it leads to the first missing goal. */
export function battutaDiRipiego(s: Scenario, fatti: ReadonlySet<string>, motivoStudente: 'non-capito' | 'normale' = 'normale'): string {
  if (motivoStudente === 'non-capito') return 'Sorry, could you say that again, please?';
  return obiettiviMancanti(s, fatti)[0]?.domanda ?? 'Sorry, could you say that again, please?';
}

// ───────── Summary ─────────

export type Suggerimento = { frase: string; errori: { originale: string; corretto: string; spiegazione: string }[] };

/**
 * The student's sentences in which the app's rules find an error. Whisper transcribes what it hears
 * (and now and then "fixes" a wrong sentence): what is missing cannot be claimed, what is there is certain.
 */
export function suggerimentiStudente(battute: Battuta[]): Suggerimento[] {
  return battute
    .filter((b) => b.autore === 'studente')
    .map((b) => ({
      frase: b.testo,
      errori: erroriDalleRegole(b.testo).map((e) => ({ originale: b.testo.slice(e.inizio, e.fine), corretto: e.corretto, spiegazione: e.regola.spiegazione })),
    }))
    .filter((s) => s.errori.length > 0);
}

/** From 0 to 100: the percentage of goals reached. */
export const punteggioConversazione = (fatti: number, totale: number) => (totale ? Math.round((fatti / totale) * 100) : 0);
