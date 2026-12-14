// Pronunciation check: the voice reads every sentence of the app, Whisper listens back and flags
// the words that are missing or different (e.g. "How old are you?" read as "How are you?").
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/voce-controllo.ts [only sentences containing…]
// SOLO=parlato to check only the speaking-exercise sentences, SOLO=giochi for the Games' words and tongue twisters,
// SOLO=A2 (or another level) for that level's new sentences: cards, lesson answers, Listening, Speaking, game words and Spot the mistake;
// SOLO=A2-pratica only for that level's Listening and Speaking.
import * as sdk from '@qvac/sdk';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASR_MODEL, TTS_MODEL, VAD_MODEL, WHISPER_CONFIG } from '../../src/ai/models.ts';
import { VELOCITA, pezziDaTesto, testoDaLeggere, type Pezzo, type VoceId } from '../../src/ai/voce-logica.ts';
import { pcm16ToWav } from '../../src/ai/wav.ts';
import { ASCOLTI, CACCIA, LEZIONI, PARLATI, SCHEDE, SCIOGLILINGUA, VOCABOLARIO, unitaPerId } from '../../src/content/index.ts';
import { pezziEsercizio, rispostaInInglese, voceDi } from '../../src/engine/audio.ts';
import { soluzione } from '../../src/engine/valuta.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'results', 'voce-controllo');
mkdirSync(outDir, { recursive: true });
const S = sdk as unknown as Record<string, never>;
const filtro = process.argv[2]?.toLowerCase();

// All the sentences the app has read aloud: listening exercises (with their voice) and card examples.
const chiave = (p: Pezzo) => `${p.voce}|${p.testo}`;
const tutte = new Map<string, Pezzo>();
for (const p of ASCOLTI.flatMap((a) => a.esercizi.flatMap(pezziEsercizio))) tutte.set(chiave(p), p);
// As in the app: "a / b" alternatives are read one at a time.
for (const s of SCHEDE) {
  const testi = [...s.esempi, ...(s.parole ?? [])].map((e) => e.en).concat((s.attenzione ?? []).map((a) => a.giusto));
  for (const p of testi.flatMap((t) => pezziDaTesto(t))) tutte.set(chiave(p), p);
}
// Speaking: the sentences to read, the questions and the example answers (they can be listened to as a model).
const parlato = new Map<string, Pezzo>();
for (const e of PARLATI.flatMap((s) => s.esercizi)) {
  const pezzi = [...pezziEsercizio(e), ...(e.tipo === 'rispondi' ? pezziDaTesto(e.esempio, voceDi(e.voce)) : [])];
  for (const p of pezzi) parlato.set(chiave(p), p);
}
for (const [k, p] of parlato) tutte.set(k, p);
// Games: the words (Quick listening has both voices say them), the tongue twisters and the correct Spot the mistake sentences.
const giochi = new Map<string, Pezzo>();
for (const v of VOCABOLARIO) for (const voce of ['F1', 'M1'] as VoceId[]) giochi.set(`${voce}|${v.en}`, { testo: v.en, voce });
for (const s of SCIOGLILINGUA) giochi.set(`F1|${s.en}`, { testo: s.en, voce: 'F1' });
for (const e of CACCIA) {
  const giusta = e.frase.split(' ').map((t) => (t.replace(/[^A-Za-z']/g, '') === e.sbagliata ? t.replace(e.sbagliata, e.corretta) : t)).join(' ');
  giochi.set(`F1|${giusta}`, { testo: giusta, voce: 'F1' });
}
for (const [k, p] of giochi) tutte.set(k, p);
// SOLO=A2 (a level): the level's cards, the English answers of its lessons (listened to after checking),
// the words and the Spot the mistake sentences of its units.
const livello = new Map<string, Pezzo>();
const scelta = /^([ABC][12])(-pratica)?$/.exec(process.env.SOLO ?? '');
const LIVELLO = scelta?.[1] ?? null;
const SOLO_PRATICA = !!scelta?.[2];
if (LIVELLO) {
  // The level's Listening and Speaking: the sentences read, the questions and the example answers.
  for (const e of [...ASCOLTI, ...PARLATI].filter((s) => s.livello === LIVELLO).flatMap((s) => s.esercizi)) {
    const pezzi = [...pezziEsercizio(e), ...(e.tipo === 'rispondi' ? pezziDaTesto(e.esempio, voceDi(e.voce)) : [])];
    for (const p of pezzi) livello.set(chiave(p), p);
  }
}
if (LIVELLO && !SOLO_PRATICA) {
  for (const s of SCHEDE.filter((x) => x.livello === LIVELLO)) {
    const testi = [...s.esempi, ...(s.parole ?? [])].map((e) => e.en).concat((s.attenzione ?? []).map((a) => a.giusto));
    for (const p of testi.flatMap((t) => pezziDaTesto(t))) livello.set(chiave(p), p);
  }
  for (const e of LEZIONI.filter((l) => l.corso.livello === LIVELLO).flatMap((l) => l.esercizi)) {
    if (rispostaInInglese(e)) livello.set(`F1|${soluzione(e)}`, { testo: soluzione(e), voce: 'F1' });
  }
  const delLivello = (unitaId: string) => unitaPerId(unitaId)?.corso.livello === LIVELLO;
  for (const v of VOCABOLARIO.filter((x) => delLivello(x.unitaId))) for (const voce of ['F1', 'M1'] as VoceId[]) livello.set(`${voce}|${v.en}`, { testo: v.en, voce });
  for (const e of CACCIA.filter((x) => delLivello(x.unitaId))) {
    const giusta = e.frase.split(' ').map((t) => (t.replace(/[^A-Za-z']/g, '') === e.sbagliata ? t.replace(e.sbagliata, e.corretta) : t)).join(' ');
    livello.set(`F1|${giusta}`, { testo: giusta, voce: 'F1' });
  }
}
// SOLO=parlato / SOLO=giochi / SOLO=A2: checks only those sentences.
const sorgente = process.env.SOLO === 'parlato' ? parlato : process.env.SOLO === 'giochi' ? giochi : LIVELLO ? livello : tutte;
const frasi = [...sorgente.values()].filter((p) => !filtro || p.testo.toLowerCase().includes(filtro));

// Words as Whisper writes them: numbers in digits, contractions expanded.
const NUMERI: Record<string, string> = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  twenty: '20', thirty: '30', sixty: '60',
};
const normalizza = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\b(\w+)-(one|two|three|four|five|six|seven|eight|nine)\b/g, (_, a, b) => String(Number(NUMERI[a] ?? 0) + Number(NUMERI[b] ?? 0)))
    .replace(/[^a-z0-9' ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => NUMERI[w] ?? w)
    .map((w) => w.replace(/'(s|m|re|ve|ll|d)$/, ''));

function differenze(atteso: string, sentito: string) {
  const a = normalizza(atteso);
  const h = normalizza(sentito);
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(h.length).fill(0)]);
  for (let j = 1; j <= h.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= h.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === h[j - 1] ? 0 : 1));
  return d[a.length][h.length];
}

// To compare settings: PASSI=10 (generation steps), MODELLO=<name in the QVAC registry>, VELOCITA=lenta|normale|veloce.
const sceltaVelocita = process.env.VELOCITA ?? 'normale';
const velocita = Number(sceltaVelocita) || VELOCITA[sceltaVelocita as keyof typeof VELOCITA].voce;
const passi = process.env.PASSI ? Number(process.env.PASSI) : undefined;
const modelloTts = process.env.MODELLO ?? TTS_MODEL;
const modelli = new Map<VoceId, string>();
for (const voce of ['F1', 'M1'] as VoceId[]) {
  modelli.set(
    voce,
    await sdk.loadModel({
      modelSrc: S[modelloTts],
      modelType: 'tts',
      modelConfig: { ttsEngine: 'supertonic', language: 'en', voice: voce, ttsSpeed: velocita, ...(passi && { ttsNumInferenceSteps: passi }) } as never,
    }),
  );
}
const asr = await sdk.loadModel({ modelSrc: S[ASR_MODEL], modelType: 'whisper', modelConfig: { ...WHISPER_CONFIG, vadModelSrc: S[VAD_MODEL] } as never });

let sospette = 0;
let msGenerazione = 0;
let secondiAudio = 0;
for (const [i, p] of frasi.entries()) {
  const testo = testoDaLeggere(p.testo);
  const t0 = Date.now();
  const res = sdk.textToSpeech({ modelId: modelli.get(p.voce)!, text: testo, inputType: 'text', stream: false } as never) as any;
  const pcm: number[] = await res.buffer;
  const rate: number = (await res.sampleRate) ?? 44100;
  msGenerazione += Date.now() - t0;
  secondiAudio += pcm.length / rate;
  const file = join(outDir, `${i}.wav`);
  writeFileSync(file, pcm16ToWav(pcm, rate));
  const sentito = String(await sdk.transcribe({ modelId: asr, audioChunk: file })).trim();
  const errori = differenze(testo, sentito);
  if (errori > 0) {
    sospette++;
    console.log(`✗ [${p.voce}] "${p.testo}"${testo !== p.testo ? ` (letto: "${testo}")` : ''}\n    Whisper: "${sentito}" — ${errori} parole diverse — ${i}.wav`);
  }
}
console.log(`\n${modelloTts} velocità ${velocita} passi ${passi ?? 'predefiniti'}: generazione ${(msGenerazione / 1000).toFixed(1)} s per ${secondiAudio.toFixed(0)} s di audio`);
console.log(`${frasi.length} frasi, ${sospette} da ascoltare (Whisper può sbagliare anche lui: sono sospette, non per forza sbagliate).`);
for (const id of [...modelli.values(), asr]) await sdk.unloadModel({ modelId: id, clearStorage: false });
process.exit(0);
