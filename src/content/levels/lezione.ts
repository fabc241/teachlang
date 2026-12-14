import type { Esercizio, Lezione } from '../tipi';

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

/** A lesson: the exercises take their id from their position (a2-u1-l1-e1, -e2…). */
export function lezione(id: string, dati: Omit<Lezione, 'id' | 'esercizi'>, esercizi: SenzaId<Esercizio>[]): Lezione {
  return { id, ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}
