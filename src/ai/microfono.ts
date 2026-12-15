// Microphone recording for the speaking exercises: 16 kHz mono WAV (what Whisper uses).
// Recording stops by itself when the student stops speaking (microfono-logica.ts).
// The file is temporary: it is deleted after transcription. In the browser microfono.web.ts is used.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Platform } from 'react-native';
import {
  AudioQuality,
  IOSOutputFormat,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  useAudioRecorder,
  type RecordingOptions,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { campione, livello, nuovoAscolto, type Ascolto } from './microfono-logica';
import { modoMicrofono } from './modoAudio';

export const MICROFONO_SIMULATO = false;

/**
 * Android records AAC (it cannot record WAV) and the decoder in front of Whisper loses the first ~0.3 s
 * of an AAC file: "Hello, my name is Anna" became "My name is Anna" (measured on the Mac with the same
 * QVAC SDK; WAV loses nothing). So on Android the recorder starts this long before the screen says
 * "speak": the lost part is only silence. Meanwhile the screen shows "Accendo il microfono…".
 */
export const PREAVVIO_ANDROID_MS = Platform.OS === 'android' ? 600 : 0;

const OPZIONI: RecordingOptions = {
  extension: '.wav',
  sampleRate: 16000,
  numberOfChannels: 1,
  bitRate: 256000,
  isMeteringEnabled: true,
  ios: {
    extension: '.wav',
    outputFormat: IOSOutputFormat.LINEARPCM,
    audioQuality: AudioQuality.MAX,
    sampleRate: 16000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  android: { extension: '.m4a', outputFormat: 'mpeg4', audioEncoder: 'aac', sampleRate: 16000 },
  web: { mimeType: 'audio/webm', bitsPerSecond: 128000 },
};

export type StatoMicrofono = 'pronto' | 'avvio' | 'registra' | 'permesso-negato' | 'errore';

/** Opens the app's Settings, to allow the microphone after it was denied. */
export const apriImpostazioni = () => void Linking.openSettings();

/** Deletes a recording that has already been transcribed. */
export function cancellaRegistrazione(uri: string) {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {}
}

/**
 * The microphone of an exercise. `onFine` receives the recorded file (or null if there is nothing)
 * when the student taps "stop" or when the recording stops by itself.
 * `avvia(simulazione)`: the text is only used by the browser preview.
 */
export function useMicrofono(onFine: (uri: string | null) => void) {
  const registratore = useAudioRecorder(OPZIONI);
  const [stato, setStato] = useState<StatoMicrofono>('pronto');
  const [volume, setVolume] = useState(0);
  const ascolto = useRef<Ascolto | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const fine = useRef(onFine);
  const attivo = useRef(false);
  useEffect(() => {
    fine.current = onFine;
  }, [onFine]);

  const fermaTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const ferma = useCallback(async () => {
    if (!attivo.current) return;
    attivo.current = false;
    fermaTimer();
    setVolume(0);
    try {
      await registratore.stop();
      setStato('pronto');
      fine.current(registratore.uri);
    } catch {
      setStato('errore');
      fine.current(null);
    }
  }, [registratore]);

  const avvia = useCallback(
    async (_simulazione?: string) => {
      if (attivo.current) return;
      setStato('avvio');
      try {
        let permesso = await getRecordingPermissionsAsync();
        if (!permesso.granted && permesso.canAskAgain) permesso = await requestRecordingPermissionsAsync();
        if (!permesso.granted) return setStato('permesso-negato');
        await modoMicrofono();
        await registratore.prepareToRecordAsync();
        registratore.record();
        attivo.current = true;
        if (PREAVVIO_ANDROID_MS) {
          await new Promise((fatto) => setTimeout(fatto, PREAVVIO_ANDROID_MS));
          if (!attivo.current) return; // stopped or left during the wait
        }
        ascolto.current = nuovoAscolto(Date.now());
        setStato('registra');
        timer.current = setInterval(() => {
          if (!attivo.current || !ascolto.current) return;
          const db = registratore.getStatus().metering;
          setVolume(livello(db));
          const { a, fine: basta } = campione(ascolto.current, Date.now(), db);
          ascolto.current = a;
          if (basta) void ferma();
        }, 100);
      } catch {
        attivo.current = false;
        fermaTimer();
        setStato('errore');
      }
    },
    [registratore, ferma],
  );

  /** Stops without delivering anything (leaving the exercise). */
  const annulla = useCallback(() => {
    if (!attivo.current) return;
    attivo.current = false;
    fermaTimer();
    setVolume(0);
    setStato('pronto');
    void registratore
      .stop()
      .then(() => registratore.uri && cancellaRegistrazione(registratore.uri))
      .catch(() => undefined);
  }, [registratore]);

  useEffect(() => () => annulla(), [annulla]);

  return { stato, volume, avvia, ferma, annulla };
}
