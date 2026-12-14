// Role-play test bench (Phase 8): for every scenario a "fake" student says the scenario's help sentences
// (then other more spontaneous sentences, and a conversation in which they do not understand) and the character
// answers through the SAME path as the app: prompt → Qwen3.5 2B with kvCache → cleaning → checks
// (correct English according to the rules, no Italian, length) → second attempt → fallback line.
// The report (report-roleplay.md) says how many lines pass first time and how many are fallbacks,
// and shows all the lines to be read.
//
// Usage: node --import ./tools/eval/risolvi-ts.mjs tools/eval/roleplay-eval.ts
//      SOLO=a1-bar    tries a single scenario (does not overwrite the report)
//      TEMPERATURA=0.3  the temperature of the first attempt

import * as sdk from '@qvac/sdk';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARI, type Scenario } from '../../src/content/scenari.ts';
import {
  battutaDiRipiego,
  controllaBattuta,
  fineConversazione,
  finisciBattuta,
  messaggiPersonaggio,
  obiettiviRaggiunti,
  pulisciBattuta,
  type Battuta,
} from '../../src/ai/roleplay.ts';

const qui = dirname(fileURLToPath(import.meta.url));
const MODELLO = (sdk as unknown as Record<string, unknown>).QWEN3_5_2B_MTP_Q4_K_M;
const TEMPERATURA = Number(process.env.TEMPERATURA ?? 0.3);
const solo = process.env.SOLO;

/** Other things a real student would say, per scenario (with a few errors, as happens). */
const SPONTANEE: Record<string, string[]> = {
  'a1-bar': ['Hi. I want a coffee please.', 'No, thank you. How much it is?', 'Okay, thank you.'],
  'a1-presentarsi': ['Hello Sam, I am Giulia.', 'I am from Milan, in Italy.', 'I like cooking. And you?'],
  'a2-ristorante': ['Yes, I think. I want the pasta.', 'And a bottle of water, please.', 'Can I have the bill please?'],
  'a2-albergo': ['Hello, I have a booking for tonight.', 'My name is Bianchi, for two nights.', 'Is the breakfast included?'],
  'b1-aeroporto': ['Good morning. Here is my passport.', 'I am going to Rome for a business meeting.', 'I have one suitcase and a small bag. Can I sit near the window?'],
  'b1-medico': ['I do not feel well. I have a bad cough and a sore throat.', 'It started three days ago.', 'Do I need to take any medicine?'],
  'b2-colloquio': ['Thank you for seeing me. I am a graphic designer with five years of experience.', 'In my last job I managed a small team and many projects.', 'I think my strength is that I am very organised.'],
  'b2-reclamo': ['I bought this product ten days ago and it does not work.', 'Yes, I have the receipt with me.', 'I would prefer a refund, please.'],
  'c1-riunione': ['That is quite a tight deadline, to be honest.', 'The main problem is that I still need data from the sales team.', 'What if I send a draft on Wednesday and the final version on Friday?'],
  'c2-dibattito': ['I am not sure I agree. I think the office has real advantages.', 'For instance, ideas often come up in casual conversations.', 'You have a point about commuting, though.'],
};

/** A conversation in which the student does not understand or answers in monosyllables. */
const CONFUSA = ['Hello', 'Yes', 'Sorry, I do not understand', 'Okay thank you'];

type Riga = { scenario: string; copione: string; n: number; studente: string; grezza: string[]; finale: string; ripiego: boolean; rifiuti: string[]; ms: number; tokS?: number; parole: number };

console.log('▸ caricamento del modello…');
let t0 = Date.now();
const modelId = await sdk.loadModel({
  modelSrc: MODELLO as never,
  modelType: 'llamacpp-completion',
  modelConfig: { device: 'gpu', verbosity: sdk.VERBOSITY.ERROR, cacheShareAcrossKeys: false, cacheRamMib: 0, ctx_size: 2048 },
} as never);
console.log(`  caricato in ${Date.now() - t0} ms`);

async function chiedi(storia: ReturnType<typeof messaggiPersonaggio>, temperatura: number) {
  const inizio = Date.now();
  const run = sdk.completion({
    modelId,
    history: storia,
    stream: true,
    captureThinking: true,
    kvCache: true,
    generationParams: { temperature: temperatura, predict: 90, reasoningBudget: 0 },
  } as never) as unknown as { events: AsyncIterable<{ type: string; text?: string }>; final: Promise<{ stats?: Record<string, number> }> };
  let testo = '';
  for await (const ev of run.events) if (ev.type === 'contentDelta' && ev.text) testo += ev.text;
  const fine = await run.final;
  return { testo, ms: Date.now() - inizio, tokS: fine.stats?.tokensPerSecond };
}

const righe: Riga[] = [];

async function copione(s: Scenario, nome: string, frasi: string[]) {
  const battute: Battuta[] = [{ autore: 'personaggio', testo: s.apertura }];
  const fatti = new Set<string>();
  let scambi = 0;
  for (const [n, frase] of frasi.entries()) {
    battute.push({ autore: 'studente', testo: frase });
    for (const id of obiettiviRaggiunti(frase, s, fatti)) fatti.add(id);
    scambi++;
    const ultimo = fineConversazione(s, fatti, scambi);
    const messaggi = messaggiPersonaggio(s, battute, ultimo);
    const grezza: string[] = [];
    const rifiuti: string[] = [];
    let finale = '';
    let ms = 0;
    let tokS: number | undefined;
    for (let t = 0; t < 2 && !finale; t++) {
      const r = await chiedi(messaggi, t === 0 ? TEMPERATURA : 0.8);
      ms += r.ms;
      tokS = r.tokS ?? tokS;
      grezza.push(r.testo.trim());
      const pulita = finisciBattuta(pulisciBattuta(r.testo, s));
      const c = controllaBattuta(pulita, s, frase, battute.filter((b) => b.autore === 'personaggio').map((b) => b.testo));
      if (c.ok) finale = pulita;
      else rifiuti.push(c.motivo);
    }
    const ripiego = !finale;
    if (ripiego) finale = battutaDiRipiego(s, fatti, frase.split(/\s+/).length < 2 ? 'non-capito' : 'normale');
    righe.push({ scenario: s.id, copione: nome, n: n + 1, studente: frase, grezza, finale, ripiego, rifiuti, ms, tokS, parole: finale.split(/\s+/).length });
    console.log(`  [${s.id}/${nome}] ${frase}\n      → ${finale}${rifiuti.length ? `   (rifiutate: ${rifiuti.join('; ')})` : ''}`);
    battute.push({ autore: 'personaggio', testo: finale });
    if (ultimo) break;
  }
  return fatti;
}

const obiettiviPerCopione: { scenario: string; copione: string; fatti: number; totale: number }[] = [];
for (const s of SCENARI) {
  if (solo && s.id !== solo) continue;
  console.log(`\n== ${s.id} — ${s.titolo}`);
  for (const [nome, frasi] of [
    ['aiuti', s.aiuti.map((a) => a.en)],
    ['spontanea', SPONTANEE[s.id] ?? []],
    ['confusa', CONFUSA],
  ] as const) {
    const fatti = await copione(s, nome, [...frasi]);
    obiettiviPerCopione.push({ scenario: s.id, copione: nome, fatti: fatti.size, totale: s.obiettivi.length });
  }
}
await sdk.unloadModel({ modelId, clearStorage: false });

const tot = righe.length;
const primoColpo = righe.filter((r) => !r.ripiego && r.rifiuti.length === 0).length;
const alSecondo = righe.filter((r) => !r.ripiego && r.rifiuti.length > 0).length;
const ripiego = righe.filter((r) => r.ripiego).length;
const media = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)).toFixed(1);
const motivi = new Map<string, number>();
for (const r of righe) for (const m of r.rifiuti) motivi.set(m.split(':')[0].replace(/\s*\(.*$/, ''), (motivi.get(m.split(':')[0].replace(/\s*\(.*$/, '')) ?? 0) + 1);

console.log(`\nBattute: ${tot} · al primo colpo ${primoColpo} · al secondo ${alSecondo} · di ripiego ${ripiego}`);

if (!solo) {
  const md: string[] = [
    '# Role-play: banco di prova sul Mac (Qwen3.5 2B)',
    '',
    `Temperatura del primo tentativo: ${TEMPERATURA}. ${SCENARI.length} scenari × 3 copioni (frasi di aiuto, frasi spontanee con errori, studente che non capisce).`,
    '',
    `- Battute totali: **${tot}**`,
    `- Passano i controlli al primo tentativo: **${primoColpo}** (${((primoColpo / tot) * 100).toFixed(0)}%)`,
    `- Passano al secondo tentativo: **${alSecondo}**`,
    `- Battuta di ripiego (scritta a mano): **${ripiego}**`,
    `- Parole per battuta (media): ${media(righe.map((r) => r.parole))}; tempo per battuta (media): ${media(righe.map((r) => r.ms))} ms`,
    `- Motivi di rifiuto: ${[...motivi].map(([m, n]) => `${m} ×${n}`).join(', ') || 'nessuno'}`,
    '',
    '## Obiettivi raggiunti dai copioni',
    '',
    '| Scenario | Copione | Obiettivi |',
    '|---|---|---|',
    ...obiettiviPerCopione.map((o) => `| ${o.scenario} | ${o.copione} | ${o.fatti}/${o.totale} |`),
    '',
    '## Tutte le battute',
    '',
  ];
  let corrente = '';
  for (const r of righe) {
    if (`${r.scenario}/${r.copione}` !== corrente) {
      corrente = `${r.scenario}/${r.copione}`;
      md.push(`### ${corrente}`, '');
    }
    md.push(`${r.n}. **Studente:** ${r.studente}`);
    md.push(`   **Personaggio${r.ripiego ? ' (ripiego)' : ''}:** ${r.finale}${r.rifiuti.length ? `  \n   _rifiutate: ${r.rifiuti.join('; ')} — grezze: ${r.grezza.map((g) => JSON.stringify(g)).join(' | ')}_` : ''}`);
  }
  writeFileSync(join(qui, 'report-roleplay.md'), md.join('\n') + '\n');
  writeFileSync(join(qui, 'results', 'roleplay-eval.json'), JSON.stringify({ temperatura: TEMPERATURA, righe, obiettiviPerCopione }, null, 2));
  console.log('Report: tools/eval/report-roleplay.md');
}
process.exit(0);
