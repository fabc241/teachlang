// Phase 0 — automatic test on the iPhone. Runs all the measurements in sequence and
// saves every step in Documents/benchmark.log (read from the Mac with devicectl),
// so that even a forced quit due to memory leaves a trace of where it happened.
import * as sdk from '@qvac/sdk';
import { File, Paths } from 'expo-file-system';
import { ASR_MODEL, VAD_MODEL, TTS_MODEL, WHISPER_CONFIG, TTS_CONFIG } from '../ai/models';
import { promptInsegnante, promptInsegnanteConScheda } from '../ai/prompts';
import { pcm16ToWav } from '../ai/wav';

const S = sdk as unknown as Record<string, never>;
const toPath = (uri: string) => decodeURIComponent(uri.replace(/^file:\/\//, ''));

const SCHEDA_SINCE_FOR =
  'SINCE / FOR con il present perfect (italiano "da"). for + durata: for two hours, for ten years. since + momento di inizio: since 2010, since Monday. Esempi: I have lived here for ten years (Vivo qui da dieci anni). I have lived here since 2015 (Vivo qui dal 2015). Errore tipico: "I live here since 2015" → corretto: I have lived here since 2015.';

const FRASI = [
  'Hello, my name is Anna and I live in Rome.',
  'I have been studying English since last September.',
  'If I had more time, I would travel around the world.',
];

export async function runBenchmark(onLine: (s: string) => void) {
  const logFile = new File(Paths.document, 'benchmark.log');
  if (logFile.exists) logFile.delete();
  logFile.create();
  let text = '';
  const line = async (s: string) => {
    const stamped = `[${new Date().toISOString().slice(11, 19)}] ${s}`;
    text += stamped + '\n';
    onLine(stamped);
    await logFile.write(text); // rewrites everything: it stays valid even if the app is killed
  };
  const resources = async (label: string) => {
    try {
      const r = await sdk.getSystemResources({ sample: true } as never);
      await line(`RISORSE ${label}: ${JSON.stringify(r)}`);
    } catch (e: any) {
      await line(`RISORSE ${label}: errore ${e?.message}`);
    }
  };
  const progress = (label: string) => {
    let last = -25;
    return (p: { percentage: number; downloaded?: number; total?: number }) => {
      if (p.percentage - last >= 25) {
        last = p.percentage;
        void line(`  ${label} download ${p.percentage.toFixed(0)}%`);
      }
    };
  };

  async function testLlm(key: string) {
    await line(`=== LLM ${key}: download + caricamento`);
    let t = Date.now();
    await sdk.downloadAsset({ assetSrc: S[key], onProgress: progress(key) } as never);
    await line(`LLM ${key} download ${((Date.now() - t) / 1000).toFixed(1)} s`);
    t = Date.now();
    const modelId = await sdk.loadModel({
      modelSrc: S[key],
      modelType: 'llamacpp-completion',
      modelConfig: { device: 'gpu', ctx_size: 4096, verbosity: sdk.VERBOSITY.ERROR },
    });
    await line(`LLM ${key} caricamento ${((Date.now() - t) / 1000).toFixed(1)} s`);
    await resources(`dopo ${key}`);
    const domande = [
      { sys: promptInsegnante('A2'), q: 'Si dice "I have 20 years"?' },
      { sys: promptInsegnanteConScheda('B1', SCHEDA_SINCE_FOR), q: 'Qual è la differenza tra "since" e "for"?' },
    ];
    for (const d of domande) {
      t = Date.now();
      const run = sdk.completion({
        modelId,
        history: [
          { role: 'system', content: d.sys },
          { role: 'user', content: d.q },
        ],
        stream: true,
        captureThinking: true,
        generationParams: { temperature: 0.2, predict: 350, reasoningBudget: 0 },
      });
      let out = '';
      for await (const ev of run.events) if (ev.type === 'contentDelta') out += ev.text;
      const st = (await run.final).stats as Record<string, number> | undefined;
      await line(
        `LLM ${key} "${d.q}" totale ${((Date.now() - t) / 1000).toFixed(1)} s · primo token ${st?.timeToFirstToken?.toFixed?.(0)} ms · ${st?.tokensPerSecond?.toFixed?.(1)} tok/s · prompt ${st?.promptTokensPerSecond?.toFixed?.(0)} tok/s`,
      );
      await line(`RISPOSTA: ${out.trim().replace(/\n+/g, ' ⏎ ')}`);
    }
    return modelId;
  }

  try {
    await line(`AVVIO benchmark`);
    await resources('iniziali');

    // 1) Prof: Qwen3.5 2B
    const llmId = await testLlm('QWEN3_5_2B_MTP_Q4_K_M');

    // 2) Voice (with the LLM still in memory)
    await line('=== VOCE Supertonic');
    let t = Date.now();
    const ttsId = await sdk.loadModel({
      modelSrc: S[TTS_MODEL],
      modelType: 'tts',
      modelConfig: TTS_CONFIG as never,
      onProgress: progress('voce'),
    });
    await line(`VOCE caricamento (incluso download) ${((Date.now() - t) / 1000).toFixed(1)} s`);
    const wavs: string[] = [];
    for (const [i, frase] of FRASI.entries()) {
      t = Date.now();
      const res = sdk.textToSpeech({ modelId: ttsId, text: frase, inputType: 'text', stream: false } as never) as any;
      const pcm: number[] = await res.buffer;
      const rate: number = (await res.sampleRate) ?? 44100;
      const ms = Date.now() - t;
      const f = new File(Paths.document, `frase-${i + 1}.wav`);
      if (f.exists) f.delete();
      await f.write(pcm16ToWav(pcm, rate));
      wavs.push(toPath(f.uri));
      await line(`VOCE frase ${i + 1}: ${(pcm.length / rate).toFixed(1)} s di audio in ${ms} ms`);
    }
    await resources('LLM + voce');

    // 3) Transcription (LLM + voice + Whisper all in memory)
    await line('=== TRASCRIZIONE Whisper base EN');
    t = Date.now();
    const asrId = await sdk.loadModel({
      modelSrc: S[ASR_MODEL],
      modelType: 'whisper',
      modelConfig: { ...WHISPER_CONFIG, vadModelSrc: S[VAD_MODEL] } as never,
      onProgress: progress('whisper'),
    });
    await line(`TRASCRIZIONE caricamento (incluso download) ${((Date.now() - t) / 1000).toFixed(1)} s`);
    for (const [i, path] of wavs.entries()) {
      t = Date.now();
      const heard = String(await sdk.transcribe({ modelId: asrId, audioChunk: path })).trim();
      await line(`TRASCRIZIONE frase ${i + 1} in ${Date.now() - t} ms: "${heard}" (atteso: "${FRASI[i]}")`);
    }
    await resources('LLM + voce + whisper');

    // 4) Larger Prof: only to see whether the iPhone can handle it. Downloaded and then deleted.
    await sdk.unloadModel({ modelId: asrId, clearStorage: false });
    await sdk.unloadModel({ modelId: ttsId, clearStorage: false });
    await sdk.unloadModel({ modelId: llmId, clearStorage: false });
    await line('=== Modelli scaricati dalla memoria; provo Qwen3 4B (se l\'app si chiude qui, non entra in memoria)');
    const bigId = await testLlm('QWEN3_4B_INST_Q4_K_M');
    await sdk.unloadModel({ modelId: bigId, clearStorage: true });
    await line('Qwen3 4B rimosso dal telefono');

    await line('FINE benchmark ✅');
  } catch (e: any) {
    await line(`ERRORE: ${e?.message ?? String(e)}`);
  }
}
