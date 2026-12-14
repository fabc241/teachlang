// Test bench on the Mac: compares the LLM models on the 20 typical doubts.
// Usage: node tools/eval/compare-llm.ts [MODEL_NAME ...]
// Writes tools/eval/results/<model>.json and a report.md summary.
import * as sdk from '@qvac/sdk';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promptInsegnante, type Livello } from '../../src/ai/prompts.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'results');
mkdirSync(outDir, { recursive: true });

type Doubt = { id: number; livello: Livello; domanda: string; attesi: string[] };
const doubts: Doubt[] = JSON.parse(readFileSync(join(here, 'doubts.json'), 'utf8'));

const DEFAULT_MODELS = [
  'LLAMA_3_2_1B_INST_Q4_0',
  'QWEN3_1_7B_INST_Q4',
  'QWEN3_5_2B_MTP_Q4_K_M',
  'QWEN3_4B_INST_Q4_K_M',
];
const models = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_MODELS;

function keywordHits(answer: string, expected: string[]): number {
  const a = answer.toLowerCase();
  return expected.filter((k) => a.includes(k.toLowerCase())).length;
}

for (const name of models) {
  const file = join(outDir, `${name}.json`);
  if (existsSync(file)) {
    console.log(`▸ ${name}: già fatto, salto`);
    continue;
  }
  const src = (sdk as Record<string, unknown>)[name];
  if (!src) throw new Error(`Modello sconosciuto: ${name}`);

  console.log(`▸ ${name}: download/caricamento…`);
  const t0 = Date.now();
  const modelId = await sdk.loadModel({
    modelSrc: src as never,
    modelType: 'llamacpp-completion',
    modelConfig: { device: 'gpu', ctx_size: 4096, verbosity: sdk.VERBOSITY.ERROR },
    onProgress: (p: { percentage: number }) => process.stderr.write(`\r  ${p.percentage.toFixed(0)}%   `),
  });
  const loadMs = Date.now() - t0;
  process.stderr.write('\n');

  const rows = [];
  for (const d of doubts) {
    const start = Date.now();
    const run = sdk.completion({
      modelId,
      history: [
        { role: 'system', content: promptInsegnante(d.livello) },
        { role: 'user', content: d.domanda },
      ],
      stream: true,
      captureThinking: true,
      generationParams: { temperature: 0.3, predict: 400, reasoningBudget: 0 },
    });
    let text = '';
    for await (const ev of run.events) if (ev.type === 'contentDelta') text += ev.text;
    const final = await run.final;
    const stats = final.stats as Record<string, number> | undefined;
    const row = {
      id: d.id,
      livello: d.livello,
      domanda: d.domanda,
      risposta: text.trim(),
      parole: text.trim().split(/\s+/).length,
      paroleChiave: `${keywordHits(text, d.attesi)}/${d.attesi.length}`,
      ms: Date.now() - start,
      ttftMs: stats?.timeToFirstToken,
      tokS: stats?.tokensPerSecond,
    };
    rows.push(row);
    console.log(`  #${d.id} ${row.paroleChiave} ${row.ms}ms ${row.tokS?.toFixed?.(1) ?? '?'} tok/s`);
  }
  await sdk.unloadModel({ modelId, clearStorage: false });
  writeFileSync(file, JSON.stringify({ model: name, loadMs, rows }, null, 2));
}

// Readable summary for human review.
let md = '# Confronto modelli — risposte del "Prof"\n\n';
md += '| Modello | Caricamento | tok/s medi | Parole chiave trovate | Parole medie |\n|---|---|---|---|---|\n';
const all: { model: string; loadMs: number; rows: any[] }[] = [];
for (const name of models) {
  const file = join(outDir, `${name}.json`);
  if (!existsSync(file)) continue;
  const r = JSON.parse(readFileSync(file, 'utf8'));
  all.push(r);
  const tok = r.rows.map((x: any) => x.tokS).filter(Boolean);
  const hits = r.rows.reduce((s: number, x: any) => s + Number(x.paroleChiave.split('/')[0]), 0);
  const tot = r.rows.reduce((s: number, x: any) => s + Number(x.paroleChiave.split('/')[1]), 0);
  const words = r.rows.reduce((s: number, x: any) => s + x.parole, 0) / r.rows.length;
  md += `| ${name} | ${(r.loadMs / 1000).toFixed(1)} s | ${(tok.reduce((a: number, b: number) => a + b, 0) / tok.length).toFixed(1)} | ${hits}/${tot} | ${words.toFixed(0)} |\n`;
}
md += '\n_Velocità misurata sul Mac: sull\'iPhone sarà più bassa._\n';
for (const d of doubts) {
  md += `\n---\n\n## ${d.id}. [${d.livello}] ${d.domanda}\n`;
  for (const r of all) {
    const row = r.rows.find((x: any) => x.id === d.id);
    md += `\n**${r.model}** (${row.paroleChiave})\n\n${row.risposta.replace(/\n/g, '\n> ').replace(/^/, '> ')}\n`;
  }
}
writeFileSync(join(here, 'report.md'), md);
console.log('▸ Report: tools/eval/report.md');
process.exit(0);
