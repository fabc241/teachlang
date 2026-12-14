import {
  PROGRESSI_INIZIALI,
  aggiornaSerie,
  giorniTra,
  giornoLocale,
  registraEserciziIA,
  registraLezione,
  registraRipasso,
  registraScrittura,
  serieDaMostrare,
  stelle,
} from '../src/progress/logica';
import { avanzamento, finita, nuovaSessione, primoColpo, rispondi } from '../src/engine/sessione';

describe('giorni', () => {
  it('giornoLocale usa la data locale', () => {
    expect(giornoLocale(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
  it('giorniTra attraversa mesi e anni', () => {
    expect(giorniTra('2026-12-31', '2027-01-01')).toBe(1);
    expect(giorniTra('2026-02-28', '2026-03-01')).toBe(1);
    expect(giorniTra('2026-03-28', '2026-03-30')).toBe(2); // daylight saving time change
  });
});

describe('giorni di fila', () => {
  const vuota = PROGRESSI_INIZIALI.serie;
  it('il primo giorno di studio vale 1', () => {
    expect(aggiornaSerie(vuota, '2026-12-09')).toEqual({ attuale: 1, migliore: 1, ultimoGiorno: '2026-12-09' });
  });
  it('due lezioni lo stesso giorno non allungano la serie', () => {
    const s = aggiornaSerie(vuota, '2026-12-09');
    expect(aggiornaSerie(s, '2026-12-09').attuale).toBe(1);
  });
  it('il giorno dopo la serie cresce', () => {
    const s = aggiornaSerie(aggiornaSerie(vuota, '2026-12-09'), '2026-12-10');
    expect(s.attuale).toBe(2);
  });
  it('saltare un giorno fa ripartire la serie, ma il record resta', () => {
    let s = aggiornaSerie(vuota, '2026-12-01');
    s = aggiornaSerie(s, '2026-12-02');
    s = aggiornaSerie(s, '2026-12-03');
    s = aggiornaSerie(s, '2026-12-05');
    expect(s).toMatchObject({ attuale: 1, migliore: 3 });
  });
  it('la serie mostrata è 0 se ieri non si è studiato', () => {
    const s = { attuale: 4, migliore: 4, ultimoGiorno: '2026-12-07' };
    expect(serieDaMostrare(s, '2026-12-08')).toBe(4);
    expect(serieDaMostrare(s, '2026-12-09')).toBe(0);
  });
});

describe('XP', () => {
  it('prima volta senza errori: 10 + 5 bonus', () => {
    const { xp, progressi } = registraLezione(
      PROGRESSI_INIZIALI,
      { lezioneId: 'a1-u1-l1', primoColpo: 8, totale: 8, errori: 0 },
      '2026-12-09',
    );
    expect(xp).toBe(15);
    expect(progressi.xp).toBe(15);
    expect(progressi.xpPerGiorno['2026-12-09']).toBe(15);
    expect(progressi.lezioni['a1-u1-l1']).toMatchObject({ migliorPunteggio: 100, volte: 1 });
    expect(progressi.serie.attuale).toBe(1);
  });
  it('con errori niente bonus; ripetendo la lezione 5 XP e si tiene il punteggio migliore', () => {
    let r = registraLezione(PROGRESSI_INIZIALI, { lezioneId: 'x', primoColpo: 6, totale: 8, errori: 3 }, '2026-12-09');
    expect(r.xp).toBe(10);
    r = registraLezione(r.progressi, { lezioneId: 'x', primoColpo: 4, totale: 8, errori: 5 }, '2026-12-10');
    expect(r.xp).toBe(5);
    expect(r.progressi.lezioni.x).toMatchObject({ migliorPunteggio: 75, volte: 2 });
    expect(r.progressi.serie.attuale).toBe(2);
  });
  it('il ripasso dà 1 XP per risposta giusta', () => {
    expect(registraRipasso(PROGRESSI_INIZIALI, 7, '2026-12-09').xp).toBe(7);
  });
  it('stelle', () => {
    expect([stelle(100), stelle(75), stelle(40)]).toEqual([3, 2, 1]);
  });
});

describe('sessione di esercizi', () => {
  it('gli errori tornano in fondo e la lezione finisce solo quando sono tutti risolti', () => {
    let s = nuovaSessione(3);
    s = rispondi(s, true); // 0 ok
    s = rispondi(s, false); // 1 wrong → to the end
    expect(s.coda).toEqual([2, 1]);
    s = rispondi(s, true); // 2 ok
    expect(finita(s)).toBe(false);
    s = rispondi(s, false); // 1 still wrong
    s = rispondi(s, true); // 1 ok
    expect(finita(s)).toBe(true);
    expect(s.errori).toBe(2);
    expect(primoColpo(s)).toBe(2);
    expect(avanzamento(s)).toBe(1);
  });
});

describe('scrittura ed esercizi nuovi', () => {
  it('un testo corretto: 10 punti la prima volta (+5 con voto ≥ 8), poi 5; si tiene il voto migliore', () => {
    const a = registraScrittura(PROGRESSI_INIZIALI, 'a1-s-famiglia', 9, '2026-12-10');
    expect(a.xp).toBe(15);
    expect(a.progressi.scritture['a1-s-famiglia']).toEqual({ migliorVoto: 9, volte: 1, ultimaVolta: '2026-12-10' });
    const b = registraScrittura(a.progressi, 'a1-s-famiglia', 6, '2026-12-11');
    expect(b.xp).toBe(5);
    expect(b.progressi.scritture['a1-s-famiglia']).toEqual({ migliorVoto: 9, volte: 2, ultimaVolta: '2026-12-11' });
    expect(b.progressi.serie.attuale).toBe(2);
    expect(registraScrittura(PROGRESSI_INIZIALI, 'libero', 7, '2026-12-10').xp).toBe(10);
  });

  it('esercizi nuovi: 2 punti per ogni risposta giusta al primo colpo', () => {
    const r = registraEserciziIA(PROGRESSI_INIZIALI, 5, '2026-12-10');
    expect(r.xp).toBe(10);
    expect(r.progressi.xpPerGiorno['2026-12-10']).toBe(10);
  });
});
