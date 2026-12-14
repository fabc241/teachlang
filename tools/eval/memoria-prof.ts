// Test bench on the Mac: how much memory the Prof's model uses with different settings.
// Loads the model with llama.cpp logs on (the "buffer size" lines say how much it reserves),
// asks a question like the Prof chat and measures the speed.
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/memoria-prof.ts [batchSize]
import * as sdk from '@qvac/sdk';
import { LLM_MODEL } from '../../src/ai/models.ts';
import { conversazione } from '../../src/ai/prof.ts';
import { SCHEDE } from '../../src/content/index.ts';

const batch = process.argv[2] ? Number(process.argv[2]) : undefined;
const modello = (sdk as unknown as Record<string, unknown>)[LLM_MODEL];

const id = await sdk.loadModel({
  modelSrc: modello,
  modelType: 'llamacpp-completion',
  modelConfig: {
    device: 'gpu',
    ctx_size: 2048,
    verbosity: 2,
    cacheShareAcrossKeys: false,
    cacheRamMib: 0,
    ...(batch && { batchSize: batch }),
  },
} as never);

// llama.cpp logs arrive from loggingStream: we keep only the lines about memory.
void (async () => {
  for await (const log of sdk.loggingStream({ id })) {
    if (/buffer size|n_ctx|n_batch|n_ubatch|flash_attn|offload|recommendedMaxWorkingSetSize|KV self size|compute buffer|type_k|graph/i.test(log.message)) console.log('[llama]', log.message.trim());
  }
})().catch(() => undefined);

const scheda = SCHEDE.find((s) => s.id === 'b1-since-for')!;
const messaggi = conversazione('A1', [], null, scheda, 'Come si usa "since"?');
const run = sdk.completion({ modelId: id, history: messaggi, stream: true, captureThinking: true, kvCache: true, generationParams: { temperature: 0, predict: 400, reasoningBudget: 0 } } as never) as unknown as {
  events: AsyncIterable<{ type: string; text?: string }>;
  final: Promise<{ stats?: Record<string, number> }>;
};
let testo = '';
for await (const ev of run.events) if (ev.type === 'contentDelta' && ev.text) testo += ev.text;
const fine = await run.final;
console.log(`\nRISULTATO batch=${batch ?? 'predefinito'} primoToken=${Math.round(fine.stats?.timeToFirstToken ?? 0)}ms tok/s=${fine.stats?.tokensPerSecond?.toFixed(1)} promptTokens=${fine.stats?.promptTokens ?? '?'}`);
console.log(testo.slice(0, 200));
await sdk.unloadModel({ modelId: id, clearStorage: false });
process.exit(0);
