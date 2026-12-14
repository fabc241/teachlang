// Progress along the Course path: end-of-unit tests and placement test.
// Pure functions, like logica.ts; here the content (units and levels) is needed.

import { ORDINE_LIVELLI, SOGLIA_TEST_UNITA, UNITA, unitaPerId, type Livello } from '../content';
import { XP, aggiungiXp, type Progressi } from './logica';

const piuAlto = (a: Livello, b: Livello) => (ORDINE_LIVELLI.indexOf(a) >= ORDINE_LIVELLI.indexOf(b) ? a : b);

/**
 * A finished end-of-unit test. Passed (70% or more) it unlocks the next unit; if the next unit is at a
 * higher level, the student's level (for the Prof and the games) goes up.
 */
export function registraTestUnita(
  p: Progressi,
  unitaId: string,
  giuste: number,
  totale: number,
  oggi: string,
): { progressi: Progressi; xp: number; superato: boolean } {
  const prima = p.testUnita[unitaId];
  const punteggio = totale ? Math.round((giuste / totale) * 100) : 0;
  const superato = punteggio >= SOGLIA_TEST_UNITA;
  const primaVoltaSuperato = superato && !prima?.superato;
  const xp = primaVoltaSuperato ? XP.testSuperato : XP.ripetizione;
  const u = unitaPerId(unitaId);
  const dopo = u ? UNITA[u.posizione + 1] : undefined;
  const livello = superato && dopo ? piuAlto(p.livello, dopo.corso.livello) : p.livello;
  return {
    xp,
    superato,
    progressi: {
      ...aggiungiXp(p, xp, oggi),
      livello,
      testUnita: {
        ...p.testUnita,
        [unitaId]: {
          migliorPunteggio: Math.max(prima?.migliorPunteggio ?? 0, punteggio),
          superato: superato || !!prima?.superato,
          volte: (prima?.volte ?? 0) + 1,
          ultimaVolta: oggi,
          ...(prima?.dalTestIngresso ? { dalTestIngresso: true } : {}),
        },
      },
    },
  };
}

/**
 * The placement test result: the units of the levels below the estimated one become passed
 * (they can always be reviewed) and the student's level becomes the estimated one.
 * It never takes anything away: an already passed unit stays passed.
 */
export function applicaIngresso(p: Progressi, livello: Livello, oggi: string): Progressi {
  const sotto = UNITA.filter((u) => ORDINE_LIVELLI.indexOf(u.corso.livello) < ORDINE_LIVELLI.indexOf(livello));
  const testUnita = { ...p.testUnita };
  for (const u of sotto) {
    if (testUnita[u.id]?.superato) continue;
    testUnita[u.id] = { migliorPunteggio: testUnita[u.id]?.migliorPunteggio ?? 0, superato: true, volte: testUnita[u.id]?.volte ?? 0, ultimaVolta: oggi, dalTestIngresso: true };
  }
  return { ...p, testUnita, livello, ingresso: { livello, giorno: oggi }, benvenutoVisto: true };
}
