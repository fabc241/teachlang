import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { eliminaInutili, eliminaModello, elencaModelli, modelliInutili, spazioAudio, svuotaAudio, type IdModello, type Modello } from '@/ai/modelli';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { SceltaVelocita } from '@/ui/Ascolta';
import { SceltaLivello } from '@/ui/Prof';
import { Icona, Pulsante, Riga } from '@/ui/componenti';
import { conferma } from '@/ui/Pagina';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const OBIETTIVI = [10, 20, 30, 50];
const MB = 1_000_000;
const dimensione = (bytes: number) => (bytes >= 1e9 ? it.impostazioni.gb((bytes / 1e9).toFixed(1).replace('.', ',')) : it.impostazioni.mb(Math.round(bytes / MB)));

export default function Impostazioni() {
  const obiettivo = useProgressi((s) => s.obiettivoGiornaliero);
  const impostaObiettivo = useProgressi((s) => s.impostaObiettivo);
  const livello = useProgressi((s) => s.livello);
  const impostaLivello = useProgressi((s) => s.impostaLivello);
  const azzera = useProgressi((s) => s.azzera);
  const ingresso = useProgressi((s) => s.ingresso);
  const t = it.impostazioni;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={st.contenuto}>
      <Riga style={st.testata}>
        <Text style={[testo.titolo, { flexShrink: 1 }]} accessibilityRole="header">
          {t.titolo}
        </Text>
        <Pulsante titolo={t.chiudi} variante="testo" onPress={() => router.back()} />
      </Riga>

      <View>
        <Text style={[testo.sottotitolo, { marginBottom: spazi.s }]} accessibilityRole="header">
          {t.obiettivo}
        </Text>
        {OBIETTIVI.map((n) => (
          <Riga
            key={n}
            onPress={() => impostaObiettivo(n)}
            accessibilityRole="radio"
            accessibilityState={{ selected: obiettivo === n }}
            accessibilityLabel={`${t.descrizioni[n]}, ${t.punti(n)}`}
            style={st.riga}
          >
            <Text style={[testo.corpo, { flex: 1, fontWeight: obiettivo === n ? '700' : '400' }]}>{t.descrizioni[n]}</Text>
            <Text style={testo.piccolo}>{t.punti(n)}</Text>
            <Icona name={obiettivo === n ? 'radio-button-on' : 'radio-button-off'} size={22} color={obiettivo === n ? colori.penna : colori.spento} />
          </Riga>
        ))}
      </View>

      <View style={{ gap: spazi.s }}>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {t.livello}
        </Text>
        <SceltaLivello livello={livello} onCambia={impostaLivello} />
        <Text style={testo.piccolo}>{t.livelloDettaglio}</Text>
      </View>

      <View style={{ gap: spazi.s }}>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {it.voce.velocita}
        </Text>
        <SceltaVelocita />
      </View>

      <Modelli />

      <View style={{ gap: spazi.s }}>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {t.ingresso}
        </Text>
        <Text style={testo.corpo}>{t.ingressoDettaglio(ingresso?.livello ?? null)}</Text>
        <Pulsante titolo={t.ingressoApri} variante="contorno" icona="clipboard-outline" onPress={() => router.push('/ingresso')} />
      </View>

      <View style={{ gap: spazi.s }}>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {t.info}
        </Text>
        <Text style={testo.corpo}>{t.infoTesto}</Text>
        <Text style={[testo.piccolo, { fontWeight: '700', marginTop: spazi.xs }]}>{t.limiti}</Text>
        {t.limitiLista.map((l) => (
          <View key={l} style={st.limite}>
            <Text style={testo.piccolo}>•</Text>
            <Text style={[testo.piccolo, { flex: 1 }]}>{l}</Text>
          </View>
        ))}
        <Text style={testo.piccolo}>{t.versione(Constants.expoConfig?.version ?? '1.0.0')}</Text>
        <Pulsante
          titolo={t.licenze}
          variante="testo"
          icona="document-text-outline"
          onPress={() => router.push('/licenze')}
          style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }}
        />
      </View>

      <Pulsante
        titolo={t.azzera}
        variante="testo"
        onPress={() => conferma(t.azzeraDomanda, t.azzeraDettaglio, t.azzeraConferma, it.corso.annulla, azzera, true)}
        style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }}
      />
    </ScrollView>
  );
}

/** The models on the phone: how big they are, and the button to remove them. */
function Modelli() {
  const t = it.impostazioni;
  const [elenco, setElenco] = useState<Modello[] | null>(null);
  const [inutili, setInutili] = useState({ quanti: 0, bytes: 0 });
  const [audio, setAudio] = useState(0);
  const [occupato, setOccupato] = useState(false);

  const [versione, setVersione] = useState(0);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      let modelli: Modello[] = [];
      let inutiliOra = { quanti: 0, bytes: 0 };
      try {
        modelli = await elencaModelli();
        inutiliOra = await modelliInutili();
      } catch {
        // If the list cannot be read it is shown empty: the other settings still work.
      }
      if (!vivo) return;
      setElenco(modelli);
      setInutili(inutiliOra);
      setAudio(spazioAudio());
    })();
    return () => {
      vivo = false;
    };
  }, [versione]);

  const fai = async (lavoro: () => Promise<void> | void) => {
    setOccupato(true);
    try {
      await lavoro();
    } finally {
      setVersione((v) => v + 1);
      setOccupato(false);
    }
  };
  const elimina = (m: Modello) =>
    conferma(t.eliminaDomanda(t.modello[m.id].nome), t.eliminaDettaglio(Math.round(m.bytes / MB)), t.elimina, it.corso.annulla, () => void fai(() => eliminaModello(m.id as IdModello)), true);

  return (
    <View style={{ gap: spazi.s }}>
      <Text style={testo.sottotitolo} accessibilityRole="header">
        {t.modelli}
      </Text>
      <Text style={testo.piccolo}>{t.modelliDettaglio}</Text>
      {(elenco ?? []).map((m) => (
        <Riga key={m.id} style={st.modello}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[testo.corpo, { fontWeight: '700' }]}>{t.modello[m.id].nome}</Text>
            <Text style={testo.piccolo}>{t.modello[m.id].serve}</Text>
            <Text style={[testo.piccolo, { fontWeight: '600', color: m.sulTelefono ? colori.verde : colori.testoTenue }]}>{m.sulTelefono ? dimensione(m.bytes) : t.assente}</Text>
          </View>
          {m.sulTelefono && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t.elimina} ${t.modello[m.id].nome}, ${dimensione(m.bytes)}`}
              disabled={occupato}
              onPress={() => elimina(m)}
              style={({ pressed }) => [st.elimina, (pressed || occupato) && { opacity: 0.5 }]}
            >
              <Icona name="trash-outline" size={20} color={colori.rosso} />
              <Text style={[testo.piccolo, { color: colori.rosso, fontWeight: '700' }]}>{t.elimina}</Text>
            </Pressable>
          )}
        </Riga>
      ))}
      {inutili.quanti > 0 && (
        <Riga style={st.modello}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[testo.corpo, { fontWeight: '700' }]}>{t.inutili}</Text>
            <Text style={testo.piccolo}>{t.inutiliDettaglio(inutili.quanti, dimensione(inutili.bytes))}</Text>
          </View>
          <Pressable accessibilityRole="button" disabled={occupato} onPress={() => void fai(eliminaInutili)} style={({ pressed }) => [st.elimina, (pressed || occupato) && { opacity: 0.5 }]}>
            <Text style={[testo.piccolo, { color: colori.rosso, fontWeight: '700' }]}>{t.inutiliElimina}</Text>
          </Pressable>
        </Riga>
      )}
      {audio > MB && (
        <Riga style={st.modello}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[testo.corpo, { fontWeight: '700' }]}>{t.audio}</Text>
            <Text style={testo.piccolo}>{t.audioDettaglio(dimensione(audio))}</Text>
          </View>
          <Pressable accessibilityRole="button" disabled={occupato} onPress={() => void fai(svuotaAudio)} style={({ pressed }) => [st.elimina, (pressed || occupato) && { opacity: 0.5 }]}>
            <Text style={[testo.piccolo, { color: colori.rosso, fontWeight: '700' }]}>{t.audioSvuota}</Text>
          </Pressable>
        </Riga>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  contenuto: { padding: spazi.xl, gap: spazi.xxl },
  testata: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spazi.s },
  riga: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
  modello: { flexDirection: 'row', alignItems: 'center', gap: spazi.m, padding: spazi.m, borderRadius: raggi.medio, borderWidth: 1, borderColor: colori.linea, backgroundColor: colori.bianco },
  elimina: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: spazi.s, paddingHorizontal: spazi.s, minHeight: 44 },
  limite: { flexDirection: 'row', gap: spazi.s },
});
