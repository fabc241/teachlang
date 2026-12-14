// A model download, the same for the Prof, Whisper and the voice: check whether it is already on the phone,
// download it showing progress, cancel the download.

import { messaggioErrore, type Avanzamento, type Download } from './comune';

type FaseComune = 'controllo' | 'da-scaricare' | 'scaricamento' | 'errore';
type StatoScaricamento<F extends string> = { fase: FaseComune | F; avanzamento: Avanzamento | null; errore: string | null };

export type AzioniScaricamento = {
  controlla: () => Promise<void>;
  scarica: () => Promise<void>;
  annullaScaricamento: () => void;
};

/**
 * @param presente is the model already on the phone?
 * @param pronto the phase when the model is there (after the check or the download)
 * @param senzaControllo the phases in which no check is needed (download in progress, model already ready)
 * @param dopoDownload what to do as soon as the download finishes (e.g. load it into memory)
 * @param bloccato the phase in which the download never starts (phone without enough memory)
 */
export function azioniScaricamento<F extends string>(
  set: (cambi: Partial<StatoScaricamento<F>>) => void,
  get: () => StatoScaricamento<F>,
  opzioni: {
    presente: () => Promise<boolean>;
    scarica: (onAvanzamento: (a: Avanzamento) => void) => Download;
    pronto: F;
    senzaControllo: (FaseComune | F)[];
    dopoDownload?: () => void;
    bloccato?: F;
  },
): AzioniScaricamento {
  let controllo: Promise<void> | null = null;
  let annullaDownload: (() => Promise<unknown>) | null = null;
  return {
    // Many screens call it together: one check at a time.
    controlla: () =>
      (controllo ??= (async () => {
        if (opzioni.senzaControllo.includes(get().fase)) return;
        try {
          set({ fase: (await opzioni.presente()) ? opzioni.pronto : 'da-scaricare', errore: null });
        } catch (e) {
          set({ fase: 'errore', errore: messaggioErrore(e) });
        }
      })().finally(() => (controllo = null))),

    scarica: async () => {
      const fase = get().fase;
      if (fase === 'scaricamento' || (opzioni.bloccato && fase === opzioni.bloccato)) return;
      set({ fase: 'scaricamento', avanzamento: { scaricati: 0, totale: 0, percentuale: 0 }, errore: null });
      const { fatto, annulla } = opzioni.scarica((avanzamento) => set({ avanzamento }));
      annullaDownload = annulla;
      try {
        await fatto;
        set({ fase: opzioni.pronto, avanzamento: null });
        opzioni.dopoDownload?.();
      } catch (e) {
        // Cancelled by the student: back to the download screen, with no error.
        if (get().fase !== 'da-scaricare') set({ fase: 'errore', errore: messaggioErrore(e) });
      } finally {
        annullaDownload = null;
      }
    },

    annullaScaricamento: () => {
      set({ fase: 'da-scaricare', avanzamento: null });
      void annullaDownload?.();
    },
  };
}
