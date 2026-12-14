// The Prof (Qwen3.5 2B, 1.3 GB) needs an iPhone with 4 GB of memory: on 2–3 GB models
// (iPhone 8, X, XR, XS, SE 2nd gen.) iOS kills the app while the model loads. There the Prof, the correction,
// the AI exercises and the conversation stay off; the Course, Listening, Speaking and Games still work.

import * as Device from 'expo-device';

/**
 * "4 GB" phones report about 3.7–4.0 billion bytes, "3 GB" ones about 2.8–3.0:
 * the threshold sits in between.
 */
export const MEMORIA_MINIMA = 3_300_000_000;

/** `totale` is the phone's memory in bytes; null when unknown (browser): then we just try. */
export function memoriaSufficiente(totale: number | null): boolean {
  return totale == null || totale >= MEMORIA_MINIMA;
}

/** The phone has enough memory for the Prof. */
export const telefonoAdatto = (): boolean => memoriaSufficiente(Device.totalMemory);
