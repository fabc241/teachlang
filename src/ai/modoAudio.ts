// The iOS audio mode: playback only (the English voice) or playback + microphone (speaking exercises).
// The voice plays even with the silent switch on and lowers other apps' music while it speaks.
// With the microphone on, audio keeps coming out of the loudspeaker, not the phone-call earpiece.

import { setAudioModeAsync } from 'expo-audio';

let attuale: 'ascolto' | 'microfono' | null = null;
let coda: Promise<void> = Promise.resolve();

function imposta(modo: 'ascolto' | 'microfono'): Promise<void> {
  coda = coda.then(async () => {
    if (attuale === modo) return;
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      allowsRecording: modo === 'microfono',
      shouldRouteThroughEarpiece: false,
    }).catch(() => undefined);
    attuale = modo;
  });
  return coda;
}

/** Before making the voice speak. If the microphone is on it leaves it on (it can still be heard). */
export const modoAscolto = () => (attuale ? Promise.resolve() : imposta('ascolto'));
/** Before recording. */
export const modoMicrofono = () => imposta('microfono');
/** Leaving the speaking exercises: the microphone is turned off, audio goes back to full volume. */
export const spegniMicrofono = () => imposta('ascolto');
