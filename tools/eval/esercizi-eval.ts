// Test bench for the AI-generated exercises (Phase 5): for every A1 unit and every type, the SAME path
// as the app (sentences from the model → checks → back-translation → exercises) and the result in report-esercizi.md,
// to be read: are the sentences right? the translations? do the exercises make sense?
//
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/esercizi-eval.ts   (GIRI=2 for more runs)

import * as sdk from '@qvac/sdk';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CORSI, SCHEDE } from '../../src/content/index.ts';
import type { Esercizio } from '../../src/content/tipi.ts';
import { normalizza } from '../../src/engine/check.ts';
import { mescola } from '../../src/engine/sessione.ts';
import {
  PROMPT_FRASI,
  PROMPT_RITRADUZIONE,
  QUANTI_ESERCIZI,
  TIPI_IA,
  costruisciEsercizi,
  frasiGia,
  leggiFrasi,
  leggiRitraduzione,
  messaggioFrasi,
  messaggioRitraduzione,
  motivoScarto,
  paroleDaUsare,
  ritraduzioneTorna,
  schedeUnita,
  schemaFrasi,
  schemaRitraduzione,
  tipiPer,
  vocabolario,
  type Frase,
} from '../../src/ai/eserciziIA.ts';

const qui = dirname(fileURLToPath(import.meta.url));
for (const evento of ['uncaughtException', 'unhandledRejection'] as const)
  process.on(evento, (e) => {
    console.error(e);
    process.exit(1);
  });

const MODELLO = (sdk as unknown as Record<string, unknown>).QWEN3_5_2B_MTP_Q4_K_M;
console.log('▸ caricamento del modello…');
const modelId = await sdk.loadModel({
  modelSrc: MODELLO as never,
  modelType: 'llamacpp-completion',
  modelConfig: { device: 'gpu', verbosity: sdk.VERBOSITY.ERROR, cacheRamMib: 0, ctx_size: 2048 },
} as never);

async function chiedi(system: string, user: string, schema: unknown, temperatura: number) {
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
    responseFormat: { type: 'json_schema', jsonSchema: { name: 'risposta', schema } },
    generationParams: { temperature: temperatura, predict: 600, reasoningBudget: 0 },
  } as never) as unknown as { events: AsyncIterable<{ type: string; text?: string }>; final: Promise<{ stats?: Record<string, number> }> };
  let grezza = '';
  for await (const ev of run.events) if (ev.type === 'contentDelta' && ev.text) grezza += ev.text;
  const stats = (await run.final).stats ?? {};
  return { grezza, ms: Date.now() - t, token: stats.generatedTokens ?? 0 };
}

type Prova = {
  unita: string;
  tipo: string;
  frasi: { en: string; it: string; schedaId: string; motivo: string | null; ritradotta?: string }[];
  esercizi: (Esercizio & { schedaId: string })[];
  riserva: number;
  ms: number;
  token: number;
  jsonValidi: number;
  jsonTotali: number;
};
const prove: Prova[] = [];
const GIRI = Number(process.env.GIRI ?? 1);
const FRASI_PER_SCHEDA = 4;

for (let giro = 0; giro < GIRI; giro++) {
  for (const corso of CORSI) {
    const voc = vocabolario(corso.livello);
    for (const unita of corso.unita.filter((u) => !process.env.UNITA || process.env.UNITA.split(',').includes(u.id))) {
      for (const tipo of TIPI_IA.filter((t) => !process.env.TIPI || process.env.TIPI.split(',').includes(t))) {
        const gia = frasiGia(corso.livello);
        const prova: Prova = { unita: unita.id, tipo, frasi: [], esercizi: [], riserva: 0, ms: 0, token: 0, jsonValidi: 0, jsonTotali: 0 };
        // As in the app: two random cards from the unit, 4 sentences each; a second round if they are not enough.
        const schede = mescola(schedeUnita(unita, SCHEDE));
        const tipi = tipiPer(tipo, QUANTI_ESERCIZI);
        let buone: Frase[] = [];
        for (let tentativo = 0; tentativo < 2; tentativo++) {
          for (const scheda of schede.slice(tentativo * 2, tentativo * 2 + 2)) {
            prova.jsonTotali++;
            const r = await chiedi(PROMPT_FRASI, messaggioFrasi(scheda, corso.livello, paroleDaUsare([scheda]), FRASI_PER_SCHEDA), schemaFrasi(FRASI_PER_SCHEDA), 0.7);
            prova.ms += r.ms;
            prova.token += r.token;
            let frasi: { en: string; it: string }[] = [];
            try {
              frasi = leggiFrasi(r.grezza);
              prova.jsonValidi++;
            } catch {
              continue;
            }
            const passano: (Frase & { i: number })[] = [];
            for (const f of frasi) {
              const motivo = motivoScarto(f, voc, gia);
              prova.frasi.push({ ...f, schedaId: scheda.id, motivo });
              if (!motivo) {
                gia.add(normalizza(f.en));
                passano.push({ ...f, schedaId: scheda.id, i: prova.frasi.length - 1 });
              }
            }
            if (!passano.length) continue;
            prova.jsonTotali++;
            const rit = await chiedi(PROMPT_RITRADUZIONE, messaggioRitraduzione(passano), schemaRitraduzione(passano.length), 0);
            prova.ms += rit.ms;
            prova.token += rit.token;
            let traduzioni: string[] = [];
            try {
              traduzioni = leggiRitraduzione(rit.grezza, passano.length);
              prova.jsonValidi++;
            } catch {
              for (const p of passano) prova.frasi[p.i].motivo = 'ritraduzione non valida';
              continue;
            }
            passano.forEach((p, k) => {
              prova.frasi[p.i].ritradotta = traduzioni[k];
              if (ritraduzioneTorna(p.en, traduzioni[k])) buone.push({ en: p.en, it: p.it, schedaId: p.schedaId });
              else prova.frasi[p.i].motivo = 'la ritraduzione non torna';
            });
          }
          const { esercizi, mancano } = costruisciEsercizi(buone, tipi);
          if (!mancano.length || tentativo === 1) {
            prova.esercizi = esercizi;
            prova.riserva = mancano.length;
            break;
          }
        }
        buone = [];
        prove.push(prova);
        const scartate = prova.frasi.filter((f) => f.motivo).length;
        if (process.env.DETTAGLI) for (const f of prova.frasi) console.log(`   ${f.motivo ? `✗ ${f.motivo}` : '✓'} | ${f.en} | ${f.it}${f.ritradotta ? ` | ${f.ritradotta}` : ''}`);
        console.log(`${unita.id} ${tipo}: ${prova.frasi.length} frasi, ${scartate} scartate, ${prova.esercizi.length} esercizi, ${prova.riserva} dal corso · ${(prova.ms / 1000).toFixed(1)} s`);
      }
    }
  }
}
await sdk.unloadModel({ modelId, clearStorage: false });

const frasi = prove.flatMap((p) => p.frasi);
const motivi = new Map<string, number>();
for (const f of frasi) if (f.motivo) motivi.set(f.motivo.replace(/ \(.*\)$/, ''), (motivi.get(f.motivo.replace(/ \(.*\)$/, '')) ?? 0) + 1);
const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const esercizi = prove.flatMap((p) => p.esercizi);

let md = `# Esercizi generati dall'IA (Mac, Qwen3.5 2B)\n\n`;
md += `Stessa strada dell'app (\`src/ai/eserciziIA.ts\`): frasi dal modello → controlli → ritraduzione → esercizi.\n\n`;
md += `| Misura | Risultato |\n|---|---|\n`;
md += `| Prove (unità × tipo) | ${prove.length} |\n`;
md += `| JSON valido | ${prove.reduce((a, p) => a + p.jsonValidi, 0)}/${prove.reduce((a, p) => a + p.jsonTotali, 0)} |\n`;
md += `| Frasi scritte dal modello | ${frasi.length} |\n`;
md += `| … scartate dai controlli | ${frasi.filter((f) => f.motivo).length} (${[...motivi.entries()].map(([m, n]) => `${m}: ${n}`).join(', ')}) |\n`;
md += `| Esercizi creati | ${esercizi.length} (+ ${prove.reduce((a, p) => a + p.riserva, 0)} presi dal corso perché le frasi non bastavano) |\n`;
md += `| Tempo per ${QUANTI_ESERCIZI} esercizi (media) | ${(media(prove.map((p) => p.ms)) / 1000).toFixed(1)} s · ${media(prove.map((p) => p.token)).toFixed(0)} token |\n\n`;

md += `## Tutte le frasi del modello\n\n✓ = usata, ✗ = scartata (motivo). Tra parentesi la ritraduzione.\n\n`;
for (const p of prove) {
  md += `### ${p.unita} · ${p.tipo}\n\n`;
  for (const f of p.frasi) md += `- ${f.motivo ? `✗ (${f.motivo})` : '✓'} ${f.en} — _${f.it}_${f.ritradotta ? ` (${f.ritradotta})` : ''} [${f.schedaId}]\n`;
  md += `\nEsercizi:\n\n`;
  for (const e of p.esercizi) md += `- ${descrivi(e)}\n`;
  md += '\n';
}

function descrivi(e: Esercizio): string {
  switch (e.tipo) {
    case 'traduci':
      return `**Traduci**: ${e.testo} → ${e.risposte.join(' / ')}`;
    case 'riordina':
      return `**Riordina**: ${e.soluzione} (${e.traduzione})${e.extra ? ` + parola in più: ${e.extra.join(', ')}` : ''}`;
    case 'completa':
      return `**Completa**: ${e.frase} ${e.aiuto ?? ''} → ${e.risposte.join(' / ')} (${e.traduzione})`;
    case 'scelta':
      return `**Scelta**: ${e.domanda} → ${e.opzioni.map((o, i) => (i === e.corretta ? `**${o}**` : o)).join(' · ')}`;
    default:
      return e.tipo;
  }
}

writeFileSync(resolve(qui, 'report-esercizi.md'), md);
writeFileSync(join(qui, 'results', 'esercizi-eval.json'), JSON.stringify(prove, null, 2));
console.log(`▸ scritto tools/eval/report-esercizi.md · ${frasi.length} frasi, ${frasi.filter((f) => f.motivo).length} scartate, ${esercizi.length} esercizi`);
process.exit(0);
