import { LEZIONI } from '../src/content';
import { PROGRESSI_INIZIALI, giornoPrima, registraGioco, registraLezione, ultimiGiorni, xpGioco, type Progressi } from '../src/progress/logica';
import { MEDAGLIE, aggiornaMedaglie, medagliaPerId, ottenuta } from '../src/progress/medaglie';

const p0: Progressi = PROGRESSI_INIZIALI;

describe('punti dei giochi', () => {
  it('da 1 a 5 punti secondo il punteggio', () => {
    expect(xpGioco(0)).toBe(1);
    expect(xpGioco(50)).toBe(3);
    expect(xpGioco(100)).toBe(5);
    expect(xpGioco(140)).toBe(5);
  });
  it('salva partite e punteggio migliore, e allunga la serie', () => {
    let { progressi, xp } = registraGioco(p0, 'memory', 70, '2026-12-10');
    expect(xp).toBe(4);
    ({ progressi } = registraGioco(progressi, 'memory', 40, '2026-12-10'));
    expect(progressi.giochi.memory).toEqual({ partite: 2, migliore: 70, ultimaVolta: '2026-12-10' });
    expect(progressi.xpPerGiorno['2026-12-10']).toBe(7);
    expect(progressi.serie.attuale).toBe(1);
  });
});

describe('la settimana su Oggi', () => {
  it('giornoPrima attraversa mesi e anni', () => {
    expect(giornoPrima('2027-01-01', 1)).toBe('2026-12-31');
    expect(giornoPrima('2026-03-01', 1)).toBe('2026-02-28');
    expect(giornoPrima('2026-12-10', 0)).toBe('2026-12-10');
  });
  it('gli ultimi 7 giorni finiscono oggi, con l\'iniziale del giorno', () => {
    const g = ultimiGiorni({ '2026-12-10': 25, '2026-12-09': 5 }, 20, '2026-12-10');
    expect(g).toHaveLength(7);
    expect(g[6]).toEqual({ giorno: '2026-12-10', iniziale: 'G', xp: 25, raggiunto: true, oggi: true });
    expect(g[5]).toMatchObject({ giorno: '2026-12-09', iniziale: 'M', xp: 5, raggiunto: false });
    expect(g[0].giorno).toBe('2026-12-04');
  });
});

describe('medaglie', () => {
  it('id unici e una descrizione per ognuna', () => {
    expect(new Set(MEDAGLIE.map((m) => m.id)).size).toBe(MEDAGLIE.length);
    for (const m of MEDAGLIE) expect(m.descrizione.length).toBeGreaterThan(5);
  });

  it('all\'inizio nessuna medaglia', () => {
    expect(MEDAGLIE.filter((m) => ottenuta(m, p0))).toEqual([]);
    expect(aggiornaMedaglie(p0, '2026-12-10').nuove).toEqual([]);
  });

  it('la prima lezione dà le prime medaglie, una volta sola', () => {
    const { progressi } = registraLezione(p0, { lezioneId: LEZIONI[0].id, primoColpo: 9, totale: 9, errori: 0 }, '2026-12-10');
    const primo = aggiornaMedaglie(progressi, '2026-12-10');
    expect(primo.nuove).toEqual(['lezione-1']);
    expect(primo.progressi.medaglie['lezione-1']).toBe('2026-12-10');
    expect(aggiornaMedaglie(primo.progressi, '2026-12-11').nuove).toEqual([]);
  });

  it('obiettivo raggiunto e unità finita', () => {
    const u1 = LEZIONI.filter((l) => l.unita.id === 'a1-u1');
    let p = p0;
    for (const l of u1) p = registraLezione(p, { lezioneId: l.id, primoColpo: 5, totale: 9, errori: 4 }, '2026-12-10').progressi;
    const { nuove } = aggiornaMedaglie(p, '2026-12-10');
    expect(nuove).toEqual(expect.arrayContaining(['lezione-1', 'unita-a1-u1', 'obiettivo-1']));
    expect(nuove).not.toContain('unita-a1-u2');
    expect(medagliaPerId('unita-a1-u2')!.avanzamento(p)).toEqual([0, 4]);
  });

  it('una medaglia non si perde (la serie si interrompe, l\'obiettivo cambia)', () => {
    const p = { ...p0, serie: { attuale: 3, migliore: 3, ultimoGiorno: '2026-12-01' }, medaglie: {} };
    const conMedaglia = aggiornaMedaglie(p, '2026-12-01').progressi;
    expect(conMedaglia.medaglie['serie-3']).toBeDefined();
    const dopo = aggiornaMedaglie({ ...conMedaglia, serie: { attuale: 1, migliore: 3, ultimoGiorno: '2026-12-10' }, obiettivoGiornaliero: 50 }, '2026-12-10');
    expect(dopo.progressi.medaglie['serie-3']).toBe('2026-12-01');
  });

  it('Giocatore: tutti e sei i giochi', () => {
    let p = p0;
    for (const g of ['memory', 'impiccato', 'lampo', 'ascolto', 'scioglilingua'] as const) p = registraGioco(p, g, 50, '2026-12-10').progressi;
    expect(medagliaPerId('giochi-tutti')!.avanzamento(p)).toEqual([5, 6]);
    p = registraGioco(p, 'caccia', 100, '2026-12-10').progressi;
    expect(aggiornaMedaglie(p, '2026-12-10').nuove).toEqual(expect.arrayContaining(['giochi-tutti', 'caccia-100']));
  });
});
