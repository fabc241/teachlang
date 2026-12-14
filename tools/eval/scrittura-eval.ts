// Correction test bench (Phase 5): the 20 texts in testi-scrittura.json, with known errors, go
// through the SAME path as the app (prompt + JSON schema → Qwen3.5 2B → the app's checks) and the result
// ends up in report-scrittura.md: errors found, wrong corrections, valid JSON.
//
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/scrittura-eval.ts
//   SOLO=3,7  only some texts · SENZA_SCHEMA=1  without the JSON schema (for comparison) · REPORT=other.md

import * as sdk from '@qvac/sdk';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCHEDE } from '../../src/content/index.ts';
import type { Livello } from '../../src/content/tipi.ts';
import {
  SCHEMA_CORREZIONE,
  applicaCorrezioni,
  controllaCorrezione,
  daSpiegare,
  leggiCorrezione,
  leggiSpiegazioni,
  messaggioCorrezione,
  messaggioSpiegazioni,
  promptCorrezione,
  promptSpiegazioni,
  schemaSpiegazioni,
  trovaNelTesto,
  type Correzione,
} from '../../src/ai/scrittura.ts';

const qui = dirname(fileURLToPath(import.meta.url));
// With the model loaded Node does not exit by itself: an error must stop everything.
for (const evento of ['uncaughtException', 'unhandledRejection'] as const)
  process.on(evento, (e) => {
    console.error(e);
    process.exit(1);
  });
type Atteso = { originale: string; deve: string[] };
type Caso = { id: number; livello: Livello; testo: string; errori: Atteso[]; facoltativi?: string[] };
// TESTI=testi-scrittura-2.json: the second group (10 texts written after the rules, for an honest measurement).
const TESTI = process.env.TESTI ?? 'testi-scrittura.json';
const RISULTATI = join(qui, 'results', TESTI.replace('testi-', '').replace('.json', '-eval.json'));
let casi: Caso[] = JSON.parse(readFileSync(join(qui, TESTI), 'utf8'));
if (process.env.SOLO) casi = casi.filter((c) => process.env.SOLO!.split(',').map(Number).includes(c.id));
const CON_SCHEMA = process.env.SENZA_SCHEMA !== '1';
const MODELLO = (sdk as unknown as Record<string, unknown>).QWEN3_5_2B_MTP_Q4_K_M;

console.log('▸ caricamento del modello…');
const modelId = process.env.RIUSA === '1' ? '' : await sdk.loadModel({
  modelSrc: MODELLO as never,
  modelType: 'llamacpp-completion',
  modelConfig: { device: 'gpu', verbosity: sdk.VERBOSITY.ERROR, cacheRamMib: 0, ctx_size: 2048 },
} as never);

async function chiedi(system: string, user: string, schema: unknown) {
  const t = Date.now();
  const run = sdk.completion({
    modelId,
    history: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    stream: true,
    kvCache: true,
    captureThinking: true,
    ...(CON_SCHEMA && { responseFormat: { type: 'json_schema', jsonSchema: { name: 'risposta', schema } } }),
    generationParams: { temperature: 0, predict: 500, reasoningBudget: 0 },
  } as never) as unknown as { events: AsyncIterable<{ type: string; text?: string }>; final: Promise<{ stats?: Record<string, number> }> };
  let grezza = '';
  for await (const ev of run.events) if (ev.type === 'contentDelta' && ev.text) grezza += ev.text;
  const stats = (await run.final).stats ?? {};
  return { grezza, ms: Date.now() - t, token: stats.generatedTokens ?? 0, tokS: stats.tokensPerSecond ?? 0 };
}

/** As in the app: a second attempt if the JSON is invalid. */
async function conRiprova<T>(f: () => Promise<{ grezza: string; ms: number; token: number }>, leggi: (g: string) => T) {
  let ms = 0;
  let token = 0;
  let grezza = '';
  for (let tentativo = 1; tentativo <= 2; tentativo++) {
    const r = await f();
    ms += r.ms;
    token += r.token;
    grezza = r.grezza;
    try {
      return { valore: leggi(grezza), tentativi: tentativo, ms, token, grezza };
    } catch {}
  }
  return { valore: null, tentativi: 2, ms, token, grezza };
}

const norm = (t: string) => t.toLowerCase().replace(/[‘’ʼ`´]/g, "'").replace(/\s+/g, ' ');
const sovrappone = (a: { inizio: number; fine: number }, b: { inizio: number; fine: number }) => a.inizio < b.fine && b.inizio < a.fine;

type Riga = {
  caso: Caso;
  grezza: string;
  validoPrimo: boolean;
  valido: boolean;
  spiegazioniValide?: boolean;
  correzione?: Correzione;
  trovati: number;
  correttiGiusti: number;
  mancati: string[];
  inPiu: string[];
  /** Milliseconds: corrected text (first answer) and the Prof's explanations (second pass). */
  ms: number;
  msSpiegazioni: number;
  token: number;
};
const righe: Riga[] = [];

// RIUSA=1: only reruns the app's checks on the answers already saved (without the model, in a moment).
const salvate: Record<number, string> = process.env.RIUSA === '1'
  ? Object.fromEntries((JSON.parse(readFileSync(RISULTATI, 'utf8')) as { caso: Caso; grezza: string }[]).map((r) => [r.caso.id, r.grezza]))
  : {};

for (const caso of casi) {
  const r = salvate[caso.id] !== undefined
    ? { valore: (() => { try { return leggiCorrezione(salvate[caso.id]); } catch { return null; } })(), tentativi: 1, ms: 0, token: 0, grezza: salvate[caso.id] }
    : await conRiprova(() => chiedi(promptCorrezione(caso.livello), messaggioCorrezione(caso.testo), SCHEMA_CORREZIONE), leggiCorrezione);
  const riga: Riga = { caso, grezza: r.grezza, validoPrimo: r.tentativi === 1 && r.valore !== null, valido: r.valore !== null, trovati: 0, correttiGiusti: 0, mancati: [], inPiu: [], ms: r.ms, msSpiegazioni: 0, token: r.token };
  const c = controllaCorrezione(caso.testo, r.valore, SCHEDE, caso.livello);
  riga.correzione = c;
  // Second pass, as in the app: the explanations of the errors no rule knows.
  const senza = daSpiegare(c);
  if (senza.length && !process.env.RIUSA) {
    const s = await conRiprova(() => chiedi(promptSpiegazioni(caso.livello), messaggioSpiegazioni(caso.testo, senza), schemaSpiegazioni(senza.length)), (g) => leggiSpiegazioni(g, senza.length));
    riga.msSpiegazioni = s.ms;
    riga.spiegazioniValide = s.valore !== null;
    senza.forEach((e, i) => (e.spiegazione = s.valore?.[i] ?? ''));
  }
  const attesi = caso.errori.map((a) => ({ ...a, pos: trovaNelTesto(caso.testo, a.originale)! }));
  for (const a of attesi) {
    if (!a.pos) throw new Error(`Caso ${caso.id}: "${a.originale}" non è nel testo`);
    const e = c.errori.find((x) => sovrappone(x, a.pos));
    if (!e) {
      riga.mancati.push(a.originale);
      continue;
    }
    riga.trovati++;
    // The corrected chunk, with the surrounding words: the app corrects only the words that change ("a" → "an").
    const intorno = norm(applicaCorrezioni(caso.testo, [e]).slice(Math.max(0, e.inizio - 30), e.inizio + e.corretto.length + 30));
    if (a.deve.some((d) => intorno.includes(norm(d)))) riga.correttiGiusti++;
    else riga.mancati.push(`${a.originale} (trovato, ma corretto in "${e.corretto}")`);
  }
  const facoltativi = (caso.facoltativi ?? []).map((f) => trovaNelTesto(caso.testo, f)).filter((p) => p !== null);
  for (const e of c.errori) {
    if (attesi.some((a) => sovrappone(e, a.pos)) || facoltativi.some((f) => sovrappone(e, f))) continue;
    riga.inPiu.push(`"${e.originale}" → "${e.corretto}" (${e.spiegazione})`);
  }
  righe.push(riga);
  console.log(
    `${caso.id}. ${riga.valido ? '' : 'JSON NON VALIDO · '}trovati ${riga.trovati}/${caso.errori.length} · giusti ${riga.correttiGiusti} · in più ${riga.inPiu.length} · voto ${c.voto} · ${(riga.ms / 1000).toFixed(1)} s${riga.msSpiegazioni ? ` + ${(riga.msSpiegazioni / 1000).toFixed(1)} s spiegazioni` : ''}`,
  );
}

const somma = (f: (r: Riga) => number) => righe.reduce((a, r) => a + f(r), 0);
const attesi = somma((r) => r.caso.errori.length);
const trovati = somma((r) => r.trovati);
const giusti = somma((r) => r.correttiGiusti);
const inPiu = somma((r) => r.inPiu.length);
const scartate = somma((r) => r.correzione?.scartate.length ?? 0);
const soloRegola = somma((r) => r.correzione?.errori.filter((e) => e.soloRegola).length ?? 0);
const spiegRegola = somma((r) => r.correzione?.errori.filter((e) => e.fonte === 'regola').length ?? 0);
const spiegTot = somma((r) => r.correzione?.errori.length ?? 0);
const validiPrimo = righe.filter((r) => r.validoPrimo).length;
const scartateTot = scartate;
const validi = righe.filter((r) => r.valido).length;
const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

let md = `# La correzione dei testi (Mac, Qwen3.5 2B${CON_SCHEMA ? ', con schema JSON' : ', SENZA schema JSON'})\n\n`;
md += `Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (\`src/ai/scrittura.ts\`).\n\n`;
md += `| Misura | Risultato |\n|---|---|\n`;
md += `| JSON valido al primo tentativo | ${validiPrimo}/${righe.length} (${Math.round((validiPrimo / righe.length) * 100)}%) |\n`;
md += `| JSON valido dopo il secondo tentativo | ${validi}/${righe.length} |\n`;
md += `| Errori trovati | ${trovati}/${attesi} (${Math.round((trovati / attesi) * 100)}%) |\n`;
md += `| … e corretti nel modo giusto | ${giusti}/${attesi} (${Math.round((giusti / attesi) * 100)}%) |\n`;
md += `| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | ${inPiu} |\n`;
md += `| Correzioni del modello scartate dai controlli dell'app | ${scartate} |\n`;
md += `| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | ${soloRegola} |\n`;
md += `| Spiegazioni verificate (dalle regole) | ${spiegRegola}/${spiegTot} |\n`;
const conSpieg = righe.filter((r) => r.spiegazioniValide !== undefined);
md += `| Spiegazioni del Prof (secondo passaggio): JSON valido | ${conSpieg.filter((r) => r.spiegazioniValide).length}/${conSpieg.length} testi |\n`;
md += `| Tempo per il testo corretto (media) | ${(media(righe.map((r) => r.ms)) / 1000).toFixed(1)} s · ${media(righe.map((r) => r.token)).toFixed(0)} token |\n`;
md += `| Tempo per le spiegazioni del Prof, quando servono (media) | ${(media(conSpieg.map((r) => r.msSpiegazioni)) / 1000).toFixed(1)} s |\n\n`;
md += `## I testi\n`;
for (const r of righe) {
  const c = r.correzione;
  md += `\n### ${r.caso.id}. (${r.caso.livello}) voto ${c?.voto ?? '—'} · trovati ${r.trovati}/${r.caso.errori.length}\n\n`;
  md += `> ${r.caso.testo}\n\n`;
  if (!c) continue;
  if (!r.valido) md += `**JSON non valido.** Risposta: \`${r.grezza.slice(0, 300)}\`\n\n`;
  md += `Testo corretto: _${c.testoCorretto}_\n\n`;
  for (const e of c.errori) md += `- ${e.prima}✗ ${e.originale} → ✓ ${e.corretto} ${e.dopo} — ${e.spiegazione}${e.fonte === 'regola' ? (e.soloRegola ? ' _(regola, non visto dal modello)_' : ' _(spiegazione verificata)_') : ' _(spiegazione del modello)_'}${e.schedaId ? ` [${e.schedaId}]` : ''}\n`;
  md += `\nConsiglio: ${c.consiglio}\n`;
  if (c.soloRegole) md += `\n_Solo regole (il testo corretto del modello non era utilizzabile)._\n`;
  if (r.mancati.length) md += `\n**Mancati:** ${r.mancati.join('; ')}\n`;
  if (r.inPiu.length) md += `\n**In più:** ${r.inPiu.join('; ')}\n`;
  if (c.scartate.length) md += `\n_Scartate dall'app:_ ${c.scartate.map((s) => `"${s.originale}" → "${s.corretto}" (${s.motivo})`).join('; ')}\n`;
}
const nome = process.env.REPORT ?? 'report-scrittura.md';
writeFileSync(resolve(qui, nome), md);
writeFileSync(RISULTATI, JSON.stringify(righe, null, 2));
console.log(`▸ scritto tools/eval/${nome}`);
console.log(`JSON ${validiPrimo}/${righe.length} · trovati ${trovati}/${attesi} · giusti ${giusti} · in più ${inPiu} · scartate ${scartate}`);
process.exit(0);
