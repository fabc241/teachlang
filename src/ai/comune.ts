// Small pieces shared by the on-phone models (Prof, Whisper, voice) and their browser simulations.
// No SDK: it can be imported from .web.ts files too.

/** How much of a model has been downloaded. */
export type Avanzamento = { scaricati: number; totale: number; percentuale: number };

/** A download that can be stopped (the `fatto` promise then rejects). */
export type Download = { fatto: Promise<void>; annulla: () => Promise<unknown> };

export const messaggioErrore = (e: unknown) => (e instanceof Error ? e.message : String(e));

export const attesa = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Browser preview: a fake "download" of a few seconds, in steps of `passo`%. */
export function scaricamentoFinto(dimensione: number, passo: number, ms: number, onAvanzamento: (a: Avanzamento) => void, fine: () => void): Download {
  let annullato = false;
  const fatto = (async () => {
    for (let p = 0; p <= 100; p += passo) {
      if (annullato) throw new Error('annullato');
      onAvanzamento({ scaricati: (dimensione * p) / 100, totale: dimensione, percentuale: p });
      await attesa(ms);
    }
    fine();
  })();
  return { fatto, annulla: async () => void (annullato = true) };
}
