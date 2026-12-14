// The automatic tests on the phone, opened only from links (they do not appear in the menus):
//   scuolainglese://parlato/prova, scuolainglese://conversazione/prova, scuolainglese://scrittura/prova
// Any web page or app can open these links: in release builds they are off (src/prove.ts)
// and they open the Today screen without doing anything.

import React from 'react';
import { Redirect } from 'expo-router';
import { PROVE_ATTIVE } from '@/prove';


/** The screen of a test, which opens only if the tests are enabled. */
export function soloSeProveAttive(Prova: () => React.JSX.Element) {
  return function PaginaProva() {
    return PROVE_ATTIVE ? <Prova /> : <Redirect href="/" />;
  };
}
