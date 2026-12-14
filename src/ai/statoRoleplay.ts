// The state of the voice conversation: who is speaking, what has been said, the goals reached.
// Every exchange goes through three models on the phone: Whisper understands the student, the model writes
// the character's line, the English voice says it. Nothing that is said is saved:
// once the conversation is over only the result remains (how many goals), and the timing log has numbers only.

import { create } from 'zustand';
import { scenarioPerId, type Scenario } from '../content/scenari';
import { messaggioErrore } from './comune';
import { LIMITE_BATTUTA, LIMITE_VOCE, limiteDiTempo } from './limiteTempo';
import { caricaModelloIA, chiediTesto, profCaricato } from './qvac';
import {
  battutaDiRipiego,
  controllaBattuta,
  fineConversazione,
  finisciBattuta,
  messaggiPersonaggio,
  obiettiviRaggiunti,
  pulisciBattuta,
  type Battuta,
} from './roleplay';
import { registraTempi } from './registro';
import { nienteSentito, pulisciTrascrizione } from './scoring';
import { esciDalParlato, useParlato } from './statoParlato';
import { profInUso, profNonInUso, useProf } from './statoProf';
import { fermaVoce, useVoce } from './statoVoce';
import { liberaVoce } from './voce';
import { liberaWhisper } from './whisper';

/** Whose turn it is. `preparo` = the models are being loaded. */
export type FaseRoleplay = 'preparo' | 'parla-personaggio' | 'tocca-a-te' | 'capisco' | 'pensa' | 'finita' | 'errore';

export type BattutaConId = Battuta & { id: number; ripiego?: boolean };

type Stato = {
  scenarioId: string | null;
  fase: FaseRoleplay;
  battute: BattutaConId[];
  /** The ids of the goals already reached. */
  fatti: string[];
  /** How many times the student has spoken. */
  scambi: number;
  /** Last time Whisper heard nothing. */
  nienteSentito: boolean;
  errore: string | null;
};

type Azioni = {
  /** Starts (or restarts) a scenario: loads the models and has the opening line said. */
  inizia: (scenarioId: string) => Promise<void>;
  /** The student has spoken: `uri` is the recording. */
  rispondi: (uri: string) => Promise<void>;
  /** Closes now (with the goals reached so far). */
  termina: () => void;
  /** Leaving the screen: everything stops and the memory is freed. */
  esci: () => void;
};

const INIZIALE: Stato = { scenarioId: null, fase: 'preparo', battute: [], fatti: [], scambi: 0, nienteSentito: false, errore: null };

let prossimoId = 1;
/** Changes with every conversation: steps still running from a closed conversation stop. */
let giro = 0;
let fermaModello: (() => void) | null = null;
const scenarioDi = (id: string | null): Scenario | undefined => (id ? scenarioPerId(id) : undefined);

export const useRoleplay = create<Stato & Azioni>()((set, get) => {
  const aggiungi = (b: Battuta, extra: Partial<BattutaConId> = {}) =>
    set((s) => ({ battute: [...s.battute, { ...b, id: prossimoId++, ...extra }] }));

  /**
   * The character says a line aloud and we wait for it to finish. If the voice does not start
   * within 10 seconds (phone low on memory) we move on without it: the line is already written.
   * Returns false if the voice was skipped. The opening greeting has no limit: the first time
   * the voice loads together with the large model.
   */
  const dici = async (s: Scenario, testo: string, mio: number, conLimite = true): Promise<boolean> => {
    if (useVoce.getState().fase !== 'pronta') return true;
    const id = `rp-${mio}-${prossimoId++}`;
    if (!conLimite) {
      await useVoce.getState().ascolta(id, [{ testo, voce: s.voce }]);
      return true;
    }
    const limite = limiteDiTempo(LIMITE_VOCE, () => {
      if (useVoce.getState().inCorso?.id === id) useVoce.getState().ferma();
    });
    const parla = useVoce.getState().ascolta(id, [{ testo, voce: s.voce }]);
    // As soon as the voice is heard the limit no longer counts: a long line can take as long as it needs.
    const via = useVoce.subscribe((v) => v.inCorso?.id === id && v.inCorso.stato === 'parla' && limite.fine());
    try {
      await Promise.race([parla, limite.scaduto]);
    } finally {
      via();
      limite.fine();
    }
    return !limite.eScaduto();
  };

  return {
    ...INIZIALE,

    inizia: async (scenarioId) => {
      const s = scenarioDi(scenarioId);
      if (!s) return;
      const mio = ++giro;
      fermaModello?.();
      set({ ...INIZIALE, scenarioId });
      profInUso();
      try {
        // The models load together while the character says hello; the voice is needed first.
        useVoce.getState().prepara([{ testo: s.apertura, voce: s.voce }, { testo: s.chiusura, voce: s.voce }]);
        const modelli = caricaModelloIA();
        aggiungi({ autore: 'personaggio', testo: s.apertura });
        set({ fase: 'parla-personaggio' });
        await dici(s, s.apertura, mio, false);
        if (mio !== giro) return;
        // The character has said hello but the model may not be in memory yet (the first time 15–30 s).
        set({ fase: 'preparo' });
        await modelli;
        if (mio !== giro) return;
        set({ fase: 'tocca-a-te' });
      } catch (e) {
        if (mio === giro) set({ fase: 'errore', errore: messaggioErrore(e) });
      }
    },

    rispondi: async (uri) => {
      const s = scenarioDi(get().scenarioId);
      if (!s || get().fase !== 'tocca-a-te') return;
      const mio = giro;
      const aggiornaSeMio = (cambi: Partial<Stato>) => mio === giro && set(cambi);
      const tempi: Record<string, number | string> = { scenario: s.id };
      try {
        // 1. Whisper understands the student.
        set({ fase: 'capisco', nienteSentito: false });
        const inizioCapire = Date.now();
        const sentito = await useParlato.getState().ascolta(uri, { conversazione: s.id });
        tempi.whisperMs = Date.now() - inizioCapire;
        // Whisper leaves memory while the large model writes (it reloads in under a second).
        // The voice (300 MB) leaves memory too: the phone has little RAM and the model slows down 40 times without it.
        await Promise.all([liberaWhisper(), liberaVoce()]);
        if (mio !== giro) return;
        const frase = pulisciTrascrizione(sentito.testo);
        if (nienteSentito(sentito) || !frase) return void set({ fase: 'tocca-a-te', nienteSentito: true });
        aggiungi({ autore: 'studente', testo: frase });

        const nuovi = obiettiviRaggiunti(frase, s, new Set(get().fatti));
        const fatti = [...get().fatti, ...nuovi];
        const scambi = get().scambi + 1;
        const ultimo = fineConversazione(s, new Set(fatti), scambi);
        set({ fatti, scambi });

        // 2. The model writes the line: at most two attempts, then a hand-written question.
        set({ fase: 'pensa' });
        let battuta = '';
        let tentativi = 0;
        const rifiuti: string[] = [];
        const messaggi = messaggiPersonaggio(
          s,
          get().battute.map(({ autore, testo }) => ({ autore, testo })),
          ultimo,
        );
        // If the app was in the background iOS has freed the model: it is reloaded (does nothing if already in memory).
        await caricaModelloIA();
        if (mio !== giro) return;
        let lenta = false;
        for (let t = 0; t < 2 && !battuta && !lenta; t++) {
          tentativi++;
          // If the model has slowed down (memory) we stop waiting and use the fallback line.
          let annulla = () => {};
          const limite = limiteDiTempo(LIMITE_BATTUTA, () => annulla());
          const inizioModello = Date.now();
          const op = chiediTesto(messaggi, { temperatura: t === 0 ? 0.3 : 0.8, predict: 90 }, () => limite.arrivato());
          annulla = op.annulla;
          fermaModello = op.annulla;
          op.fatto.catch(() => undefined);
          const r = await Promise.race([op.fatto, limite.scaduto.then(() => null)]).finally(() => limite.fine());
          fermaModello = null;
          if (!r) {
            lenta = true;
            tempi[`modelloMs${t + 1}`] = Date.now() - inizioModello;
            tempi.lenta = 1;
            break;
          }
          tempi[`modelloMs${t + 1}`] = r.ms;
          if (r.tokenAlSecondo) tempi.tokenAlSecondo = Math.round(r.tokenAlSecondo * 10) / 10;
          if (mio !== giro) return;
          const pulita = finisciBattuta(pulisciBattuta(r.testo, s));
          const controllo = controllaBattuta(pulita, s, frase, get().battute.filter((b) => b.autore === 'personaggio').map((b) => b.testo));
          if (controllo.ok) battuta = pulita;
          else rifiuti.push(controllo.motivo.split(':')[0].replace(/\s*\(.*$/, ''));
        }
        const ripiego = !battuta;
        if (ripiego) battuta = battutaDiRipiego(s, new Set(fatti), frase.split(/\s+/).length < 2 ? 'non-capito' : 'normale');
        tempi.tentativi = tentativi;
        tempi.ripiego = ripiego ? 1 : 0;
        if (rifiuti.length) tempi.rifiuti = rifiuti.join(',');
        aggiungi({ autore: 'personaggio', testo: battuta }, { ripiego });

        // 3. The voice says it.
        set({ fase: 'parla-personaggio' });
        const inizioVoce = Date.now();
        if (!(await dici(s, battuta, mio))) tempi.voceSaltata = 1;
        tempi.voceMs = Date.now() - inizioVoce;
        if (mio !== giro) return;
        if (ultimo) {
          aggiungi({ autore: 'personaggio', testo: s.chiusura });
          await dici(s, s.chiusura, mio);
          return void aggiornaSeMio({ fase: 'finita' });
        }
        aggiornaSeMio({ fase: 'tocca-a-te' });
      } catch (e) {
        fermaModello = null;
        if (mio === giro) set({ fase: 'tocca-a-te', errore: messaggioErrore(e) });
      } finally {
        void registraTempi(tempi, 'roleplay-tempi.log');
      }
    },

    termina: () => {
      if (get().fase === 'finita') return;
      giro++;
      fermaModello?.();
      fermaModello = null;
      fermaVoce();
      set({ fase: 'finita' });
    },

    esci: () => {
      giro++;
      fermaModello?.();
      fermaModello = null;
      fermaVoce();
      set({ ...INIZIALE });
      esciDalParlato();
      // The large model stays loaded for a couple of minutes, in case the Prof or another conversation is reopened.
      profNonInUso({ ferma: true });
    },
  };
});

/** The character's model is already in memory (the first time it takes 15–30 seconds). */
export const personaggioPronto = () => profCaricato();

/** Checks in one go whether the three models are on the phone. */
export async function controllaModelli() {
  await Promise.all([useProf.getState().controlla(), useParlato.getState().controlla(), useVoce.getState().controlla()]);
}
