// Adaptive placement test: 15 questions. It starts from A2; after a right answer the next question
// is from the level above, after a wrong one (or "I don't know") from the level below.
// This way the questions cluster around the student's real level.
// The estimated level is the highest with at least 2 questions and at least 60% right answers.

import type { DomandaIngresso } from '../content/ingresso';
import { ORDINE_LIVELLI, type Livello } from '../content/tipi';
import { mescola } from './sessione';

export const DOMANDE_TEST_INGRESSO = 15;
export const LIVELLO_DI_PARTENZA: Livello = 'A2';
const MINIMO_DOMANDE = 2;
const SOGLIA = 0.6;

export type RispostaIngresso = { id: string; livello: Livello; giusta: boolean };

const indice = (l: Livello) => ORDINE_LIVELLI.indexOf(l);
const clampLivello = (i: number) => ORDINE_LIVELLI[Math.max(0, Math.min(ORDINE_LIVELLI.length - 1, i))];

/** The level of the next question, from the answers given so far. */
export function livelloProssimo(risposte: RispostaIngresso[]): Livello {
  const ultima = risposte[risposte.length - 1];
  if (!ultima) return LIVELLO_DI_PARTENZA;
  return clampLivello(indice(ultima.livello) + (ultima.giusta ? 1 : -1));
}

/**
 * The next question, or null if the test is over. If the questions of that level have run out
 * the closest level is taken (on a tie, the one below).
 */
export function prossimaDomanda(
  risposte: RispostaIngresso[],
  domande: DomandaIngresso[],
  casuale: () => number = Math.random,
): DomandaIngresso | null {
  if (risposte.length >= DOMANDE_TEST_INGRESSO) return null;
  const fatte = new Set(risposte.map((r) => r.id));
  const libere = domande.filter((d) => !fatte.has(d.id));
  if (libere.length === 0) return null;
  const voluto = indice(livelloProssimo(risposte));
  const distanza = (d: DomandaIngresso) => Math.abs(indice(d.livello) - voluto) * 2 + (indice(d.livello) > voluto ? 1 : 0);
  const migliore = Math.min(...libere.map(distanza));
  return mescola(libere.filter((d) => distanza(d) === migliore), casuale)[0];
}

/** Questions and right answers per level. */
export function perLivello(risposte: RispostaIngresso[]): Record<Livello, { fatte: number; giuste: number }> {
  const conti = Object.fromEntries(ORDINE_LIVELLI.map((l) => [l, { fatte: 0, giuste: 0 }])) as Record<Livello, { fatte: number; giuste: number }>;
  for (const r of risposte) {
    conti[r.livello].fatte++;
    if (r.giusta) conti[r.livello].giuste++;
  }
  return conti;
}

/** The estimated level: the highest with at least 2 questions and 60% right; otherwise A1. */
export function livelloStimato(risposte: RispostaIngresso[]): Livello {
  const conti = perLivello(risposte);
  for (const l of [...ORDINE_LIVELLI].reverse()) {
    const { fatte, giuste } = conti[l];
    if (fatte >= MINIMO_DOMANDE && giuste / fatte >= SOGLIA) return l;
  }
  return 'A1';
}
