// Speaking test bench on the Mac: sentences read by a Mac voice → Whisper (the same model
// as the app) → word-by-word score (src/ai/scoring.ts).
//
// Voices: Alice (Italian: reads English with a strong Italian accent) and Daniel (English).
// Cases: sentence said right, said halfway (word skipped or wrong), different sentence, silence,
// and free answers ("Answer aloud").
//
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/parlato-eval.ts
// The audio files stay in tools/eval/results/parlato/ (they can be listened to).

import * as sdk from '@qvac/sdk';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASR_MODEL, VAD_MODEL, WHISPER_CONFIG_PARLATO } from '../../src/ai/models.ts';
import { SOGLIA_GIUSTO, nienteSentito, paroleDaToken, valutaParlato, valutaRisposta, type Punteggio, type Sentito } from '../../src/ai/scoring.ts';

const qui = dirname(fileURLToPath(import.meta.url));
const cartella = join(qui, 'results', 'parlato');
mkdirSync(cartella, { recursive: true });
const S = sdk as unknown as Record<string, never>;

type Atteso = 'giusto' | 'sbagliato' | 'niente';
type Caso = { voce: 'Alice' | 'Daniel'; detto: string; frase?: string; risposte?: string[]; atteso: Atteso; nota: string };

const CASI: Caso[] = [
  // Read aloud, said right
  { voce: 'Alice', detto: 'Good morning!', frase: 'Good morning!', atteso: 'giusto', nota: 'giusta' },
  { voce: 'Alice', detto: 'Hello, my name is Anna.', frase: 'Hello, my name is Anna.', atteso: 'giusto', nota: 'giusta' },
  { voce: 'Alice', detto: 'How old are you?', frase: 'How old are you?', atteso: 'giusto', nota: 'giusta' },
  { voce: 'Alice', detto: "I'm twenty-five years old.", frase: "I'm twenty-five years old.", atteso: 'giusto', nota: 'giusta (numero)' },
  { voce: 'Alice', detto: 'Two children and three women.', frase: 'Two children and three women.', atteso: 'giusto', nota: 'giusta (th)' },
  { voce: 'Alice', detto: 'Those shoes are beautiful.', frase: 'Those shoes are beautiful.', atteso: 'giusto', nota: 'giusta' },
  { voce: 'Alice', detto: 'Our parents are at home.', frase: 'Our parents are at home.', atteso: 'giusto', nota: 'giusta' },
  { voce: 'Daniel', detto: 'Those shoes are beautiful.', frase: 'Those shoes are beautiful.', atteso: 'giusto', nota: 'giusta, madrelingua' },
  { voce: 'Daniel', detto: 'Our parents are at home.', frase: 'Our parents are at home.', atteso: 'giusto', nota: 'giusta, madrelingua' },
  // Said halfway
  { voce: 'Alice', detto: 'How are you?', frase: 'How old are you?', atteso: 'sbagliato', nota: 'parola saltata (old)' },
  { voce: 'Alice', detto: 'My sister is nurse.', frase: 'My sister is a nurse.', atteso: 'sbagliato', nota: 'articolo saltato (a)' },
  { voce: 'Alice', detto: 'These book are new.', frase: 'These books are new.', atteso: 'sbagliato', nota: 'plurale sbagliato (book)' },
  { voce: 'Daniel', detto: 'He is at home.', frase: "He isn't at home.", atteso: 'sbagliato', nota: 'negazione saltata' },
  // Different sentence
  { voce: 'Alice', detto: 'See you tomorrow.', frase: 'Nice to meet you.', atteso: 'sbagliato', nota: 'frase diversa' },
  { voce: 'Alice', detto: 'That is my pen.', frase: 'This is my phone.', atteso: 'sbagliato', nota: 'due parole diverse' },
  // Answer aloud
  { voce: 'Alice', detto: 'My name is Sarah.', risposte: ['My name is *.', "I'm *.", "It's *."], atteso: 'giusto', nota: 'risposta libera (nome)' },
  { voce: 'Alice', detto: "I'm thirty years old.", risposte: ["I'm # years old.", "I'm #."], atteso: 'giusto', nota: 'risposta con numero' },
  { voce: 'Alice', detto: "I'm from Italy.", risposte: ["I'm from Italy.", "I'm Italian.", 'From Italy.'], atteso: 'giusto', nota: 'risposta' },
  { voce: 'Daniel', detto: 'No, they are not.', risposte: ["No, they aren't.", "No, they're not."], atteso: 'giusto', nota: 'risposta (forma estesa)' },
  { voce: 'Alice', detto: 'I live in Rome.', risposte: ["I'm # years old.", "I'm #."], atteso: 'sbagliato', nota: 'risposta fuori tema' },
  // Silence
  { voce: 'Alice', detto: '[[slnc 2500]]', frase: 'Hello!', atteso: 'niente', nota: 'silenzio' },
];

const t0 = Date.now();
const asr = await sdk.loadModel({ modelSrc: S[ASR_MODEL], modelType: 'whisper', modelConfig: { ...WHISPER_CONFIG_PARLATO, vadModelSrc: S[VAD_MODEL] } as never });
console.log(`Whisper caricato in ${((Date.now() - t0) / 1000).toFixed(1)} s\n`);

const colore = (p: Punteggio) =>
  p.parole.map((x) => (x.segno ? x.testo : x.stato === 'giusta' ? x.testo : x.stato === 'quasi' ? `~${x.testo}~` : `[${x.testo}${x.sentita ? `→${x.sentita}` : ''}]`)).join(' ');

let giusti = 0;
const righe: string[] = [];
for (const [i, c] of CASI.entries()) {
  const file = join(cartella, `${i + 1}-${c.voce}.wav`);
  execFileSync('say', ['-v', c.voce, '-r', c.voce === 'Alice' ? '150' : '160', '-o', file, '--data-format=LEI16@16000', c.detto]);
  const t = Date.now();
  const segmenti = (await sdk.transcribe({ modelId: asr, audioChunk: file, metadata: true } as never)) as unknown as {
    text: string;
    tokens?: { text: string; probability: number }[];
  }[];
  const ms = Date.now() - t;
  const sentito: Sentito = {
    testo: segmenti.map((s) => s.text).join(' ').trim(),
    parole: segmenti.flatMap((s) => paroleDaToken(s.tokens ?? [])),
  };
  const niente = nienteSentito(sentito);
  const p = c.risposte ? valutaRisposta(c.risposte, sentito) : valutaParlato(c.frase!, sentito);
  const esito: Atteso = niente ? 'niente' : p.punteggio >= SOGLIA_GIUSTO ? 'giusto' : 'sbagliato';
  const ok = esito === c.atteso;
  if (ok) giusti++;
  const riga = `${ok ? '✓' : '✗'} #${i + 1} ${c.voce.padEnd(6)} ${c.nota}\n    detto: "${c.detto}"  sentito: "${sentito.testo}" (${ms} ms)\n    ${niente ? 'niente sentito' : `${p.punteggio}/100 → ${esito}`}  ${niente ? '' : colore(p)}\n    sicurezza: ${sentito.parole?.map((w) => `${w.testo} ${(w.probabilita ?? 1).toFixed(2)}`).join(', ')}`;
  console.log(riga);
  righe.push(riga);
}
const riepilogo = `\n${giusti}/${CASI.length} casi giudicati come previsto (soglia ${SOGLIA_GIUSTO}).`;
console.log(riepilogo);
writeFileSync(join(qui, 'report-parlato.txt'), righe.join('\n') + '\n' + riepilogo + '\n');
await sdk.unloadModel({ modelId: asr, clearStorage: false });
process.exit(0);
