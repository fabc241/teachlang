import { SCALA_BARRA, SCALA_STRETTA, dimensioneMassima, scalaMassima } from '../src/ui/Testo';
import { testo } from '../src/ui/tema';

// Text size chosen on iOS: how much each text in the app grows (src/ui/Testo.tsx).
// iOS scales: normal slider up to ~1.35; Accessibility from ~1.79 to ~3.57.
const SCALE_IOS = [0.82, 1, 1.12, 1.24, 1.35, 1.79, 2.14, 2.64, 3.14, 3.57];
const dimensioneA = (fontSize: number, scala: number) => fontSize * Math.min(scala, scalaMassima(fontSize));

describe('dimensione del testo (Dynamic Type)', () => {
  it('con il cursore normale di iOS ogni testo segue la scala senza limiti', () => {
    for (const s of [testo.piccolo, testo.corpo, testo.sottotitolo, testo.inglese, testo.titolo]) {
      for (const scala of SCALE_IOS.filter((x) => x <= 1.35)) expect(dimensioneA(s.fontSize, scala)).toBeCloseTo(s.fontSize * scala);
    }
  });

  it('con le dimensioni di Accessibilità il corpo del testo arriva oltre il doppio', () => {
    expect(dimensioneA(testo.corpo.fontSize, 3.57)).toBeGreaterThan(testo.corpo.fontSize * 2.2);
    expect(dimensioneA(testo.corpo.fontSize, 2.14)).toBeCloseTo(testo.corpo.fontSize * 2.14);
  });

  it("l'ordine titolo > sottotitolo > corpo > piccolo resta a ogni scala", () => {
    for (const scala of SCALE_IOS) {
      const d = (f: number) => dimensioneA(f, scala);
      expect(d(testo.titolo.fontSize)).toBeGreaterThan(d(testo.sottotitolo.fontSize));
      expect(d(testo.sottotitolo.fontSize)).toBeGreaterThan(d(testo.corpo.fontSize));
      expect(d(testo.corpo.fontSize)).toBeGreaterThan(d(testo.piccolo.fontSize));
    }
  });

  it('i titoli restano abbastanza piccoli da tenere "pomeriggio!" su una riga', () => {
    expect(dimensioneA(testo.titolo.fontSize, 3.57)).toBeLessThanOrEqual(dimensioneMassima(testo.titolo.fontSize));
    expect(dimensioneMassima(testo.titolo.fontSize)).toBeLessThan(50);
  });

  it('i limiti per spazi fissi e barre sono più bassi del limite normale', () => {
    expect(SCALA_BARRA).toBeLessThan(SCALA_STRETTA);
    expect(SCALA_STRETTA).toBeLessThan(scalaMassima(testo.corpo.fontSize));
  });
});
