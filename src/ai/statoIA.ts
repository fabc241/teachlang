// The model for correction and new exercises is the same as the Prof's: same download and same memory.
// Screens mark it "in use" while they are open; after leaving, the memory is freed after two minutes.

import { useEffect } from 'react';
import { profInUso, profNonInUso, useProf } from './statoProf';

/** True when the model is on the phone (loaded or to be loaded): it can be used. */
export const modelloDisponibile = (fase: ReturnType<typeof useProf.getState>['fase']) => fase === 'caricamento' || fase === 'pronto';

/** To be called in screens that use the model: checks the download and holds the memory. */
export function useModelloIA() {
  const fase = useProf((s) => s.fase);
  useEffect(() => {
    profInUso();
    void useProf.getState().controlla();
    return () => profNonInUso();
  }, []);
  return { fase, disponibile: modelloDisponibile(fase) };
}
