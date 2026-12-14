import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Velocita } from '../ai/voce-logica';
import type { Livello } from '../content/tipi';
import {
  PROGRESSI_INIZIALI,
  giornoLocale,
  registraAscolto,
  registraConversazione,
  registraEserciziIA,
  registraGioco,
  registraLezione,
  registraParlato,
  registraRipasso,
  registraScrittura,
  type Progressi,
  type TipoGioco,
} from './logica';
import { aggiornaMedaglie } from './medaglie';
import { applicaIngresso, registraTestUnita } from './percorso';

type DatiSessione = { lezioneId: string; primoColpo: number; totale: number; errori: number };

type Azioni = {
  /** Saves a finished lesson and returns the XP earned. */
  completaLezione: (dati: DatiSessione) => number;
  completaAscolto: (dati: DatiSessione) => number;
  completaParlato: (dati: DatiSessione) => number;
  completaRipasso: (corrette: number) => number;
  completaScrittura: (tracciaId: string, voto: number) => number;
  completaEserciziIA: (primoColpo: number) => number;
  /** A finished end-of-unit test: XP and whether it is passed. */
  completaTestUnita: (unitaId: string, giuste: number, totale: number) => { xp: number; superato: boolean };
  /** The placement test finished: skips the units of the levels below. */
  applicaIngresso: (livello: Livello) => void;
  /** On first launch the student chose to start from scratch. */
  segnaBenvenuto: () => void;
  /** A finished game (score 0-100): returns the XP. */
  completaGioco: (gioco: TipoGioco, punteggio: number) => number;
  /** A finished voice conversation: goals reached out of total. Returns the XP. */
  completaConversazione: (scenarioId: string, fatti: number, totale: number) => number;
  /** The new medals have been shown. */
  medaglieViste: () => void;
  impostaVelocitaVoce: (v: Velocita) => void;
  impostaObiettivo: (xp: number) => void;
  impostaLivello: (livello: Livello) => void;
  azzera: () => void;
};

/** Medals that arrived and have not been shown yet (not saved: they are seen on the end screen). */
type Mostra = { medaglieNuove: string[] };

export const useProgressi = create<Progressi & Mostra & Azioni>()(
  persist(
    (set, get) => {
      /** Saves progress after an activity and checks whether any medal has arrived. */
      const salva = ({ progressi, xp }: { progressi: Progressi; xp: number }) => {
        const { progressi: conMedaglie, nuove } = aggiornaMedaglie(progressi, giornoLocale());
        set({ ...conMedaglie, medaglieNuove: [...get().medaglieNuove, ...nuove] });
        return xp;
      };
      return {
        ...PROGRESSI_INIZIALI,
        medaglieNuove: [],
        completaLezione: (dati) => salva(registraLezione(get(), dati, giornoLocale())),
        completaAscolto: (dati) => salva(registraAscolto(get(), dati, giornoLocale())),
        completaParlato: (dati) => salva(registraParlato(get(), dati, giornoLocale())),
        completaRipasso: (corrette) => salva(registraRipasso(get(), corrette, giornoLocale())),
        completaScrittura: (tracciaId, voto) => salva(registraScrittura(get(), tracciaId, voto, giornoLocale())),
        completaEserciziIA: (primoColpo) => salva(registraEserciziIA(get(), primoColpo, giornoLocale())),
        completaConversazione: (scenarioId, fatti, totale) => salva(registraConversazione(get(), scenarioId, fatti, totale, giornoLocale())),
        completaGioco: (gioco, punteggio) => salva(registraGioco(get(), gioco, punteggio, giornoLocale())),
        completaTestUnita: (unitaId, giuste, totale) => {
          const r = registraTestUnita(get(), unitaId, giuste, totale, giornoLocale());
          salva(r);
          return { xp: r.xp, superato: r.superato };
        },
        applicaIngresso: (livello) => set(applicaIngresso(get(), livello, giornoLocale())),
        segnaBenvenuto: () => set({ benvenutoVisto: true }),
        medaglieViste: () => {
          if (get().medaglieNuove.length) set({ medaglieNuove: [] });
        },
        impostaObiettivo: (obiettivoGiornaliero) => set({ obiettivoGiornaliero }),
        impostaLivello: (livello) => set({ livello }),
        impostaVelocitaVoce: (velocitaVoce) => set({ velocitaVoce }),
        // The voice speed is a preference, not progress: it stays.
        azzera: () => set({ ...PROGRESSI_INIZIALI, medaglieNuove: [], velocitaVoce: get().velocitaVoce }),
      };
    },
    {
      name: 'progressi',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // The new fields (ascolti, parlati, scritture, giochi, medaglie, velocitaVoce) are missing from progress saved by
      // earlier versions: zustand's merge takes them from the initial values.
      partialize: ({ xp, xpPerGiorno, serie, lezioni, ascolti, parlati, scritture, giochi, conversazioni, medaglie, obiettivoGiornaliero, livello, velocitaVoce, testUnita, ingresso, benvenutoVisto }) => ({
        xp,
        xpPerGiorno,
        serie,
        lezioni,
        ascolti,
        parlati,
        scritture,
        giochi,
        conversazioni,
        medaglie,
        obiettivoGiornaliero,
        livello,
        velocitaVoce,
        testUnita,
        ingresso,
        benvenutoVisto,
      }),
    },
  ),
);
