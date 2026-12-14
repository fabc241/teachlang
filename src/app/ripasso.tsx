import React, { useState } from 'react';
import { View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { eserciziDaRipassare } from '@/content';
import { mescola, primoColpo } from '@/engine/sessione';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { SessioneEsercizi } from '@/ui/esercizi/SessioneEsercizi';
import { conferma } from '@/ui/Pagina';
import { Risultato } from '@/ui/Risultato';
import { colori } from '@/ui/tema';

const QUANTI = 10;

export default function Ripasso() {
  const lezioni = useProgressi((s) => s.lezioni);
  const completaRipasso = useProgressi((s) => s.completaRipasso);
  const serie = useProgressi((s) => s.serie);
  const [esercizi] = useState(() => mescola(eserciziDaRipassare(lezioni)).slice(0, QUANTI));
  const [fine, setFine] = useState<{ xp: number; giusti: number } | null>(null);

  if (esercizi.length === 0) return <Redirect href="/pratica" />;

  if (fine) {
    return (
      <Risultato
        titolo={it.pratica.ripassoFinito}
        riga={it.fine.primoColpo(fine.giusti, esercizi.length)}
        xp={fine.xp}
        serie={serieDaMostrare(serie, giornoLocale())}
        azioni={[{ titolo: it.fine.fatto, onPress: () => router.back() }]}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <SessioneEsercizi
        esercizi={esercizi}
        onEsci={() => conferma(it.lezione.esci, it.lezione.esciDettaglio, it.lezione.esciConferma, it.lezione.resta, () => router.back(), true)}
        onFine={(s) => {
          const giusti = primoColpo(s);
          setFine({ xp: completaRipasso(giusti), giusti });
        }}
      />
    </View>
  );
}
