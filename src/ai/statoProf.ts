// State of the Prof: model download and loading, and the chat.
// It is not saved: the chat starts over when the app is reopened.

import { AppState } from 'react-native';
import { create } from 'zustand';
import { SCHEDE, type Esempio, type Livello, type Scheda } from '../content';
import { useProgressi } from '../progress/store';
import { messaggioErrore } from './comune';
import { MAX_DOMANDA, NESSUNA_SCHEDA, cercaSchede, controllaRisposta, conversazione, errorePertinente, esempiPertinenti, type Messaggio } from './prof';
import { telefonoAdatto } from './dispositivo';
import { registraTempi } from './registro';
import { caricaProf, chiediAlProf, liberaProf, profCaricato, profScaricato, scaricaProf } from './qvac';
import { azioniScaricamento, type AzioniScaricamento } from './statoScaricamento';
import { liberaVoce, voceCaricata } from './voce';
import { liberaWhisper, whisperCaricato } from './whisper';

/** non-adatto = the phone does not have enough memory for the model (see dispositivo.ts): no download. */
export type Fase = 'controllo' | 'da-scaricare' | 'scaricamento' | 'caricamento' | 'pronto' | 'errore' | 'non-adatto';

export type Battuta = {
  id: number;
  autore: 'studente' | 'prof';
  testo: string;
  /** pensa = waiting for the first word; scrive = the text is arriving. */
  stato: 'pensa' | 'scrive' | 'fatto' | 'interrotto' | 'errore';
  schedaId?: string;
  /** Other grammar cards that might be of interest. */
  altre?: string[];
  /** Copied from the grammar card (verified) and shown below the model's explanation. */
  esempi?: Esempio[];
  errore?: { sbagliato: string; giusto: string; nota: string };
  /** The fixed "I don't have a card" answer: the suggested questions are shown below it. */
  senzaScheda?: boolean;
  /** Milliseconds from sending to the first word (to measure speed). */
  attesaMs?: number;
};

type Stato = {
  fase: Fase;
  avanzamento: { scaricati: number; totale: number; percentuale: number } | null;
  errore: string | null;
  battute: Battuta[];
  occupato: boolean;
  /** The model is being loaded into memory right now. */
  inPreparazione: boolean;
  /** Conversation sent to the model and the grammar card being discussed. */
  storia: Messaggio[];
  schedaCorrente: string | null;
};

type Azioni = AzioniScaricamento & {
  prepara: (livello: Livello) => Promise<void>;
  chiedi: (domanda: string, livello: Livello) => Promise<void>;
  interrompi: () => void;
  nuovaChat: () => void;
  libera: () => Promise<void>;
};

/** Questions that continue the previous topic ("give me another example"). */
const SEGUITO = /esempi|ancora|altr[oaie]\b|non (ho )?capit|spiega|perch[eé]|e se\b|quindi|cio[eè]|invece|meglio|semplic|di nuovo|ripet|traduc|giust[oa]|sbagliat/i;

let annullaRisposta: (() => void) | null = null;
let prossimoId = 1;

export const useProf = create<Stato & Azioni>()((set, get) => {
  const aggiorna = (id: number, cambi: Partial<Battuta>) =>
    set((s) => ({ battute: s.battute.map((b) => (b.id === id ? { ...b, ...cambi } : b)) }));

  return {
    fase: telefonoAdatto() ? 'controllo' : 'non-adatto',
    avanzamento: null,
    errore: null,
    battute: [],
    occupato: false,
    inPreparazione: false,
    storia: [],
    schedaCorrente: null,

    // 'caricamento' = the model is on the phone but not in memory yet: `prepara` loads it.
    ...azioniScaricamento<'caricamento' | 'pronto' | 'non-adatto'>(set, get, {
      presente: profScaricato,
      scarica: scaricaProf,
      pronto: 'caricamento',
      senzaControllo: ['scaricamento', 'pronto', 'caricamento', 'non-adatto'],
      bloccato: 'non-adatto',
      dopoDownload: () => void get().prepara(useProgressi.getState().livello),
    }),

    prepara: async (livello) => {
      const { fase } = get();
      if (fase !== 'caricamento' && fase !== 'pronto') return;
      set({ inPreparazione: true });
      try {
        await caricaProf(livello);
        set({ fase: 'pronto' });
      } catch (e) {
        set({ fase: 'errore', errore: messaggioErrore(e) });
      } finally {
        set({ inPreparazione: false });
      }
    },

    chiedi: async (domanda, livello) => {
      // As in the text box: a question arriving from a link must not fill up the model's context.
      const testo = domanda.trim().slice(0, MAX_DOMANDA);
      // Phone without enough memory (even if the chat is opened from a link): the model is not loaded.
      if (!testo || get().occupato || get().fase === 'non-adatto') return;
      const studente: Battuta = { id: prossimoId++, autore: 'studente', testo, stato: 'fatto' };
      set((s) => ({ battute: [...s.battute, studente] }));

      const trovate = cercaSchede(testo, SCHEDE, livello);
      const { schedaCorrente, storia } = get();
      let trovata: Scheda | undefined = trovate[0]?.scheda;
      // No grammar card, but it is a follow-up question: stay on the previous topic.
      if (!trovata && schedaCorrente && storia.length && SEGUITO.test(testo)) {
        trovata = SCHEDE.find((s) => s.id === schedaCorrente);
      }
      if (!trovata) {
        set((s) => ({
          battute: [...s.battute, { id: prossimoId++, autore: 'prof', testo: NESSUNA_SCHEDA, stato: 'fatto', senzaScheda: true }],
        }));
        return;
      }
      const scheda = trovata;

      const messaggi = conversazione(livello, storia, schedaCorrente, scheda, testo);
      // New topic: below the explanation the app shows examples and a typical error taken from the card.
      // In follow-up questions only the model answers (e.g. "give me more examples").
      const nuovoArgomento = messaggi.length === 2;
      const id = prossimoId++;
      set((s) => ({
        occupato: true,
        battute: [
          ...s.battute,
          {
            id,
            autore: 'prof',
            testo: '',
            stato: 'pensa',
            schedaId: scheda.id,
            altre: trovate.slice(1).map((t) => t.scheda.id),
            ...(nuovoArgomento && { esempi: esempiPertinenti(scheda, testo), errore: errorePertinente(scheda, testo) }),
          },
        ],
      }));

      const inizio = Date.now();
      const eraCaricato = profCaricato();
      const appAllInizio = AppState.currentState;
      const altriInMemoria = (voceCaricata() ? 'voce' : '') + (whisperCaricato() ? '+whisper' : '');
      let caricatoMs = 0;
      let primaParola = 0;
      let ultimo = '';
      const interrotta = () => get().battute.find((b) => b.id === id)?.stato === 'interrotto';
      try {
        if (!profCaricato()) set({ inPreparazione: true });
        // The chat does not use the voice and Whisper: they leave memory while the Prof writes (as in the
        // voice conversation). They reload by themselves when needed, in about a second.
        await Promise.all([liberaVoce(), liberaWhisper()]);
        await caricaProf(livello);
        set({ fase: 'pronto', inPreparazione: false });
        caricatoMs = Date.now() - inizio;
        if (interrotta()) throw new Error('interrotta');
        const { fatto, annulla } = chiediAlProf(messaggi, livello, nuovoArgomento, (parziale) => {
          if (interrotta()) return;
          ultimo = parziale;
          if (!primaParola && parziale.trim()) {
            primaParola = Date.now() - inizio;
            aggiorna(id, { stato: 'scrive', attesaMs: primaParola });
          }
          aggiorna(id, { testo: controllaRisposta(parziale, scheda) });
        });
        annullaRisposta = annulla;
        const stats = await fatto;
        void registraTempi({
          scheda: scheda.id,
          livello,
          seguito: nuovoArgomento ? 0 : 1,
          modelloGiaCaricato: eraCaricato ? 1 : 0,
          caricamentoMs: caricatoMs,
          primaParolaMs: primaParola,
          primoTokenMs: stats.primoToken,
          tokenAlSecondo: stats.tokenAlSecondo,
          totaleMs: Date.now() - inizio,
          parole: ultimo.trim().split(/\s+/).length,
          app: `${appAllInizio}→${AppState.currentState}`,
          altriInMemoria: altriInMemoria || 'nessuno',
        });
        if (interrotta()) {
          // The answer is half done: better not to use it as context.
          set({ storia: [], schedaCorrente: null });
        } else {
          const finale = controllaRisposta(ultimo.trim(), scheda, true);
          aggiorna(id, { stato: 'fatto', testo: finale });
          set({ storia: [...messaggi, { role: 'assistant', content: finale }], schedaCorrente: scheda.id });
        }
      } catch (e) {
        if (!interrotta()) aggiorna(id, { stato: 'errore', testo: messaggioErrore(e) });
        set({ storia: [], schedaCorrente: null });
      } finally {
        annullaRisposta = null;
        set({ occupato: false, inPreparazione: false });
      }
    },

    interrompi: () => {
      const inCorso = get().battute.find((b) => b.stato === 'pensa' || b.stato === 'scrive');
      if (inCorso) aggiorna(inCorso.id, { stato: 'interrotto' });
      annullaRisposta?.();
    },

    nuovaChat: () => {
      get().interrompi();
      set({ battute: [], storia: [], schedaCorrente: null });
    },

    libera: async () => {
      get().interrompi();
      await liberaProf();
      if (get().fase === 'pronto') set({ fase: 'caricamento' });
    },
  };
});

// ── Memory: the model takes 1.3 GB. It is loaded only when needed and freed when no longer needed. ──

let timerLibera: ReturnType<typeof setTimeout> | null = null;
/** The Prof page or the chat is open. */
let inUso = false;

const fermaTimer = () => {
  if (timerLibera) clearTimeout(timerLibera);
  timerLibera = null;
};

/** The Prof is about to be used: no freeing of memory. */
export function profInUso() {
  inUso = true;
  fermaTimer();
}

/**
 * The student has left the Prof: frees the memory if they do not come back within `ms`.
 * `ferma` also stops the answer in progress (when the chat is closed).
 */
export function profNonInUso({ ferma = false, ms = 120_000 } = {}) {
  if (ferma) useProf.getState().interrompi();
  inUso = false;
  fermaTimer();
  timerLibera = setTimeout(() => void useProf.getState().libera(), ms);
}

// In the background iOS does not allow GPU use: everything stops and the memory is freed straight away.
AppState.addEventListener('change', (stato) => {
  if (stato === 'background') {
    fermaTimer();
    void useProf.getState().libera();
  } else if (stato === 'active' && inUso) {
    // Back to the app with the Prof open: it is reloaded straight away, so the next question does not wait.
    void useProf.getState().prepara(useProgressi.getState().livello);
  }
});
