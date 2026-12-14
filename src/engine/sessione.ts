// Progress of a lesson: wrong exercises go back to the end of the queue,
// until the student solves them all. Pure logic, without React.

export type Sessione = {
  /** Indices of the exercises still to do; the first is the one on screen. */
  coda: number[];
  totale: number;
  risolti: number;
  errori: number;
  /** Exercises got wrong at least once. */
  sbagliati: number[];
};

export function nuovaSessione(totale: number): Sessione {
  return { coda: Array.from({ length: totale }, (_, i) => i), totale, risolti: 0, errori: 0, sbagliati: [] };
}

export function rispondi(s: Sessione, corretto: boolean): Sessione {
  const [attuale, ...resto] = s.coda;
  if (attuale === undefined) return s;
  if (corretto) return { ...s, coda: resto, risolti: s.risolti + 1 };
  return {
    ...s,
    coda: [...resto, attuale],
    errori: s.errori + 1,
    sbagliati: s.sbagliati.includes(attuale) ? s.sbagliati : [...s.sbagliati, attuale],
  };
}

/** Test: every exercise is done only once; wrong ones do not come back. */
export function rispondiUnaVolta(s: Sessione, corretto: boolean): Sessione {
  const [attuale, ...resto] = s.coda;
  if (attuale === undefined) return s;
  if (corretto) return { ...s, coda: resto, risolti: s.risolti + 1 };
  return { ...s, coda: resto, risolti: s.risolti + 1, errori: s.errori + 1, sbagliati: [...s.sbagliati, attuale] };
}

/**
 * Speaking: wrong, but the student retries it straight away. It counts as an error (no more "first time")
 * and stays at the top of the queue.
 */
export function riprovaSubito(s: Sessione): Sessione {
  const [attuale] = s.coda;
  if (attuale === undefined) return s;
  return { ...s, errori: s.errori + 1, sbagliati: s.sbagliati.includes(attuale) ? s.sbagliati : [...s.sbagliati, attuale] };
}

export const finita = (s: Sessione) => s.coda.length === 0;
export const avanzamento = (s: Sessione) => (s.totale === 0 ? 1 : s.risolti / s.totale);
/** Exercises got right first time, out of the total. */
export const primoColpo = (s: Sessione) => s.totale - s.sbagliati.length;

/** Shuffles deterministically if a seed is passed (useful in tests). */
export function mescola<T>(lista: readonly T[], casuale: () => number = Math.random): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(casuale() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
