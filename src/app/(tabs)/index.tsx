import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { Redirect, router } from 'expo-router';
import { SCHEDE, prossimoPasso } from '@/content';
import { it } from '@/i18n/it';
import { giornoLocale, giorniTra, serieDaMostrare, ultimiGiorni } from '@/progress/logica';
import { MEDAGLIE, medagliaPerId, type Medaglia } from '@/progress/medaglie';
import { useProgressi } from '@/progress/store';
import { Barra, Icona, Mano, Pulsante, Riga } from '@/ui/componenti';
import { MascotteDice } from '@/ui/Mascotte';
import { PulsanteAscolta } from '@/ui/Ascolta';
import { IconaMedaglia } from '@/ui/Medaglie';
import { Pagina } from '@/ui/Pagina';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const PAROLE = SCHEDE.flatMap((s) => s.parole ?? []);

export default function Oggi() {
  const p = useProgressi();
  const oggi = giornoLocale();
  const serie = serieDaMostrare(p.serie, oggi);
  const xpOggi = p.xpPerGiorno[oggi] ?? 0;
  const passo = prossimoPasso(p);
  const parola = PAROLE[Math.abs(giorniTra('2026-01-01', oggi)) % PAROLE.length];
  const data = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });

  // First launch (no progress): the welcome screen offers the placement test.
  if (!p.benvenutoVisto && p.xp === 0 && Object.keys(p.lezioni).length === 0 && !p.ingresso) return <Redirect href="/benvenuto" />;

  return (
    <Pagina
      titolo={it.oggi.saluto(new Date().getHours())}
      sottotitolo={data}
      destra={
        <Pressable onPress={() => router.push('/impostazioni')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Impostazioni">
          <Icona name="settings-outline" size={30} color={colori.penna} />
        </Pressable>
      }
    >
      <MascotteDice size={104} umore={xpOggi >= p.obiettivoGiornaliero ? 'festa' : 'saluta'}>
        {xpOggi >= p.obiettivoGiornaliero ? it.oggi.mascotteFatto : serie > 1 ? it.oggi.mascotteSerie(serie) : it.oggi.mascotteInizia}
      </MascotteDice>

      <View style={st.foglio}>
        <View style={st.foglioContenuto}>
          {passo?.tipo === 'lezione' ? (
            <>
              <Text style={testo.piccolo}>{it.oggi.prossima}</Text>
              <Text style={[testo.piccolo, { fontWeight: '700', color: colori.penna, marginTop: spazi.xs }]}>
                {`${it.corso.unitaDi(passo.lezione.corso.livello, passo.lezione.unita.numero)}, ${passo.lezione.unita.titolo}`}
              </Text>
              <Text style={[testo.titolo, { fontSize: 26 }]}>{passo.lezione.titolo}</Text>
              <Text style={[testo.corpo, { marginTop: spazi.xs, marginBottom: spazi.l }]}>{passo.lezione.obiettivo}</Text>
              <Pulsante titolo={it.oggi.inizia} onPress={() => router.push(`/lezione/${passo.lezione.id}`)} />
            </>
          ) : passo?.tipo === 'test' ? (
            <>
              <Text style={testo.piccolo}>{it.oggi.prossimoTest}</Text>
              <Text style={[testo.piccolo, { fontWeight: '700', color: colori.penna, marginTop: spazi.xs }]}>
                {`${it.corso.unitaDi(passo.unita.corso.livello, passo.unita.numero)}, ${passo.unita.titolo}`}
              </Text>
              <Text style={[testo.titolo, { fontSize: 26 }]}>{it.test.titolo(passo.unita.numero)}</Text>
              <Text style={[testo.corpo, { marginTop: spazi.xs, marginBottom: spazi.l }]}>{it.corso.testDettaglio(10)}</Text>
              <Pulsante titolo={it.oggi.iniziaTest} onPress={() => router.push(`/test/${passo.unita.id}`)} />
            </>
          ) : (
            <>
              <Mano colore={colori.verde} size={34}>
                {it.oggi.tuttoFatto}
              </Mano>
              <Text style={[testo.corpo, { marginVertical: spazi.m }]}>{it.oggi.tuttoFattoDettaglio}</Text>
              <Pulsante titolo={it.oggi.ripassa} onPress={() => router.push('/ripasso')} />
            </>
          )}
        </View>
      </View>

      <View style={[st.carta, { gap: spazi.m }]}>
        <Riga style={st.rigaSerie}>
          <Icona name="flame" size={34} color={serie > 0 ? colori.accentoForte : colori.spento} />
          <View style={{ flex: 1 }}>
            <Text style={[testo.corpo, { fontWeight: '700' }]}>
              {serie > 0 ? `${serie} ${it.oggi.giorniDiFila(serie)}` : it.oggi.xpOggi}
            </Text>
            <Text style={testo.piccolo}>
              {xpOggi >= p.obiettivoGiornaliero
                ? it.oggi.obiettivoRaggiunto
                : it.oggi.oggiPunti(Math.min(xpOggi, p.obiettivoGiornaliero), p.obiettivoGiornaliero)}
            </Text>
          </View>
        </Riga>
        <Barra valore={xpOggi / p.obiettivoGiornaliero} altezza={12} colore={xpOggi >= p.obiettivoGiornaliero ? colori.verde : colori.accentoForte} />
        <Settimana xpPerGiorno={p.xpPerGiorno} obiettivo={p.obiettivoGiornaliero} oggi={oggi} />
        <Text style={testo.piccolo}>{it.oggi.puntiInTutto(p.xp)}</Text>
      </View>

      {parola && (
        <View style={[st.carta, { gap: spazi.xs }]}>
          <Text style={testo.piccolo}>{it.oggi.parolaDelGiorno}</Text>
          <Riga style={st.rigaParola}>
            <View style={{ flex: 1 }}>
              <Text style={[testo.titolo, { fontSize: 28, lineHeight: 34, color: colori.penna }]}>{parola.en}</Text>
              <Text style={testo.corpo}>{parola.it}</Text>
            </View>
            <PulsanteAscolta testo={parola.en} size={24} etichetta={it.voce.ascolta} />
          </Riga>
        </View>
      )}

      <MedaglieOggi medaglie={p.medaglie} />
    </Pagina>
  );
}

/** The last seven days: green dot = goal reached, half = some points, empty = nothing. */
function Settimana({ xpPerGiorno, obiettivo, oggi }: { xpPerGiorno: Record<string, number>; obiettivo: number; oggi: string }) {
  const giorni = ultimiGiorni(xpPerGiorno, obiettivo, oggi);
  const descrizione = giorni.map((g) => `${g.iniziale}: ${g.raggiunto ? 'obiettivo raggiunto' : g.xp ? (g.xp === 1 ? '1 punto' : `${g.xp} punti`) : 'niente'}`).join(', ');
  return (
    <View style={st.settimana} accessible accessibilityLabel={`${it.oggi.settimana}. ${descrizione}`}>
      {giorni.map((g) => (
        <View key={g.giorno} style={st.giorno}>
          <View style={[st.pallino, g.raggiunto ? st.pallinoPieno : g.xp > 0 ? st.pallinoMezzo : null, g.oggi && !g.raggiunto && st.pallinoOggi]}>
            {g.raggiunto && <Icona name="checkmark" size={20} color={colori.bianco} />}
          </View>
          <Text style={[testo.piccolo, { fontSize: 15 }, g.oggi && { color: colori.testo, fontWeight: '800' }]}>{g.iniziale}</Text>
        </View>
      ))}
    </View>
  );
}

/** The medals: how many there are and the latest ones. */
function MedaglieOggi({ medaglie }: { medaglie: Record<string, string> }) {
  const ultime = Object.entries(medaglie)
    .sort((a, b) => b[1].localeCompare(a[1]))
    .map(([id]) => medagliaPerId(id))
    .filter((m): m is Medaglia => !!m)
    .slice(0, 5);
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push('/medaglie')} style={({ pressed }) => [st.medaglie, pressed && { opacity: 0.7 }]}>
      <View style={st.rigaObiettivo}>
        <Text style={[testo.corpo, { fontWeight: '700' }]}>{it.oggi.medaglie}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <Text style={testo.piccolo}>{it.medaglie.ottenute(Object.keys(medaglie).length, MEDAGLIE.length)}</Text>
          <Icona name="chevron-forward" size={20} color={colori.penna} />
        </View>
      </View>
      {ultime.length ? (
        <View style={{ flexDirection: 'row', gap: spazi.s }}>
          {ultime.map((m) => (
            <IconaMedaglia key={m.id} medaglia={m} ottenuta size={44} />
          ))}
        </View>
      ) : (
        <Text style={testo.piccolo}>{it.medaglie.nessuna}</Text>
      )}
    </Pressable>
  );
}

const st = StyleSheet.create({
  settimana: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spazi.s },
  giorno: { alignItems: 'center', gap: 4 },
  pallino: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: colori.spento, alignItems: 'center', justifyContent: 'center' },
  pallinoPieno: { backgroundColor: colori.verde, borderColor: colori.verde },
  pallinoMezzo: { borderColor: colori.verde, backgroundColor: colori.verdeChiaro },
  pallinoOggi: { borderWidth: 2.5, borderColor: colori.accentoForte, backgroundColor: colori.accentoChiaro },
  medaglie: { gap: spazi.s },
  rigaObiettivo: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: spazi.m },
  foglio: {
    borderRadius: raggi.grande,
    borderWidth: 2,
    borderColor: colori.pennaChiara,
    backgroundColor: colori.bianco,
    overflow: 'hidden',
  },
  foglioContenuto: { padding: spazi.xl },
  carta: { borderRadius: raggi.grande, borderWidth: 2, borderColor: colori.pennaChiara, backgroundColor: colori.bianco, padding: spazi.xl },
  rigaSerie: { flexDirection: 'row', alignItems: 'center', gap: spazi.m },
  rigaParola: { flexDirection: 'row', alignItems: 'center', gap: spazi.m },
});
