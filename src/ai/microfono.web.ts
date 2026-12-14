// The microphone in the browser preview: it records nothing. It pretends the student
// spoke for a couple of seconds and delivers a "recording" carrying the spoken text:
// the first time it skips a word (to see how errors are marked), from the second time on it is right.

import { useCallback, useEffect, useRef, useState } from 'react';

export const MICROFONO_SIMULATO = true;

export type StatoMicrofono = 'pronto' | 'avvio' | 'registra' | 'permesso-negato' | 'errore';

export const apriImpostazioni = () => undefined;
export function cancellaRegistrazione(_uri: string) {}

const tentativi = new Map<string, number>();

function detto(testo: string): string {
  const n = tentativi.get(testo) ?? 0;
  tentativi.set(testo, n + 1);
  const parole = testo.split(' ');
  if (n > 0 || parole.length < 3) return testo;
  parole.splice(1, 1);
  return parole.join(' ');
}

export function useMicrofono(onFine: (uri: string | null) => void) {
  const [stato, setStato] = useState<StatoMicrofono>('pronto');
  const [volume, setVolume] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const testo = useRef('');
  const fine = useRef(onFine);
  useEffect(() => {
    fine.current = onFine;
  }, [onFine]);

  const pulisci = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setVolume(0);
  };

  const ferma = useCallback(async () => {
    if (!timer.current) return;
    pulisci();
    setStato('pronto');
    fine.current(`simulato:${testo.current}`);
  }, []);

  const avvia = useCallback(
    async (simulazione?: string) => {
      if (timer.current) return;
      testo.current = detto(simulazione ?? 'Hello');
      setStato('registra');
      const inizio = Date.now();
      timer.current = setInterval(() => {
        setVolume(0.3 + Math.random() * 0.6);
        if (Date.now() - inizio > 2200) void ferma();
      }, 100);
    },
    [ferma],
  );

  const annulla = useCallback(() => {
    pulisci();
    setStato('pronto');
  }, []);

  useEffect(() => () => pulisci(), []);

  return { stato, volume, avvia, ferma, annulla };
}
