// Student progress: points (XP), day streak, completed lessons.
// Pure functions: the store (store.ts) uses them and saves them on the phone.

import type { Velocita } from '../ai/voce-logica';
import type { Livello } from '../content/tipi';

export type RisultatoLezione = { migliorPunteggio: number; volte: number; ultimaVolta: string };
/** A submitted writing prompt: the best mark (3-10) and how many times. */
export type RisultatoScrittura = { migliorVoto: number; volte: number; ultimaVolta: string };

/** A voice conversation: the best number of goals reached (out of how many there were) and how many times. */
export type RisultatoConversazione = { migliori: number; totale: number; volte: number; ultimaVolta: string };

/** The six games of the Games tab. */
export type TipoGioco = 'memory' | 'impiccato' | 'lampo' | 'ascolto' | 'scioglilingua' | 'caccia';
export const TIPI_GIOCO: TipoGioco[] = ['memory', 'impiccato', 'lampo', 'ascolto', 'scioglilingua', 'caccia'];
/** A game: how many matches and the best score (0-100). */
export type RisultatoGioco = { partite: number; migliore: number; ultimaVolta: string };
/**
 * The end-of-unit test: the best score (0-100) and whether it is passed (it unlocks the next unit).
 * `dalTestIngresso`: the unit was skipped thanks to the placement test, without taking the test.
 */
export type RisultatoTest = { migliorPunteggio: number; superato: boolean; volte: number; ultimaVolta: string; dalTestIngresso?: boolean };

export type Progressi = {
  xp: number;
  /** XP earned per day, key "YYYY-MM-DD" (local time). */
  xpPerGiorno: Record<string, number>;
  serie: { attuale: number; migliore: number; ultimoGiorno: string | null };
  lezioni: Record<string, RisultatoLezione>;
  /** Completed listening exercises (Practice → Listening), like lessons. */
  ascolti: Record<string, RisultatoLezione>;
  /** Completed speaking exercises (Practice → Speaking). */
  parlati: Record<string, RisultatoLezione>;
  /** Corrected writing prompts (Practice → Writing). */
  scritture: Record<string, RisultatoScrittura>;
  /** Games played (Games). */
  giochi: Partial<Record<TipoGioco, RisultatoGioco>>;
  /** Finished voice conversations (Practice → Conversation), per scenario. */
  conversazioni: Record<string, RisultatoConversazione>;
  /** Medals earned: id → day they arrived. A medal is never lost. */
  medaglie: Record<string, string>;
  obiettivoGiornaliero: number;
  /** Speed of the English voice. */
  velocitaVoce: Velocita;
  /** The student's level: the Prof adapts the explanations. */
  livello: Livello;
  /** End-of-unit tests (key: unit id). */
  testUnita: Record<string, RisultatoTest>;
  /** The placement test result, if taken. */
  ingresso: { livello: Livello; giorno: string } | null;
  /** The welcome screen has been seen (on first launch it offers the placement test). */
  benvenutoVisto: boolean;
};

export const PROGRESSI_INIZIALI: Progressi = {
  xp: 0,
  xpPerGiorno: {},
  serie: { attuale: 0, migliore: 0, ultimoGiorno: null },
  livello: 'A1',
  lezioni: {},
  ascolti: {},
  parlati: {},
  scritture: {},
  giochi: {},
  conversazioni: {},
  medaglie: {},
  obiettivoGiornaliero: 20,
  velocitaVoce: 'normale',
  testUnita: {},
  ingresso: null,
  benvenutoVisto: false,
};

export const XP = {
  primaVolta: 10,
  senzaErrori: 5,
  ripetizione: 5,
  rispostaRipasso: 1,
  /** Text written and corrected: the first time, plus extra with a mark of 8 or more. */
  scrittura: 10,
  scritturaBuona: 5,
  /** New AI exercise got right. */
  rispostaIA: 2,
  /** A game played: from 1 to 5 points depending on the result. */
  giocoMin: 1,
  giocoMax: 5,
  /** End-of-unit test passed the first time; then, like a repeated lesson, 5. */
  testSuperato: 20,
  /** A finished voice conversation: 10 the first time, then 5, plus 3 for every goal reached. */
  obiettivoConversazione: 3,
} as const;

export function giornoLocale(d: Date = new Date()): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const gg = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${gg}`;
}

/** Calendar days from a to b (b after a → positive). */
export function giorniTra(a: string, b: string): number {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000);
}

/** The day `n` days before `giorno` ("YYYY-MM-DD"). */
export function giornoPrima(giorno: string, n: number): string {
  const [y, m, d] = giorno.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) - n * 86_400_000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

const INIZIALI = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];

/** The last `n` days up to today, for the week on "Today": points earned and goal reached. */
export function ultimiGiorni(xpPerGiorno: Record<string, number>, obiettivo: number, oggi: string, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const giorno = giornoPrima(oggi, n - 1 - i);
    const [y, m, d] = giorno.split('-').map(Number);
    const xp = xpPerGiorno[giorno] ?? 0;
    return { giorno, iniziale: INIZIALI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], xp, raggiunto: xp >= obiettivo, oggi: giorno === oggi };
  });
}

/** On how many days the goal was reached (with the current goal). */
export function giorniConObiettivo(p: Pick<Progressi, 'xpPerGiorno' | 'obiettivoGiornaliero'>): number {
  return Object.values(p.xpPerGiorno).filter((xp) => xp >= p.obiettivoGiornaliero).length;
}

/** The streak grows if today is the day after the last study day, restarts from 1 if a day was skipped. */
export function aggiornaSerie(serie: Progressi['serie'], oggi: string): Progressi['serie'] {
  if (serie.ultimoGiorno === oggi) return serie;
  const attuale = serie.ultimoGiorno && giorniTra(serie.ultimoGiorno, oggi) === 1 ? serie.attuale + 1 : 1;
  return { attuale, migliore: Math.max(serie.migliore, attuale), ultimoGiorno: oggi };
}

/** The streak to show: if you did not study yesterday it is already lost. */
export function serieDaMostrare(serie: Progressi['serie'], oggi: string): number {
  if (!serie.ultimoGiorno) return 0;
  return giorniTra(serie.ultimoGiorno, oggi) <= 1 ? serie.attuale : 0;
}

export function xpLezione(giaFatta: boolean, errori: number): number {
  if (giaFatta) return XP.ripetizione;
  return XP.primaVolta + (errori === 0 ? XP.senzaErrori : 0);
}

export function aggiungiXp(p: Progressi, xp: number, oggi: string): Progressi {
  return {
    ...p,
    xp: p.xp + xp,
    xpPerGiorno: { ...p.xpPerGiorno, [oggi]: (p.xpPerGiorno[oggi] ?? 0) + xp },
    serie: aggiornaSerie(p.serie, oggi),
  };
}

type DatiSessione = { lezioneId: string; primoColpo: number; totale: number; errori: number };

function registraSessione(p: Progressi, campo: 'lezioni' | 'ascolti' | 'parlati', dati: DatiSessione, oggi: string): { progressi: Progressi; xp: number } {
  const prima = p[campo][dati.lezioneId];
  const xp = xpLezione(!!prima, dati.errori);
  const punteggio = dati.totale ? Math.round((dati.primoColpo / dati.totale) * 100) : 100;
  const conXp = aggiungiXp(p, xp, oggi);
  return {
    xp,
    progressi: {
      ...conXp,
      [campo]: {
        ...p[campo],
        [dati.lezioneId]: {
          migliorPunteggio: Math.max(prima?.migliorPunteggio ?? 0, punteggio),
          volte: (prima?.volte ?? 0) + 1,
          ultimaVolta: oggi,
        },
      },
    },
  };
}

export function registraLezione(p: Progressi, dati: DatiSessione, oggi: string) {
  return registraSessione(p, 'lezioni', dati, oggi);
}

/** A finished listening exercise: same points as a lesson. */
export function registraAscolto(p: Progressi, dati: DatiSessione, oggi: string) {
  return registraSessione(p, 'ascolti', dati, oggi);
}

/** A finished speaking set: same points as a lesson. */
export function registraParlato(p: Progressi, dati: DatiSessione, oggi: string) {
  return registraSessione(p, 'parlati', dati, oggi);
}

/** A corrected text: XP like a lesson (10 the first time, +5 with a mark ≥ 8; then 5). */
export function registraScrittura(p: Progressi, tracciaId: string, voto: number, oggi: string): { progressi: Progressi; xp: number } {
  const prima = p.scritture[tracciaId];
  const xp = prima ? XP.ripetizione : XP.scrittura + (voto >= 8 ? XP.scritturaBuona : 0);
  return {
    xp,
    progressi: {
      ...aggiungiXp(p, xp, oggi),
      scritture: {
        ...p.scritture,
        [tracciaId]: { migliorVoto: Math.max(prima?.migliorVoto ?? 0, voto), volte: (prima?.volte ?? 0) + 1, ultimaVolta: oggi },
      },
    },
  };
}

/** Finished new AI exercises: 2 XP for every answer right first time. */
export function registraEserciziIA(p: Progressi, primoColpo: number, oggi: string): { progressi: Progressi; xp: number } {
  const xp = primoColpo * XP.rispostaIA;
  return { xp, progressi: aggiungiXp(p, xp, oggi) };
}

/** Points for a game: from 1 (you played) to 5 (full score). */
export function xpGioco(punteggio: number): number {
  const p = Math.max(0, Math.min(100, punteggio));
  return XP.giocoMin + Math.round(((XP.giocoMax - XP.giocoMin) * p) / 100);
}

/** A finished game, with its score (0-100). */
export function registraGioco(p: Progressi, gioco: TipoGioco, punteggio: number, oggi: string): { progressi: Progressi; xp: number } {
  const prima = p.giochi[gioco];
  const xp = xpGioco(punteggio);
  return {
    xp,
    progressi: {
      ...aggiungiXp(p, xp, oggi),
      giochi: {
        ...p.giochi,
        [gioco]: { partite: (prima?.partite ?? 0) + 1, migliore: Math.max(prima?.migliore ?? 0, Math.round(punteggio)), ultimaVolta: oggi },
      },
    },
  };
}

/** A finished voice conversation with `fatti` goals reached out of `totale`. */
export function registraConversazione(p: Progressi, scenarioId: string, fatti: number, totale: number, oggi: string): { progressi: Progressi; xp: number } {
  const prima = p.conversazioni[scenarioId];
  const xp = (prima ? XP.ripetizione : XP.primaVolta) + fatti * XP.obiettivoConversazione;
  return {
    xp,
    progressi: {
      ...aggiungiXp(p, xp, oggi),
      conversazioni: {
        ...p.conversazioni,
        [scenarioId]: { migliori: Math.max(prima?.migliori ?? 0, fatti), totale, volte: (prima?.volte ?? 0) + 1, ultimaVolta: oggi },
      },
    },
  };
}

export function registraRipasso(p: Progressi, corrette: number, oggi: string): { progressi: Progressi; xp: number } {
  const xp = corrette * XP.rispostaRipasso;
  return { xp, progressi: aggiungiXp(p, xp, oggi) };
}

/** Stars from 1 to 3 based on the percentage of exercises right first time. */
export function stelle(punteggio: number): 1 | 2 | 3 {
  if (punteggio >= 90) return 3;
  if (punteggio >= 60) return 2;
  return 1;
}
