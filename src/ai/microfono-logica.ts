// When to stop recording, from the microphone volume (in dB, from -160 to 0). Pure logic.
//
// The room noise is measured in the first 400 ms; voice is whatever exceeds the noise by 12 dB
// (the threshold stays between -45 and -26 dB). Recording ends by itself after 2 seconds of silence after speaking,
// after 8 seconds with no voice, or after 15 seconds in total. The student can always stop it earlier.

export const MICROFONO = {
  calibrazioneMs: 400,
  sopraRumoreDb: 12,
  sogliaMinimaDb: -45,
  /** The measured noise does not exceed this value: someone who starts speaking immediately would raise the threshold too much. */
  rumoreMassimoDb: -38,
  silenzioFinaleMs: 2000,
  senzaVoceMs: 8000,
  massimoMs: 15000,
} as const;

export type Ascolto = { inizio: number; rumore: number; parlato: boolean; ultimaVoce: number };
export type Fine = 'silenzio' | 'nessuna-voce' | 'massimo';

export const nuovoAscolto = (t: number): Ascolto => ({ inizio: t, rumore: 0, parlato: false, ultimaVoce: t });

/** A new volume value: updates the state and says whether it is time to stop. */
export function campione(a: Ascolto, t: number, db: number | undefined): { a: Ascolto; fine: Fine | null } {
  const trascorso = t - a.inizio;
  if (trascorso >= MICROFONO.massimoMs) return { a, fine: 'massimo' };
  if (db === undefined || !Number.isFinite(db)) return { a, fine: null };
  if (trascorso < MICROFONO.calibrazioneMs) return { a: { ...a, rumore: Math.min(a.rumore, db) }, fine: null };
  const rumore = Math.min(a.rumore, MICROFONO.rumoreMassimoDb);
  const soglia = Math.max(rumore + MICROFONO.sopraRumoreDb, MICROFONO.sogliaMinimaDb);
  const nuovo = db > soglia ? { ...a, parlato: true, ultimaVoce: t } : a;
  if (nuovo.parlato && t - nuovo.ultimaVoce >= MICROFONO.silenzioFinaleMs) return { a: nuovo, fine: 'silenzio' };
  if (!nuovo.parlato && trascorso >= MICROFONO.senzaVoceMs) return { a: nuovo, fine: 'nessuna-voce' };
  return { a: nuovo, fine: null };
}

/** The volume from 0 to 1, to draw the bars while speaking. */
export function livello(db: number | undefined): number {
  if (db === undefined || !Number.isFinite(db)) return 0;
  return Math.max(0, Math.min(1, (db + 55) / 45));
}
