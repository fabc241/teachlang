// Prof and voice timings saved on the phone (Documents/prof-tempi.log, Documents/voce-tempi.log),
// to measure speed. Only numbers and ids: no text written by the student.

import { File, Paths } from 'expo-file-system';
import { PROVE_ATTIVE } from '../prove';

const MAX_RIGHE = 200;
const righe: Record<string, string[]> = {};
/** One write at a time: two lines arriving together do not overwrite each other. */
let coda: Promise<void> = Promise.resolve();

export function registraTempi(dati: Record<string, string | number | undefined>, nome = 'prof-tempi.log'): Promise<void> {
  // In release builds nothing is written on the phone.
  if (!PROVE_ATTIVE) return coda;
  const riga = JSON.stringify({ ora: new Date().toISOString(), ...dati });
  coda = coda.then(async () => {
    try {
      const file = new File(Paths.document, nome);
      righe[nome] ??= file.exists ? (await file.text()).split('\n').filter(Boolean) : [];
      righe[nome].push(riga);
      righe[nome] = righe[nome].slice(-MAX_RIGHE);
      if (!file.exists) file.create();
      file.write(righe[nome].join('\n') + '\n');
    } catch {
      // The log must never block the app.
    }
  });
  return coda;
}
