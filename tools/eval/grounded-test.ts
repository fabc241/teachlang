// Experiment: does the "Prof" answer better if we give it a verified grammar card?
// Usage: node tools/eval/grounded-test.ts
import * as sdk from '@qvac/sdk';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promptInsegnanteConScheda, type Livello } from '../../src/ai/prompts.ts';

const here = dirname(fileURLToPath(import.meta.url));
const S = sdk as unknown as Record<string, never>;

const casi: { livello: Livello; domanda: string; scheda: string }[] = [
  {
    livello: 'A1',
    domanda: 'Quando si usa "a" e quando "an"?',
    scheda:
      'ARTICOLO INDETERMINATIVO a / an. Si sceglie in base al SUONO iniziale della parola che segue, non alla lettera e non al genere (in inglese gli articoli non hanno genere). "an" davanti a suono vocalico: an apple, an egg, an hour (la h non si pronuncia). "a" davanti a suono consonantico: a book, a car, a university (si pronuncia "iu"), a European. Errore tipico: pensare che dipenda dal maschile/femminile come in italiano.',
  },
  {
    livello: 'A2',
    domanda: 'Si dice "I have 20 years"?',
    scheda:
      'ETÀ. In inglese l\'età si esprime con il verbo be, non con have: I am 20 (years old). She is 30. How old are you? — I\'m 25. "I have 20 years" è sbagliato: è un calco dall\'italiano "ho 20 anni". Si può dire "I\'m 20" oppure "I\'m 20 years old", ma non "I\'m 20 years".',
  },
  {
    livello: 'B1',
    domanda: 'Qual è la differenza tra "since" e "for"?',
    scheda:
      'SINCE / FOR con il present perfect (italiano "da"). for + durata, cioè quanto tempo: for two hours, for ten years, for a long time. since + momento di inizio: since 2010, since Monday, since I was a child. Esempi: I have lived here for ten years. I have lived here since 2015. Errore tipico: usare il presente ("I live here since 2015") perché in italiano si dice "abito qui dal 2015"; in inglese serve il present perfect.',
  },
  {
    livello: 'B2',
    domanda: 'Qual è la differenza tra "used to" e "be used to"?',
    scheda:
      'USED TO / BE USED TO / GET USED TO. used to + verbo base = abitudine o stato del passato che non c\'è più: I used to smoke (fumavo). Funziona anche con verbi di stato: I used to live in Milan, She used to be shy. be used to + -ing o nome = essere abituato: I\'m used to getting up early. get used to + -ing = abituarsi: You\'ll get used to driving on the left.',
  },
  {
    livello: 'B1',
    domanda: 'Quando si usa il present perfect invece del past simple?',
    scheda:
      'PRESENT PERFECT o PAST SIMPLE. Past simple: azione conclusa in un momento passato preciso o già noto (yesterday, last week, in 2019, ago): I saw that film last week. Present perfect: esperienze senza dire quando (I have been to London), azioni recenti con effetto sul presente (I have lost my keys), situazioni iniziate nel passato e ancora vere (con for/since). Errore tipico degli italiani: "I have seen him yesterday" (calco del passato prossimo) → corretto: I saw him yesterday.',
  },
];

const models = ['QWEN3_1_7B_INST_Q4', 'QWEN3_5_2B_MTP_Q4_K_M', 'QWEN3_4B_INST_Q4_K_M'];
let md = '# Esperimento: risposte con scheda di grammatica\n';
for (const name of models) {
  const modelId = await sdk.loadModel({
    modelSrc: S[name],
    modelType: 'llamacpp-completion',
    modelConfig: { device: 'gpu', ctx_size: 4096, verbosity: sdk.VERBOSITY.ERROR },
  });
  md += `\n## ${name}\n`;
  for (const c of casi) {
    const run = sdk.completion({
      modelId,
      history: [
        { role: 'system', content: promptInsegnanteConScheda(c.livello, c.scheda) },
        { role: 'user', content: c.domanda },
      ],
      stream: true,
      captureThinking: true,
      generationParams: { temperature: 0.2, predict: 400, reasoningBudget: 0 },
    });
    let text = '';
    for await (const ev of run.events) if (ev.type === 'contentDelta') text += ev.text;
    md += `\n### ${c.domanda}\n\n${text.trim()}\n`;
    console.log(`\n[${name}] ${c.domanda}\n${text.trim()}`);
  }
  await sdk.unloadModel({ modelId, clearStorage: false });
}
writeFileSync(join(here, 'report-schede.md'), md);
process.exit(0);
