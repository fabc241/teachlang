// A time limit for the models on the phone. When iOS runs low on memory it takes away from the model
// pieces of its weights, which then have to be read back from disk for every word: an answer that usually
// arrives in 2–7 seconds takes 25–100 (measured on iPhone 13). Better a fallback sentence right away.

/**
 * The character's line: normal answers finish in 3–12 seconds; in a long C2 conversation
 * the first word can arrive after 12 seconds even when everything is fine.
 */
export const LIMITE_BATTUTA = { primaParolaMs: 15_000, totaleMs: 25_000 };

/** The character's voice: it usually starts speaking within 3 seconds. The text is already on screen. */
export const LIMITE_VOCE = { totaleMs: 10_000 };

export type Limite = {
  /** A promise that resolves when time runs out (never, if the work finishes first). */
  scaduto: Promise<void>;
  /** The first word has arrived: from now on only the total limit counts. */
  arrivato: () => void;
  /** Has time run out? */
  eScaduto: () => boolean;
  /** The work is done: the timers stop. */
  fine: () => void;
};

/**
 * Starts the limit: it expires if nothing arrives within `primaParolaMs`, or if the whole thing exceeds `totaleMs`.
 * On expiry it calls `onScaduto` (to stop the work) exactly once.
 */
export function limiteDiTempo(limiti: { primaParolaMs?: number; totaleMs: number }, onScaduto: () => void = () => {}): Limite {
  let scaduto = false;
  let chiuso = false;
  let risolvi: () => void = () => {};
  const promessa = new Promise<void>((r) => (risolvi = r));
  let primo: ReturnType<typeof setTimeout> | null = null;
  const pulisci = () => {
    if (primo) clearTimeout(primo);
    primo = null;
    clearTimeout(totale);
  };
  const scadi = () => {
    if (scaduto || chiuso) return;
    scaduto = true;
    pulisci();
    onScaduto();
    risolvi();
  };
  const totale = setTimeout(scadi, limiti.totaleMs);
  if (limiti.primaParolaMs !== undefined && limiti.primaParolaMs < limiti.totaleMs) primo = setTimeout(scadi, limiti.primaParolaMs);
  return {
    scaduto: promessa,
    arrivato: () => {
      if (primo) clearTimeout(primo);
      primo = null;
    },
    eScaduto: () => scaduto,
    fine: () => {
      chiuso = true;
      pulisci();
    },
  };
}
