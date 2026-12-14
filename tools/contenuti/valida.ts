// Course content check: `npm run valida`.
// Prints how much content there is per level and every problem found; exits with an error if there is at least one.

import { riepilogo, validaContenuti } from '../../src/content/valida';

console.log('Livello  Unità  Lezioni  Esercizi  Schede  Ascolto  Parlato  Scrittura  Domande test d\'ingresso');
for (const r of riepilogo()) {
  console.log(
    `${r.livello.padEnd(9)}${String(r.unita).padEnd(7)}${String(r.lezioni).padEnd(9)}${String(r.esercizi).padEnd(10)}${String(r.schede).padEnd(8)}${String(r.ascolti).padEnd(9)}${String(r.parlati).padEnd(9)}${String(r.tracce).padEnd(11)}${r.domandeIngresso}`,
  );
}

const problemi = validaContenuti();
if (problemi.length === 0) {
  console.log('\nNessun problema: ogni esercizio ha la consegna in italiano e risposte valide, niente doppioni.');
} else {
  console.log(`\n${problemi.length} problemi:`);
  for (const p of problemi) console.log(`- ${p.dove}: ${p.cosa}`);
  process.exitCode = 1;
}
