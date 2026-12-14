// State of the English voice: model download and which sentence is being listened to.
// One audio at a time: tapping another "listen" stops the previous one.

import { AppState } from 'react-native';
import { create } from 'zustand';
import { useProgressi } from '../progress/store';
import { messaggioErrore } from './comune';
import { registraTempi } from './registro';
import { azioniScaricamento, type AzioniScaricamento } from './statoScaricamento';
import { liberaVoce, parla, preparaAudio, scaricaVoce, voceCaricata, voceScaricata } from './voce';
import { VELOCITA, type Pezzo } from './voce-logica';

export type FaseVoce = 'controllo' | 'da-scaricare' | 'scaricamento' | 'pronta' | 'errore';

type Stato = {
  fase: FaseVoce;
  avanzamento: { scaricati: number; totale: number; percentuale: number } | null;
  errore: string | null;
  /** The audio in progress: `prepara` = the voice is generating, `parla` = it can be heard. */
  inCorso: { id: string; stato: 'prepara' | 'parla' } | null;
};

type Azioni = AzioniScaricamento & {
  /** Reads the sentences; if `id` is already playing it stops it (the button works as play/stop). */
  ascolta: (id: string, pezzi: Pezzo[], opzioni?: { lento?: boolean }) => Promise<void>;
  /** Generates an exercise's audio in advance, so it starts straight away when listened to. */
  prepara: (pezzi: Pezzo[]) => void;
  ferma: () => void;
};

let fermaAudio: (() => void) | null = null;
let preparazione = 0;
const velocita = () => VELOCITA[useProgressi.getState().velocitaVoce];

export const useVoce = create<Stato & Azioni>()((set, get) => ({
  fase: 'controllo',
  avanzamento: null,
  errore: null,
  inCorso: null,

  ...azioniScaricamento<'pronta'>(set, get, { presente: voceScaricata, scarica: scaricaVoce, pronto: 'pronta', senzaControllo: ['scaricamento', 'pronta'] }),

  ascolta: async (id, pezzi, opzioni = {}) => {
    const prima = get().inCorso;
    get().ferma();
    if (prima?.id === id || get().fase !== 'pronta' || pezzi.length === 0) return;
    usata();
    const eraCaricata = voceCaricata();
    set({ inCorso: { id, stato: 'prepara' } });
    const { fatto, ferma } = parla(pezzi, { velocita: velocita(), lento: opzioni.lento }, () => {
      if (get().inCorso?.id === id) set({ inCorso: { id, stato: 'parla' } });
    });
    fermaAudio = ferma;
    try {
      const tempi = await fatto;
      void registraTempi(
        {
          frasi: pezzi.length,
          caratteri: pezzi.reduce((n, p) => n + p.testo.length, 0),
          velocita: useProgressi.getState().velocitaVoce,
          lento: opzioni.lento ? 1 : 0,
          voceGiaCaricata: eraCaricata ? 1 : 0,
          ...tempi,
        },
        'voce-tempi.log',
      );
    } catch (e) {
      set({ errore: messaggioErrore(e) });
    } finally {
      if (fermaAudio === ferma) fermaAudio = null;
      if (get().inCorso?.id === id) set({ inCorso: null });
      usata();
    }
  },

  prepara: (pezzi) => {
    if (get().fase !== 'pronta') return;
    const mia = ++preparazione;
    usata();
    void preparaAudio(pezzi, velocita().voce, () => mia !== preparazione)
      .then((tempi) => {
        if (tempi.generati) void registraTempi({ preparazione: 1, velocita: useProgressi.getState().velocitaVoce, ...tempi }, 'voce-tempi.log');
      })
      .finally(usata);
  },

  ferma: () => {
    fermaAudio?.();
    fermaAudio = null;
    if (get().inCorso) set({ inCorso: null });
  },
}));

// ── Memory: the voice takes about 300 MB. It is freed after 3 minutes unused, or in the background. ──

let timer: ReturnType<typeof setTimeout> | null = null;
function usata() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    if (!useVoce.getState().inCorso) void liberaVoce();
  }, 180_000);
}

/** Leaving a page with audio: the current audio and the advance preparation are stopped. */
export function fermaVoce() {
  preparazione++;
  useVoce.getState().ferma();
}

AppState.addEventListener('change', (stato) => {
  if (stato === 'background') {
    fermaVoce();
    if (timer) clearTimeout(timer);
    void liberaVoce();
  }
});
