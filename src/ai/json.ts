// Reading the JSON written by the model: even halfway through (while it arrives) and with just one extra attempt.
// No SDK dependencies: it also runs in the tests and on the Mac (tools/eval).

/** The first complete JSON object in the text (the model sometimes writes something before or after). */
export function estraiJson(testo: string): unknown {
  const inizio = testo.indexOf('{');
  if (inizio < 0) throw new Error('Nessun JSON nella risposta');
  const fine = fineOggetto(testo, inizio);
  if (fine < 0) throw new Error('JSON incompleto');
  return JSON.parse(testo.slice(inizio, fine + 1));
}

/** Index of the } closing the object (or array) that opens at `inizio`; -1 if it is not closed yet. */
function fineOggetto(testo: string, inizio: number): number {
  let profondita = 0;
  let inStringa = false;
  for (let i = inizio; i < testo.length; i++) {
    const c = testo[i];
    if (inStringa) {
      if (c === '\\') i++;
      else if (c === '"') inStringa = false;
    } else if (c === '"') inStringa = true;
    else if (c === '{' || c === '[') profondita++;
    else if (c === '}' || c === ']') {
      profondita--;
      if (profondita === 0) return i;
    }
  }
  return -1;
}

/**
 * The already complete objects of the `chiave` array in a JSON that is still arriving
 * (e.g. the errors found so far): so they can be shown as they come.
 */
export function oggettiCompleti(testo: string, chiave: string): unknown[] {
  const m = new RegExp(`"${chiave}"\\s*:\\s*\\[`).exec(testo);
  if (!m) return [];
  const trovati: unknown[] = [];
  let i = m.index + m[0].length;
  while (i < testo.length) {
    while (i < testo.length && /[\s,]/.test(testo[i])) i++;
    if (testo[i] !== '{') break;
    const fine = fineOggetto(testo, i);
    if (fine < 0) break;
    try {
      trovati.push(JSON.parse(testo.slice(i, fine + 1)));
    } catch {
      break;
    }
    i = fine + 1;
  }
  return trovati;
}
