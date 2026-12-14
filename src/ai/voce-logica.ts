// Pure logic of the English voice (no SDK or React): voices, speed, text to read,
// names of the cached audio files, preparation order.

/** The Supertonic voices used by the app: a woman and a man (for dialogues). */
export type VoceId = 'F1' | 'M1';
export type Velocita = 'lenta' | 'normale' | 'veloce';

/** A piece to read aloud: a sentence or a line of a dialogue. */
export type Pezzo = { testo: string; voce: VoceId };

/**
 * Supertonic speed (ttsSpeed). 1 = native speaker speed.
 * "Normal" is a little slower than real speech, suited to learners.
 */
/**
 * How each speed is obtained on the phone: the voice generates the audio at `voce`, the player plays it at `ritmo`.
 * Generated faster than 0.9 the voice skips words ("Tom isn't at home" becomes "Tom is at home"): Fast
 * uses the Normal audio, played a little faster (without changing the pitch of the voice).
 */
export const VELOCITA: Record<Velocita, { voce: number; ritmo: number }> = {
  lenta: { voce: 0.75, ritmo: 1 },
  normale: { voce: 0.9, ritmo: 1 },
  veloce: { voce: 0.9, ritmo: 1.1 },
};

/** The tortoise button replays the audio at 75% (player speed, without regenerating it). */
export const RITMO_LENTO = 0.75;

/** Pause between one line of a dialogue and the next. */
export const PAUSA_BATTUTE_MS = 450;

/**
 * The text as it should be read: without highlighting and without brackets (the voice skips words in brackets);
 * any remaining "a / b" is read "a, b".
 */
export function testoDaLeggere(testo: string): string {
  return testo
    .replace(/==/g, '')
    .replace(/[()]/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/…/g, '...')
    .replace(/___/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The sentences to read for a text. "a / b" alternatives (e.g. "man / woman") become separate sentences,
 * read one after the other: read together, the voice sometimes skips the second word.
 */
export function pezziDaTesto(testo: string, voce: VoceId = 'F1'): Pezzo[] {
  return testo
    .split(/\s+\/\s+/)
    .map((t) => t.trim())
    .filter((t) => testoDaLeggere(t))
    .map((t) => ({ testo: t, voce }));
}

/** 32-bit FNV-1a hash, in hex: a short, stable name for an audio file. */
export function hash(testo: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Name of the cached audio file for a sentence, a voice and a speed. */
export function nomeFileAudio(p: Pezzo, velocita: number): string {
  const testo = testoDaLeggere(p.testo);
  return `${p.voce}-${Math.round(velocita * 100)}-${hash(testo)}-${testo.length}.wav`;
}

/**
 * The sentences to generate, without duplicates, grouped by voice: the phone keeps one voice
 * in memory at a time, so the voice changes at most once. The voice of the first piece first.
 */
export function ordinePreparazione(pezzi: Pezzo[]): Pezzo[] {
  const visti = new Set<string>();
  const unici = pezzi.filter((p) => {
    const k = `${p.voce}|${testoDaLeggere(p.testo)}`;
    if (visti.has(k) || !testoDaLeggere(p.testo)) return false;
    visti.add(k);
    return true;
  });
  const prima = unici[0]?.voce;
  return [...unici.filter((p) => p.voce === prima), ...unici.filter((p) => p.voce !== prima)];
}

/**
 * In which order to request the audio of the sentences after the first (indices into `pezzi`), while listening:
 * grouped by voice, the voice of the first sentence (already loaded) first. Requesting them in dialogue
 * order would change voice at every line, and every voice change uses memory.
 */
export function ordineRichieste(pezzi: Pezzo[]): number[] {
  const voci: Pezzo['voce'][] = [];
  for (const p of pezzi) if (!voci.includes(p.voce)) voci.push(p.voce);
  return pezzi
    .map((p, i) => ({ i, gruppo: voci.indexOf(p.voce) }))
    .slice(1)
    .sort((a, b) => a.gruppo - b.gruppo || a.i - b.i)
    .map((x) => x.i);
}
