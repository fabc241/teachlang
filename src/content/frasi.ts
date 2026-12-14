// All the correct English sentences in the content (course, listening, speaking, grammar cards), up to a level.
// They serve to check the correction rules (they must never flag an error here) and to know
// which words the student knows (vocabulary for the AI-generated exercises).

import { ASCOLTI, LEZIONI, PARLATI, SCHEDE } from './index';
import { ORDINE_LIVELLI, type Esercizio, type Livello } from './tipi';

const finoA = (l: Livello, max: Livello) => ORDINE_LIVELLI.indexOf(l) <= ORDINE_LIVELLI.indexOf(max);

function dallEsercizio(e: Esercizio): string[] {
  switch (e.tipo) {
    case 'scelta': {
      const giusta = e.opzioni[e.corretta];
      return /[a-z]{3}/.test(giusta) && !/[àèéìòù]/.test(giusta) ? [giusta] : [];
    }
    case 'completa':
      return e.risposte.map((r) => e.frase.replace('___', r));
    case 'traduci':
      return e.risposte;
    case 'riordina':
      return [e.soluzione, ...(e.alternative ?? [])];
    case 'dettato':
      return [e.testo];
    case 'ascolta':
      return typeof e.audio === 'string' ? [e.audio] : e.audio.map((r) => r.en);
    case 'leggi':
      return [e.testo];
    case 'rispondi':
      return [e.esempio, e.domanda];
  }
}

/** The correct English sentences in the content up to level `max` (included). */
export function frasiInglesi(max: Livello = 'C2'): string[] {
  const tutte = [
    ...LEZIONI.filter((l) => finoA(l.corso.livello, max)).flatMap((l) => l.esercizi.flatMap(dallEsercizio)),
    ...[...ASCOLTI, ...PARLATI].filter((s) => finoA(s.livello, max)).flatMap((s) => s.esercizi.flatMap(dallEsercizio)),
    ...SCHEDE.filter((s) => finoA(s.livello, max)).flatMap((s) => [
      ...s.esempi.map((e) => e.en),
      ...(s.attenzione ?? []).flatMap((a) => a.giusto.split(' / ')),
      ...(s.parole ?? []).flatMap((p) => p.en.split(/\s*[/,]\s*/)),
    ]),
  ];
  return [...new Set(tutte.map((t) => t.replace(/\s*\(.*\)$/, '').trim()).filter(Boolean))];
}

function italianoDellEsercizio(e: Esercizio): (string | undefined)[] {
  const comuni = [e.consegna, e.spiegazione];
  switch (e.tipo) {
    case 'traduci':
      return [...comuni, e.testo];
    case 'completa':
      return [...comuni, e.traduzione];
    case 'riordina':
    case 'dettato':
    case 'leggi':
      return [...comuni, e.traduzione];
    case 'ascolta':
      return [...comuni, e.domanda, ...(typeof e.audio === 'string' ? [] : e.audio.map((r) => r.it))];
    default:
      return comuni;
  }
}

/**
 * The hand-written Italian texts in the content up to level `max`, in pieces: the parts in quotes,
 * brackets or ==highlighted== (often English) split the text and are left out. They serve to know how Italian words are spelled and what gender they have.
 */
export function testiItaliani(max: Livello = 'C2'): string[] {
  const tutti = [
    ...LEZIONI.filter((l) => finoA(l.corso.livello, max)).flatMap((l) => l.esercizi.flatMap(italianoDellEsercizio)),
    ...[...ASCOLTI, ...PARLATI].filter((s) => finoA(s.livello, max)).flatMap((s) => s.esercizi.flatMap(italianoDellEsercizio)),
    ...SCHEDE.filter((s) => finoA(s.livello, max)).flatMap((s) => [
      s.regola,
      ...s.punti,
      ...s.esempi.map((e) => e.it),
      ...(s.attenzione ?? []).map((a) => a.nota),
      ...(s.parole ?? []).map((p) => p.it),
    ]),
  ];
  return tutti
    .filter((t): t is string => !!t)
    .flatMap((t) => t.split(/==[^=]*==|"[^"]*"|«[^»]*»|“[^”]*”|\([^)]*\)/))
    .map((t) => t.trim())
    .filter(Boolean);
}
