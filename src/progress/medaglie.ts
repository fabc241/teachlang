// Medals: student milestones (lessons, day streak, points, exercises, games).
// Each one says how far along you are (e.g. 2 of 3); when it arrives it is saved with the day and never lost,
// even if the goal later changes or the streak breaks.

import { CORSI } from '../content';
import { TIPI_GIOCO, giorniConObiettivo, type Progressi, type TipoGioco } from './logica';

export type Medaglia = {
  id: string;
  titolo: string;
  descrizione: string;
  /** Name of an Ionicons icon. */
  icona: string;
  /** How much is missing: [done, total]. The medal arrives when done ≥ total. */
  avanzamento: (p: Progressi) => [number, number];
};

const migliore = (p: Progressi, g: TipoGioco) => p.giochi[g]?.migliore ?? 0;
const quanti = (r: Record<string, unknown>) => Object.keys(r).length;
const almeno = (valore: number, soglia: number): [number, number] => [Math.min(valore, soglia), soglia];

const UNITA: Medaglia[] = CORSI.flatMap((c) =>
  c.unita.map((u) => ({
    id: `unita-${u.id}`,
    titolo: `${c.livello} · Unità ${u.numero} finita`,
    descrizione: `${c.livello}: finisci tutte le lezioni di "${u.titolo}".`,
    icona: 'trophy',
    avanzamento: (p: Progressi): [number, number] => [u.lezioni.filter((l) => p.lezioni[l.id]).length, u.lezioni.length],
  })),
);

export const MEDAGLIE: Medaglia[] = [
  { id: 'lezione-1', titolo: 'Primo giorno di scuola', descrizione: 'Finisci la prima lezione.', icona: 'school', avanzamento: (p) => almeno(quanti(p.lezioni), 1) },
  ...UNITA,
  {
    id: 'test-1',
    titolo: 'Promosso!',
    descrizione: 'Supera il primo test di fine unità.',
    icona: 'medal',
    avanzamento: (p) => almeno(Object.values(p.testUnita).some((t) => t.superato && !t.dalTestIngresso) ? 1 : 0, 1),
  },
  { id: 'serie-3', titolo: 'Tre giorni di fila', descrizione: 'Studia tre giorni di seguito.', icona: 'flame', avanzamento: (p) => almeno(p.serie.migliore, 3) },
  { id: 'serie-7', titolo: 'Una settimana di fila', descrizione: 'Studia sette giorni di seguito.', icona: 'flame', avanzamento: (p) => almeno(p.serie.migliore, 7) },
  { id: 'serie-30', titolo: 'Un mese di fila', descrizione: 'Studia trenta giorni di seguito.', icona: 'flame', avanzamento: (p) => almeno(p.serie.migliore, 30) },
  { id: 'obiettivo-1', titolo: 'Obiettivo raggiunto', descrizione: 'Raggiungi l\'obiettivo di un giorno.', icona: 'flag', avanzamento: (p) => almeno(giorniConObiettivo(p), 1) },
  { id: 'obiettivo-10', titolo: 'Dieci obiettivi', descrizione: 'Raggiungi l\'obiettivo in dieci giorni.', icona: 'flag', avanzamento: (p) => almeno(giorniConObiettivo(p), 10) },
  { id: 'punti-100', titolo: 'Cento punti', descrizione: 'Arriva a 100 punti.', icona: 'ribbon', avanzamento: (p) => almeno(p.xp, 100) },
  { id: 'punti-500', titolo: 'Cinquecento punti', descrizione: 'Arriva a 500 punti.', icona: 'ribbon', avanzamento: (p) => almeno(p.xp, 500) },
  { id: 'punti-1000', titolo: 'Mille punti', descrizione: 'Arriva a 1000 punti.', icona: 'ribbon', avanzamento: (p) => almeno(p.xp, 1000) },
  { id: 'ascolto-3', titolo: 'Orecchio fino', descrizione: 'Finisci tre esercizi di ascolto.', icona: 'headset', avanzamento: (p) => almeno(quanti(p.ascolti), 3) },
  { id: 'parlato-3', titolo: 'Voce sicura', descrizione: 'Finisci tre serie di parlato.', icona: 'mic', avanzamento: (p) => almeno(quanti(p.parlati), 3) },
  { id: 'scrittura-1', titolo: 'Primo tema', descrizione: 'Fai correggere il tuo primo testo.', icona: 'create', avanzamento: (p) => almeno(quanti(p.scritture), 1) },
  {
    id: 'scrittura-10',
    titolo: 'Dieci e lode',
    descrizione: 'Prendi 10 in un testo.',
    icona: 'star',
    avanzamento: (p) => almeno(Object.values(p.scritture).some((s) => s.migliorVoto >= 10) ? 1 : 0, 1),
  },
  { id: 'conversazione-1', titolo: 'Prima chiacchierata', descrizione: 'Finisci la tua prima conversazione a voce.', icona: 'chatbubble-ellipses', avanzamento: (p) => almeno(quanti(p.conversazioni), 1) },
  {
    id: 'conversazione-tutti-obiettivi',
    titolo: 'Missione compiuta',
    descrizione: 'Raggiungi tutti gli obiettivi di una conversazione.',
    icona: 'checkmark-done',
    avanzamento: (p) => almeno(Object.values(p.conversazioni).some((c) => c.migliori >= c.totale) ? 1 : 0, 1),
  },
  { id: 'conversazione-5', titolo: 'Viaggiatore', descrizione: 'Finisci cinque conversazioni diverse.', icona: 'earth', avanzamento: (p) => almeno(quanti(p.conversazioni), 5) },
  {
    id: 'giochi-tutti',
    titolo: 'Giocatore',
    descrizione: 'Prova tutti e sei i giochi.',
    icona: 'game-controller',
    avanzamento: (p) => almeno(TIPI_GIOCO.filter((g) => p.giochi[g]).length, TIPI_GIOCO.length),
  },
  { id: 'memory-100', titolo: 'Memoria di ferro', descrizione: 'Finisci il Memory in 8 mosse.', icona: 'grid', avanzamento: (p) => almeno(migliore(p, 'memory') >= 100 ? 1 : 0, 1) },
  { id: 'impiccato-100', titolo: 'Senza un errore', descrizione: 'Indovina le parole dell\'Impiccato senza sbagliare una lettera.', icona: 'text', avanzamento: (p) => almeno(migliore(p, 'impiccato') >= 100 ? 1 : 0, 1) },
  { id: 'lampo-100', titolo: 'Fulmine', descrizione: 'Costruisci 5 frasi in una Frase lampo.', icona: 'flash', avanzamento: (p) => almeno(migliore(p, 'lampo') >= 100 ? 1 : 0, 1) },
  { id: 'ascolto-veloce-90', titolo: 'Riflessi pronti', descrizione: 'Fai almeno 90 nell\'Ascolto veloce.', icona: 'timer', avanzamento: (p) => almeno(migliore(p, 'ascolto') >= 90 ? 1 : 0, 1) },
  { id: 'scioglilingua-100', titolo: 'Lingua sciolta', descrizione: 'Fai 100 su 100 in una partita di scioglilingua.', icona: 'chatbubbles', avanzamento: (p) => almeno(migliore(p, 'scioglilingua') >= 100 ? 1 : 0, 1) },
  { id: 'caccia-100', titolo: 'Occhio di lince', descrizione: 'Trova tutti gli errori in una Caccia all\'errore.', icona: 'eye', avanzamento: (p) => almeno(migliore(p, 'caccia') >= 100 ? 1 : 0, 1) },
];

export const medagliaPerId = (id: string) => MEDAGLIE.find((m) => m.id === id);

export function ottenuta(m: Medaglia, p: Progressi): boolean {
  const [fatti, totale] = m.avanzamento(p);
  return fatti >= totale;
}

/** Adds the medals that just arrived (with the day) and says which ones they are. */
export function aggiornaMedaglie(p: Progressi, oggi: string): { progressi: Progressi; nuove: string[] } {
  const nuove = MEDAGLIE.filter((m) => !p.medaglie[m.id] && ottenuta(m, p)).map((m) => m.id);
  if (nuove.length === 0) return { progressi: p, nuove };
  return { progressi: { ...p, medaglie: { ...p.medaglie, ...Object.fromEntries(nuove.map((id) => [id, oggi])) } }, nuove };
}
