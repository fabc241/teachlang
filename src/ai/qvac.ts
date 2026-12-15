// The Prof's model (Qwen3.5 2B) with the QVAC SDK: download, loading, streaming answers.
// Everything runs on the phone. In the browser (preview) qvac.web.ts, a simulation, is used.

import * as sdk from '@qvac/sdk';
import { Platform } from 'react-native';
import type { Livello } from '../content/tipi';
import type { Avanzamento, Download } from './comune';
import { LLM_MODEL } from './models';
import { promptProf, type Messaggio } from './prof';
import { scaricaModello, sorgente } from './sdkModelli';

const MODELLO = sorgente(LLM_MODEL);

/** 1.33 GB: we say so before the download. */
export const DIMENSIONE_PROF = MODELLO.expectedSize;
export const SIMULATO = false;

/**
 * Model cache (kvCache), so already-read text is not read again every time:
 * - `prof-sistema-<livello>`: the system prompt, prepared when the Prof opens;
 * - `prof-chat`: the current conversation. At every new topic it is emptied and restarts from a
 *   copy of the system prompt (seedFrom), so the phone only reads the card and the question;
 *   follow-up questions continue the same cache. At most 7 files stay on disk.
 */
const chiaveSistema = (livello: Livello) => `prof-sistema-${livello}`;
/**
 * 'semi' (named cache + seedFrom) is the fastest on the Mac (first word 0.5 s instead of 1.3 s),
 * but on the iPhone 13 some tests ran out of memory. 'auto' (the SDK's automatic cache)
 * gave the best results on the phone: it is used until verified by hand.
 */
const STRATEGIA: 'auto' | 'semi' = 'auto';
const CHIAVE_CHAT = 'prof-chat';
/** The conversation cache matches the messages already sent (false after an interruption). */
let chatValida = false;

export type Statistiche = { primoToken?: number; tokenAlSecondo?: number };

let modelId: string | null = null;
let caricamento: Promise<string> | null = null;
/** The levels whose system prompt is already cached, and the prefill in progress (questions wait for it). */
const preparati = new Set<Livello>();
let prefill: Promise<void> = Promise.resolve();

/** True if the model is already on the phone. */
export async function profScaricato(): Promise<boolean> {
  const info = await sdk.getModelInfo({ name: LLM_MODEL });
  return !!info.isCached;
}

/** Downloads the model. `annulla` stops the download (the promise then rejects). */
export const scaricaProf = (onAvanzamento: (a: Avanzamento) => void): Download => scaricaModello(MODELLO, onAvanzamento);

/** Loads the model into memory (only once). */
async function caricaModello(): Promise<string> {
  if (modelId) return modelId;
  caricamento ??= carica('gpu')
    // Android: some GPU drivers cannot run the model (on the emulator llama.cpp fails with
    // "Failed to initialize model" on the Vulkan GPU); the processor is slower but always works.
    .catch((e) => (Platform.OS === 'android' ? carica('cpu') : Promise.reject(e)))
    .then((id) => {
      return (modelId = id);
    })
    .finally(() => (caricamento = null));
  return caricamento;
}

function carica(device: 'gpu' | 'cpu'): Promise<string> {
  return sdk.loadModel({
    modelSrc: MODELLO as never,
    modelType: 'llamacpp-completion',
    // ctx 2048: enough for prompt + card + 3 exchanges, and it leaves memory free (the iPhone 13 has 3.8 GB).
    // cacheRamMib 0: by default llama.cpp keeps copies of past prompts in RAM (up to 8 GB) and the
    // phone runs out of memory after the first answer. The on-disk caches (kvCache) stay.
    // batchSize 128: the prompt is read 128 tokens at a time instead of 2048. The working memory
    // on the GPU drops from 503 to 126 MB, at the same speed (measured on the Mac).
    modelConfig: {
      device,
      ctx_size: 2048,
      verbosity: sdk.VERBOSITY.ERROR,
      cacheShareAcrossKeys: STRATEGIA === 'semi',
      cacheRamMib: 0,
      batchSize: 128,
    },
  } as never);
}

/** Loads the model into memory (only once) and prepares the level's prompt in the cache. */
export async function caricaProf(livello: Livello): Promise<void> {
  await caricaModello();
  if (!preparati.has(livello)) {
    preparati.add(livello);
    // Processes the system prompt straight away and saves it in the cache: the first question starts faster.
    const id = modelId!;
    prefill = prefill.then(async () => {
      try {
        const run = sdk.completion({
          modelId: id,
          history: [{ role: 'system', content: promptProf(livello) }],
          kvCache: STRATEGIA === 'semi' ? chiaveSistema(livello) : true,
          prefill: true,
          stream: true,
        } as never);
        await run.final;
      } catch {
        preparati.delete(livello);
      }
    });
  }
  await prefill;
}

/** A generation in progress: whether it has been stopped, and the id to stop it in the SDK. */
type Controllo = { annullato: boolean; requestId?: string };

function ferma(c: Controllo) {
  c.annullato = true;
  if (c.requestId) void sdk.cancel({ requestId: c.requestId }).catch(() => undefined);
}

/** Makes the model generate in streaming: `onTesto` receives all the text arrived so far. */
async function genera(parametri: { modelId: string } & Record<string, unknown>, c: Controllo, onTesto?: (testo: string) => void) {
  const run = sdk.completion({ stream: true, captureThinking: true, ...parametri } as never) as unknown as {
    requestId?: string;
    events: AsyncIterable<{ type: string; text?: string }>;
    final: Promise<{ stats?: Record<string, number> } | undefined>;
  };
  c.requestId = run.requestId;
  if (c.annullato) ferma(c);
  let testo = '';
  for await (const ev of run.events) {
    if (ev.type === 'contentDelta' && ev.text) {
      testo += ev.text;
      onTesto?.(testo);
    }
  }
  const fine = await run.final;
  return { testo, primoToken: fine?.stats?.timeToFirstToken, tokenAlSecondo: fine?.stats?.tokensPerSecond };
}

/**
 * Asks the model a question; `onTesto` receives the text as it arrives.
 * `nuova` = first message of a conversation (new topic).
 */
export function chiediAlProf(storia: Messaggio[], livello: Livello, nuova: boolean, onTesto: (testo: string) => void) {
  const c: Controllo = { annullato: false };
  const fatto = (async (): Promise<Statistiche> => {
    await prefill;
    if (!modelId) throw new Error('Il Prof non è caricato');
    if (c.annullato) return {};
    const daCapo = nuova || !chatValida;
    let cache: { kvCache: string | boolean; seedFrom?: string } = { kvCache: true };
    if (STRATEGIA === 'semi') {
      if (daCapo) await sdk.deleteCache({ kvCacheKey: CHIAVE_CHAT }).catch(() => undefined);
      cache = { kvCache: CHIAVE_CHAT, ...(daCapo && preparati.has(livello) && { seedFrom: chiaveSistema(livello) }) };
    }
    chatValida = false;
    const r = await genera(
      { modelId, history: storia, ...cache, generationParams: { temperature: 0, predict: 400, reasoningBudget: 0 } },
      c,
      onTesto,
    );
    chatValida = !c.annullato;
    return { primoToken: r.primoToken, tokenAlSecondo: r.tokenAlSecondo };
  })();
  return {
    fatto,
    annulla: () => {
      ferma(c);
      chatValida = false;
    },
  };
}

/** Loads the model without preparing the Prof's prompt (for correction and exercises). */
export async function caricaModelloIA(): Promise<void> {
  await caricaModello();
}

export type OpzioniJson = { temperatura?: number; predict?: number };

/** Requests in progress outside the Prof chat: they are stopped before freeing memory. */
const richiesteInCorso = new Set<() => void>();

/**
 * A request outside the Prof chat (correction, exercises, conversation). If it is stopped
 * the promise rejects with "annullato".
 */
function richiesta<T>(lavoro: (modelId: string, c: Controllo) => Promise<T>) {
  const c: Controllo = { annullato: false };
  const fatto = (async (): Promise<T> => {
    await prefill;
    if (!modelId) throw new Error('Il modello non è caricato');
    // The Prof chat cache no longer matches the messages: the next question starts from scratch.
    chatValida = false;
    const r = await lavoro(modelId, c);
    if (c.annullato) throw new Error('annullato');
    return r;
  })();
  const annulla = () => ferma(c);
  richiesteInCorso.add(annulla);
  void fatto.catch(() => undefined).finally(() => richiesteInCorso.delete(annulla));
  return { fatto, annulla };
}

/**
 * A one-off question with a JSON answer constrained to `schema` (the llama.cpp grammar guarantees
 * valid JSON). `onTesto` receives the raw text as it arrives. It does not use the Prof chat.
 */
export function chiediJson(
  sistema: string,
  messaggio: string,
  schema: object,
  opzioni: OpzioniJson = {},
  onTesto?: (grezza: string) => void,
) {
  return richiesta(async (id, c) => {
    const inizio = Date.now();
    const { testo } = await genera(
      {
        modelId: id,
        history: [
          { role: 'system', content: sistema },
          { role: 'user', content: messaggio },
        ],
        kvCache: true,
        responseFormat: { type: 'json_schema', jsonSchema: { name: 'risposta', schema } },
        generationParams: { temperature: opzioni.temperatura ?? 0, predict: opzioni.predict ?? 500, reasoningBudget: 0 },
      },
      c,
      onTesto,
    );
    return { grezza: testo, ms: Date.now() - inizio };
  });
}

/**
 * A conversation line (role-play): the model answers in free text to the given story.
 * It does not use the Prof chat. `onTesto` receives the text as it arrives.
 */
export function chiediTesto(storia: Messaggio[], opzioni: OpzioniJson = {}, onTesto?: (testo: string) => void) {
  return richiesta(async (id, c) => {
    const inizio = Date.now();
    const r = await genera(
      {
        modelId: id,
        history: storia,
        kvCache: false,
        generationParams: { temperature: opzioni.temperatura ?? 0.3, predict: opzioni.predict ?? 90, reasoningBudget: 0 },
      },
      c,
      onTesto,
    );
    return { ...r, ms: Date.now() - inizio };
  });
}

/** Frees the memory (1.3 GB) when the Prof is no longer needed. The file stays on the phone. */
export async function liberaProf(): Promise<void> {
  richiesteInCorso.forEach((annulla) => annulla());
  if (caricamento) await caricamento.catch(() => undefined);
  if (!modelId) return;
  const id = modelId;
  modelId = null;
  preparati.clear();
  chatValida = false;
  await prefill.catch(() => undefined);
  await sdk.unloadModel({ modelId: id, clearStorage: false }).catch(() => undefined);
}

export const profCaricato = () => modelId !== null;

/** Only for the tests on the phone: the process memory, as the SDK reports it. */
export const risorseDiSistema = () => sdk.getSystemResources({ sample: true } as never) as Promise<unknown>;
