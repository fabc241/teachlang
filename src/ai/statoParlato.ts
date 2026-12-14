// State of voice recognition (Whisper): model download and transcription of recordings.
//
// Memory: Whisper takes about 150 MB and the English voice about 300 MB. They are loaded when entering the
// speaking exercises and freed when leaving (and when the app goes to the background), so the Prof (1.3 GB)
// always has room.

import { AppState } from 'react-native';
import { create } from 'zustand';
import { cancellaRegistrazione } from './microfono';
import { spegniMicrofono } from './modoAudio';
import { registraTempi } from './registro';
import type { Sentito } from './scoring';
import { azioniScaricamento, type AzioniScaricamento } from './statoScaricamento';
import { liberaVoce } from './voce';
import { caricaWhisper, liberaWhisper, scaricaWhisper, trascrivi, whisperScaricato } from './whisper';

export type FaseWhisper = 'controllo' | 'da-scaricare' | 'scaricamento' | 'pronto' | 'errore';

type Stato = {
  fase: FaseWhisper;
  avanzamento: { scaricati: number; totale: number; percentuale: number } | null;
  errore: string | null;
};

type Azioni = AzioniScaricamento & {
  /** Prepares Whisper in memory while the student reads the first sentence. */
  prepara: () => void;
  /** Transcribes a recording and deletes it. */
  ascolta: (uri: string, info?: Record<string, number | string>) => Promise<Sentito>;
};

export const useParlato = create<Stato & Azioni>()((set, get) => ({
  fase: 'controllo',
  avanzamento: null,
  errore: null,

  ...azioniScaricamento<'pronto'>(set, get, { presente: whisperScaricato, scarica: scaricaWhisper, pronto: 'pronto', senzaControllo: ['scaricamento', 'pronto'] }),

  prepara: () => {
    if (get().fase === 'pronto') void caricaWhisper().catch(() => undefined);
  },

  ascolta: async (uri, info = {}) => {
    try {
      const r = await trascrivi(uri);
      // Numbers only: what the student says is not saved anywhere.
      void registraTempi(
        { ...info, caricamentoMs: r.caricamentoMs, trascrizioneMs: r.trascrizioneMs, parole: r.parole?.length ?? 0 },
        'parlato-tempi.log',
      );
      return { testo: r.testo, parole: r.parole };
    } finally {
      cancellaRegistrazione(uri);
    }
  },
}));

/** Leaving the speaking exercises: Whisper and the voice are freed and the microphone is turned off. */
export function esciDalParlato() {
  void liberaWhisper();
  void liberaVoce();
  void spegniMicrofono();
}

AppState.addEventListener('change', (stato) => {
  if (stato === 'background') void liberaWhisper();
});
