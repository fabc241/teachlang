// Audio test bench on the Mac: TTS (Supertonic) → WAV → Whisper.
// Verifies the audio chain and measures timings. Usage: node tools/eval/audio-roundtrip.ts
import * as sdk from '@qvac/sdk';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pcm16ToWav } from '../../src/ai/wav.ts';
import { ASR_MODEL, VAD_MODEL, TTS_MODEL, WHISPER_CONFIG, TTS_CONFIG } from '../../src/ai/models.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'results', 'audio');
mkdirSync(outDir, { recursive: true });
const S = sdk as unknown as Record<string, never>;

const sentences = [
  'Hello, my name is Anna and I live in Rome.',
  'I have been studying English since last September.',
  'Could you tell me the way to the station, please?',
  'If I had more time, I would travel around the world.',
  'Never have I seen such a beautiful sunset.',
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
function wordAccuracy(ref: string, hyp: string) {
  const r = norm(ref), h = norm(hyp);
  const d = Array.from({ length: r.length + 1 }, (_, i) => [i, ...Array(h.length).fill(0)]);
  for (let j = 1; j <= h.length; j++) d[0][j] = j;
  for (let i = 1; i <= r.length; i++)
    for (let j = 1; j <= h.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1));
  return Math.max(0, 1 - d[r.length][h.length] / r.length);
}

let t = Date.now();
const tts = await sdk.loadModel({ modelSrc: S[TTS_MODEL], modelType: 'tts', modelConfig: TTS_CONFIG as never });
console.log(`▸ TTS caricato in ${((Date.now() - t) / 1000).toFixed(1)} s`);
t = Date.now();
const asr = await sdk.loadModel({
  modelSrc: S[ASR_MODEL],
  modelType: 'whisper',
  modelConfig: { ...WHISPER_CONFIG, vadModelSrc: S[VAD_MODEL] } as never,
});
console.log(`▸ Whisper caricato in ${((Date.now() - t) / 1000).toFixed(1)} s`);

for (const [i, text] of sentences.entries()) {
  t = Date.now();
  const res = sdk.textToSpeech({ modelId: tts, text, inputType: 'text', stream: false } as never) as any;
  const pcm: number[] = await res.buffer;
  const rate: number = (await res.sampleRate) ?? 44100;
  const ttsMs = Date.now() - t;
  const path = join(outDir, `frase-${i + 1}.wav`);
  writeFileSync(path, pcm16ToWav(pcm, rate));
  t = Date.now();
  const heard = String(await sdk.transcribe({ modelId: asr, audioChunk: path })).trim();
  const asrMs = Date.now() - t;
  console.log(
    `#${i + 1} audio ${(pcm.length / rate).toFixed(1)}s @${rate}Hz · TTS ${ttsMs}ms · ASR ${asrMs}ms · accuratezza ${(wordAccuracy(text, heard) * 100).toFixed(0)}%\n   "${heard}"`,
  );
}
await sdk.unloadModel({ modelId: tts, clearStorage: false });
await sdk.unloadModel({ modelId: asr, clearStorage: false });
process.exit(0);
