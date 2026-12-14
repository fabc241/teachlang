// Test bench for the Prof (Phase 2): the 20 doubts in doubts.json go through the SAME path as the app
// (card lookup → short prompt + card in the message → Qwen3.5 2B with kvCache) and the answers
// end up in report-prof.md, to be read and judged (right? clear? at the right level?).
//
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/prof-eval.ts

import * as sdk from '@qvac/sdk';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCHEDE } from '../../src/content/index.ts';
import type { Livello } from '../../src/content/tipi.ts';
import { schedaInTesto } from '../../src/ai/prof.ts';
import { NESSUNA_SCHEDA, cercaSchede, controllaRisposta, conversazione, errorePertinente, esempiPertinenti, promptProf } from '../../src/ai/prof.ts';

const qui = dirname(fileURLToPath(import.meta.url));
type Dubbio = { id: number; livello: Livello; domanda: string; attesi: string[] };
// DOMANDA="..." LIVELLO=A1 tries a single question (REPORT to avoid overwriting the 20-doubt report).
const dubbi: Dubbio[] = process.env.DOMANDA
  ? [{ id: 1, livello: (process.env.LIVELLO ?? 'A1') as Livello, domanda: process.env.DOMANDA, attesi: [] }]
  : JSON.parse(readFileSync(join(qui, 'doubts.json'), 'utf8'));
const SENZA_CACHE = process.env.SENZA_CACHE === '1';
// As in the app (src/ai/qvac.ts, STRATEGIA): automatic cache. SEMI=1 tries the named caches + seedFrom.
const SEMI = process.env.SEMI === '1';
const MODELLO = (sdk as unknown as Record<string, unknown>).QWEN3_5_2B_MTP_Q4_K_M;

const parole = (t: string) => t.split(/\s+/).filter(Boolean).length;
const trovate = (risposta: string, attesi: string[]) => attesi.filter((k) => risposta.toLowerCase().includes(k.toLowerCase()));

console.log('▸ caricamento del modello…');
let t = Date.now();
const modelId = await sdk.loadModel({
  modelSrc: MODELLO as never,
  modelType: 'llamacpp-completion',
  modelConfig: { device: 'gpu', verbosity: sdk.VERBOSITY.ERROR, cacheShareAcrossKeys: SEMI, cacheRamMib: 0, ctx_size: 2048 },
} as never);
const caricamentoMs = Date.now() - t;

// Prefill: each level's system prompt goes into the cache, as the app does when you open the Prof.
const prefillMs: Partial<Record<Livello, number>> = {};
for (const livello of SENZA_CACHE ? [] : [...new Set(dubbi.map((d) => d.livello))]) {
  t = Date.now();
  const run = sdk.completion({
    modelId,
    history: [{ role: 'system', content: promptProf(livello) }],
    kvCache: SEMI ? `prof-sistema-${livello}` : true,
    prefill: true,
    stream: true,
  } as never);
  await run.final;
  prefillMs[livello] = Date.now() - t;
}

type Riga = {
  id: number;
  livello: Livello;
  domanda: string;
  scheda: string | null;
  risposta: string;
  /** What the app adds below, copied from the grammar card. */
  aggiunta?: string;
  parole: number;
  chiavi: string;
  primaParolaMs?: number;
  primoTokenMs?: number;
  tokS?: number;
  totaleMs?: number;
};
const righe: Riga[] = [];

for (const d of dubbi) {
  const scheda = cercaSchede(d.domanda, SCHEDE, d.livello)[0]?.scheda;
  if (!scheda) {
    righe.push({ id: d.id, livello: d.livello, domanda: d.domanda, scheda: null, risposta: NESSUNA_SCHEDA, parole: parole(NESSUNA_SCHEDA), chiavi: `${trovate(NESSUNA_SCHEDA, d.attesi).length}/${d.attesi.length}` });
    console.log(`${d.id}. (nessuna scheda) risposta fissa`);
    continue;
  }
  const storia = conversazione(d.livello, [], null, scheda, d.domanda);
  if (process.env.SCHEDA_INTERA === '1') storia[1].content = `SCHEDA:\n${schedaInTesto(scheda)}\n\nDOMANDA: ${d.domanda}\n(Rispondi in 2-4 frasi, solo con quello che dice la scheda.)`;
  // As in the app: the conversation cache restarts from a copy of the system prompt.
  if (SEMI) await sdk.deleteCache({ kvCacheKey: 'prof-chat' }).catch(() => undefined);
  t = Date.now();
  const run = sdk.completion({
    modelId,
    history: storia,
    stream: true,
    captureThinking: true,
    ...(SENZA_CACHE ? {} : SEMI ? { kvCache: 'prof-chat', seedFrom: `prof-sistema-${d.livello}` } : { kvCache: true }),
    generationParams: { temperature: Number(process.env.TEMPERATURA ?? 0), predict: 400, reasoningBudget: 0 },
  } as never) as unknown as { events: AsyncIterable<{ type: string; text?: string }>; final: Promise<{ stats?: Record<string, number> }> };
  let risposta = '';
  let primaParolaMs: number | undefined;
  for await (const ev of run.events) {
    if (ev.type === 'contentDelta' && ev.text) {
      risposta += ev.text;
      if (primaParolaMs === undefined && risposta.trim()) primaParolaMs = Date.now() - t;
    }
  }
  const stats = (await run.final).stats;
  // As in the app: the check removes sentences that present a form the card marks as wrong as correct.
  const grezza = risposta.trim();
  risposta = controllaRisposta(grezza, scheda, true);
  if (risposta !== grezza) console.log(`   ↳ il controllo ha cambiato la risposta. Prima: ${grezza}`);
  const errore = errorePertinente(scheda, d.domanda);
  const aggiunta = [
    'Esempi:',
    ...esempiPertinenti(scheda, d.domanda).map((e) => `- ${e.en} (${e.it})`),
    ...(errore ? [`Attenzione: ✗ ${errore.sbagliato} → ✓ ${errore.giusto} — ${errore.nota}`] : []),
  ].join('\n');
  righe.push({
    aggiunta,
    id: d.id,
    livello: d.livello,
    domanda: d.domanda,
    scheda: scheda.id,
    risposta,
    parole: parole(risposta),
    chiavi: `${trovate(risposta, d.attesi).length}/${d.attesi.length}`,
    primaParolaMs,
    primoTokenMs: stats?.timeToFirstToken,
    tokS: stats?.tokensPerSecond,
    totaleMs: Date.now() - t,
  });
  console.log(`${d.id}. ${scheda.id} · prima parola ${primaParolaMs} ms · ${parole(risposta)} parole`);
}

await sdk.unloadModel({ modelId, clearStorage: false });
if (SENZA_CACHE || process.env.DOMANDA) {
  if (process.env.DOMANDA) {
    console.log(righe[0]?.risposta);
    process.exit(0);
  }
  const c = righe.filter((r) => r.primaParolaMs !== undefined);
  console.log(`SENZA CACHE: prima parola media ${(c.reduce((a, r) => a + r.primaParolaMs!, 0) / c.length).toFixed(0)} ms`);
  process.exit(0);
}
writeFileSync(join(qui, 'results', 'prof-eval.json'), JSON.stringify({ caricamentoMs, prefillMs, righe }, null, 2));

const conLlm = righe.filter((r) => r.primaParolaMs !== undefined);
const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
let md = `# Il Prof sui 20 dubbi (Mac, Qwen3.5 2B)\n\n`;
md += `Stessa strada dell'app: ricerca della scheda, prompt corto con la scheda nel messaggio, kvCache con prefill del prompt di sistema.\n\n`;
md += `- Caricamento modello: ${(caricamentoMs / 1000).toFixed(1)} s\n`;
md += `- Prefill per livello: ${Object.entries(prefillMs).map(([l, ms]) => `${l} ${ms} ms`).join(', ')}\n`;
md += `- Prima parola (media): ${media(conLlm.map((r) => r.primaParolaMs!)).toFixed(0)} ms · velocità media ${media(conLlm.map((r) => r.tokS ?? 0)).toFixed(1)} token/s\n`;
md += `- Parole per risposta (media): ${media(righe.map((r) => r.parole)).toFixed(0)}\n\n`;
md += `| # | Liv. | Scheda | Parole chiave | Prima parola | Parole |\n|---|---|---|---|---|---|\n`;
for (const r of righe) md += `| ${r.id} | ${r.livello} | ${r.scheda ?? '—'} | ${r.chiavi} | ${r.primaParolaMs ?? '—'} ms | ${r.parole} |\n`;
md += `\n## Le risposte\n`;
for (const r of righe) md += `\n### ${r.id}. ${r.domanda} (${r.livello})\n\nScheda: ${r.scheda ?? 'nessuna'}\n\n${r.risposta}\n${r.aggiunta ? `\n_Aggiunto dall'app (dalla scheda):_\n\n${r.aggiunta}\n` : ''}`;
writeFileSync(resolve(qui, process.env.REPORT ?? 'report-prof.md'), md);
console.log('▸ scritto tools/eval/report-prof.md');
process.exit(0);
