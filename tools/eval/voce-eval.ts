// Phase 3 — voice test bench on the Mac: the app's speeds, the two voices, the timings.
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/voce-eval.ts
// Writes the WAVs to tools/eval/results/voce/ to listen to them.
import * as sdk from '@qvac/sdk';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pcm16ToWav } from '../../src/ai/wav.ts';
import { TTS_MODEL } from '../../src/ai/models.ts';
import { VELOCITA } from '../../src/ai/voce-logica.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'results', 'voce');
mkdirSync(outDir, { recursive: true });
const S = sdk as unknown as Record<string, never>;

const FRASE = 'Hello, my name is Anna. I am from Rome, and I am a teacher.';
// The app's three speeds with the female voice, and the male voice of the dialogues.
const PROVE = [
  { voce: 'F1', velocita: VELOCITA.lenta.voce },
  { voce: 'F1', velocita: VELOCITA.normale.voce },
  { voce: 'M1', velocita: VELOCITA.normale.voce },
];

async function prova(voce: string, velocita: number) {
  let t = Date.now();
  const id = await sdk.loadModel({
    modelSrc: S[TTS_MODEL],
    modelType: 'tts',
    modelConfig: { ttsEngine: 'supertonic', language: 'en', voice: voce, ttsSpeed: velocita } as never,
  });
  const caricamento = Date.now() - t;
  const tempi: number[] = [];
  let secondi = 0;
  for (let i = 0; i < 2; i++) {
    t = Date.now();
    const res = sdk.textToSpeech({ modelId: id, text: FRASE, inputType: 'text', stream: false } as never) as any;
    const pcm: number[] = await res.buffer;
    const rate: number = (await res.sampleRate) ?? 44100;
    tempi.push(Date.now() - t);
    secondi = pcm.length / rate;
    if (i === 0) writeFileSync(join(outDir, `${voce}-${velocita}.wav`), pcm16ToWav(pcm, rate));
  }
  console.log(
    `${voce} velocità ${velocita}: caricamento ${caricamento} ms · audio ${secondi.toFixed(2)} s · generazione ${tempi.join(' / ')} ms`,
  );
  return id;
}

for (const p of PROVE) {
  const id = await prova(p.voce, p.velocita);
  await sdk.unloadModel({ modelId: id, clearStorage: false });
}
process.exit(0);
