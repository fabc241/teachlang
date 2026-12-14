import { ASCOLTI_A1 } from './ascolto/a1';
import { ASCOLTI_A2 } from './ascolto/a2';
import { ASCOLTI_B1 } from './ascolto/b1';
import { ASCOLTI_B2 } from './ascolto/b2';
import { ASCOLTI_C1 } from './ascolto/c1';
import { ASCOLTI_C2 } from './ascolto/c2';
import { CACCIA_A1, SCIOGLILINGUA_A1, VOCABOLARIO_A1 } from './giochi/a1';
import { CACCIA_A2, VOCABOLARIO_A2 } from './giochi/a2';
import { CACCIA_B1, VOCABOLARIO_B1 } from './giochi/b1';
import { CACCIA_B2, VOCABOLARIO_B2 } from './giochi/b2';
import { CACCIA_C1, VOCABOLARIO_C1 } from './giochi/c1';
import { CACCIA_C2, VOCABOLARIO_C2 } from './giochi/c2';
import { PARLATI_A1 } from './parlato/a1';
import { PARLATI_A2 } from './parlato/a2';
import { PARLATI_B1 } from './parlato/b1';
import { PARLATI_B2 } from './parlato/b2';
import { PARLATI_C1 } from './parlato/c1';
import { PARLATI_C2 } from './parlato/c2';
import { CORSO_A1 } from './levels/a1';
import { CORSO_A2 } from './levels/a2';
import { CORSO_B1 } from './levels/b1';
import { CORSO_B2 } from './levels/b2';
import { CORSO_C1 } from './levels/c1';
import { CORSO_C2 } from './levels/c2';
import { SCHEDE_A1 } from './schede/a1';
import { TRACCE_A1 } from './scrittura/a1';
import { TRACCE_A2 } from './scrittura/a2';
import { TRACCE_B1 } from './scrittura/b1';
import { TRACCE_B2 } from './scrittura/b2';
import { TRACCE_C1 } from './scrittura/c1';
import { TRACCE_C2 } from './scrittura/c2';
import { SCHEDE_A2 } from './schede/a2';
import { SCHEDE_B1 } from './schede/b1';
import { SCHEDE_B2 } from './schede/b2';
import { SCHEDE_C1 } from './schede/c1';
import { SCHEDE_C2 } from './schede/c2';
import type { Ascolto, Corso, ErroreDaTrovare, Esercizio, Lezione, Livello, Parlato, Scioglilingua, TipoEsercizio, Traccia, Unita, Vocabolo } from './tipi';
import { mescola } from '../engine/sessione';

export * from './tipi';
export * from './scenari';

export const CORSI: Corso[] = [CORSO_A1, CORSO_A2, CORSO_B1, CORSO_B2, CORSO_C1, CORSO_C2];
export const SCHEDE = [...SCHEDE_A1, ...SCHEDE_A2, ...SCHEDE_B1, ...SCHEDE_B2, ...SCHEDE_C1, ...SCHEDE_C2];
/** Listening exercises (Practice → Listening). */
export const ASCOLTI: Ascolto[] = [...ASCOLTI_A1, ...ASCOLTI_A2, ...ASCOLTI_B1, ...ASCOLTI_B2, ...ASCOLTI_C1, ...ASCOLTI_C2];
export const ascoltoPerId = (id: string) => ASCOLTI.find((a) => a.id === id);
/** Speaking exercises (Practice → Speaking). */
export const PARLATI: Parlato[] = [...PARLATI_A1, ...PARLATI_A2, ...PARLATI_B1, ...PARLATI_B2, ...PARLATI_C1, ...PARLATI_C2];
export const parlatoPerId = (id: string) => PARLATI.find((p) => p.id === id);
/** Writing prompts (Practice → Writing). */
export const TRACCE: Traccia[] = [...TRACCE_A1, ...TRACCE_A2, ...TRACCE_B1, ...TRACCE_B2, ...TRACCE_C1, ...TRACCE_C2];
export const tracciaPerId = (id: string) => TRACCE.find((t) => t.id === id);
/** Games: the words, the tongue twisters and the Spot the mistake sentences. */
export const VOCABOLARIO: Vocabolo[] = [...VOCABOLARIO_A1, ...VOCABOLARIO_A2, ...VOCABOLARIO_B1, ...VOCABOLARIO_B2, ...VOCABOLARIO_C1, ...VOCABOLARIO_C2];
export const SCIOGLILINGUA: Scioglilingua[] = [...SCIOGLILINGUA_A1];
export const CACCIA: ErroreDaTrovare[] = [...CACCIA_A1, ...CACCIA_A2, ...CACCIA_B1, ...CACCIA_B2, ...CACCIA_C1, ...CACCIA_C2];

/**
 * The questions on a dialogue are several exercises with the same audio: the dialogue text is shown only
 * after the last one, otherwise it would give away the answers to the others.
 */
export function ultimaSulDialogo(e: Esercizio): boolean {
  if (e.tipo !== 'ascolta' || typeof e.audio === 'string') return true;
  const stesse = ASCOLTI.flatMap((a) => a.esercizi).filter((x) => x.tipo === 'ascolta' && x.audio === e.audio);
  return stesse.length === 0 || stesse[stesse.length - 1].id === e.id;
}

export const CONSEGNE: Record<TipoEsercizio, string> = {
  scelta: 'Scegli la risposta giusta.',
  completa: 'Completa la frase.',
  traduci: 'Traduci in inglese.',
  riordina: 'Metti le parole in ordine.',
  dettato: 'Ascolta e scrivi quello che senti.',
  ascolta: 'Ascolta e scegli la risposta giusta.',
  leggi: 'Leggi la frase ad alta voce.',
  rispondi: 'Ascolta la domanda e rispondi a voce.',
};

export const consegna = (e: Esercizio) => e.consegna ?? CONSEGNE[e.tipo];

export type LezioneNelCorso = Lezione & { unita: Unita; corso: Corso; posizione: number };
export type UnitaNelCorso = Unita & { corso: Corso; posizione: number };

/** All the lessons, in the order they are studied. */
export const LEZIONI: LezioneNelCorso[] = CORSI.flatMap((corso) =>
  corso.unita.flatMap((unita) => unita.lezioni.map((l) => ({ ...l, unita, corso }))),
).map((l, posizione) => ({ ...l, posizione }));

/** All the units, of all levels, in the order they are studied. */
export const UNITA: UnitaNelCorso[] = CORSI.flatMap((corso) => corso.unita.map((u) => ({ ...u, corso }))).map((u, posizione) => ({ ...u, posizione }));

export const lezionePerId = (id: string) => LEZIONI.find((l) => l.id === id);
export const unitaPerId = (id: string) => UNITA.find((u) => u.id === id);
export const schedaPerId = (id: string) => SCHEDE.find((s) => s.id === id);

/** The levels that already have a course. */
export const LIVELLI_CON_CORSO: Livello[] = CORSI.map((c) => c.livello);

// ───────── Path: lessons, end-of-unit tests and passed units ─────────

/**
 * Where the student is. `testUnita` says which end-of-unit tests they have passed
 * (also "passed" via the placement test): each unit unlocks by passing the test of the one before.
 */
export type Avanzamento = {
  lezioni: Record<string, unknown>;
  testUnita?: Record<string, { superato: boolean } | undefined>;
};

export const unitaSuperata = (unitaId: string, a: Avanzamento) => !!a.testUnita?.[unitaId]?.superato;

/** A unit is reached if it is the first, if it is passed or if the one before is passed. */
export function unitaRaggiunta(unitaId: string, a: Avanzamento): boolean {
  const u = unitaPerId(unitaId);
  if (!u) return false;
  if (u.posizione === 0 || unitaSuperata(u.id, a)) return true;
  if (unitaSuperata(UNITA[u.posizione - 1].id, a)) return true;
  // Anyone who already did a lesson in this unit (before tests existed) finds it unlocked.
  return u.lezioni.some((l) => !!a.lezioni[l.id]);
}

/**
 * A lesson is unlocked if it is already done, or if its unit is reached and the previous lesson
 * (in the same unit) is done. In a passed unit all lessons are unlocked.
 */
export function lezioneAperta(id: string, a: Avanzamento): boolean {
  const l = lezionePerId(id);
  if (!l) return false;
  if (a.lezioni[id] || unitaSuperata(l.unita.id, a)) return true;
  if (!unitaRaggiunta(l.unita.id, a)) return false;
  const i = l.unita.lezioni.findIndex((x) => x.id === id);
  return i === 0 || !!a.lezioni[l.unita.lezioni[i - 1].id];
}

/** A unit's test can be taken as soon as the unit is reached: someone who already knows it all can skip it. */
export const testAperto = (unitaId: string, a: Avanzamento) => unitaRaggiunta(unitaId, a);

/** The test is "the next step" when all the unit's lessons are done. */
export const lezioniFinite = (u: Unita, a: Avanzamento) => u.lezioni.every((l) => !!a.lezioni[l.id]);

export type Passo = { tipo: 'lezione'; lezione: LezioneNelCorso } | { tipo: 'test'; unita: UnitaNelCorso };

/**
 * The next step in the path: the first lesson to do in a unit not yet passed,
 * or the unit's test when the lessons are finished. Null if everything is passed.
 */
export function prossimoPasso(a: Avanzamento): Passo | null {
  for (const u of UNITA) {
    if (unitaSuperata(u.id, a)) continue;
    const lezione = LEZIONI.find((l) => l.unita.id === u.id && !a.lezioni[l.id]);
    if (lezione) return { tipo: 'lezione', lezione };
    return { tipo: 'test', unita: u };
  }
  return null;
}

/** The first lesson not yet completed (or null if you have done them all). */
export function prossimaLezione(completate: Record<string, unknown>): LezioneNelCorso | null {
  return LEZIONI.find((l) => !completate[l.id]) ?? null;
}

/** The exercises of the completed lessons, for review. */
export function eserciziDaRipassare(completate: Record<string, unknown>): Esercizio[] {
  return LEZIONI.filter((l) => completate[l.id]).flatMap((l) => l.esercizi);
}

// ───────── End-of-unit test ─────────

export const DOMANDE_TEST_UNITA = 10;
/** Percentage of right answers (at the first and only attempt) to pass the test. */
export const SOGLIA_TEST_UNITA = 70;

/**
 * The test questions: exercises from the unit's lessons, taken in turn from each lesson
 * (so all the topics are there), up to 10, in random order.
 */
export function eserciziTestUnita(u: Unita, casuale: () => number = Math.random): Esercizio[] {
  const mazzi = u.lezioni.map((l) => mescola(l.esercizi, casuale));
  const scelti: Esercizio[] = [];
  for (let giro = 0; scelti.length < DOMANDE_TEST_UNITA && mazzi.some((m) => m.length > giro); giro++) {
    for (const m of mazzi) if (m[giro] && scelti.length < DOMANDE_TEST_UNITA) scelti.push(m[giro]);
  }
  return mescola(scelti, casuale);
}
