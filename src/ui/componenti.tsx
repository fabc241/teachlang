import React from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Text, useTestoGrande } from '@/ui/Testo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colori, raggi, spazi, testo } from './tema';

export type NomeIcona = React.ComponentProps<typeof Ionicons>['name'];
export const Icona = Ionicons;

/** A child that stretches in the row (flex): with large text it gets a whole line to itself. */
const FIGLIO_IN_COLONNA: ViewStyle = { flexGrow: 0, flexShrink: 0, flexBasis: '100%' };

/** The row's children arranged for the column: no chevrons, whatever stretched (flex) takes the height of its content. */
function figliInColonna(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (figlio) => {
    if (!React.isValidElement<{ name?: string; style?: StyleProp<ViewStyle> }>(figlio)) return figlio;
    if (figlio.type === Ionicons && figlio.props.name?.startsWith('chevron')) return null;
    const flex = StyleSheet.flatten(figlio.props.style)?.flex;
    return flex ? React.cloneElement(figlio, { style: [figlio.props.style, FIGLIO_IN_COLONNA] }) : figlio;
  });
}

/**
 * An "icon + text + button or chevron" row. With very large text (Accessibility sizes)
 * it wraps, as in Apple's apps: the text that stretched gets a whole line to itself (in a row
 * it would stay squeezed to a few letters), the rest sits above or below it. The chevrons disappear:
 * the whole row stays tappable anyway.
 * With onPress it is a button (it lightens when tapped).
 */
export function Riga({
  style,
  children,
  onPress,
  ...props
}: { style?: StyleProp<ViewStyle>; children: React.ReactNode } & Omit<PressableProps, 'style' | 'children'>) {
  const grande = useTestoGrande();
  const figli = grande ? figliInColonna(children) : children;
  if (!onPress) {
    return (
      <View style={[style, grande && st.colonna]} {...(props as ViewProps)}>
        {figli}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [style, grande && st.colonna, pressed && { opacity: 0.7 }]}
      {...props}
    >
      {figli}
    </Pressable>
  );
}

/**
 * Formerly: the notebook's squared background. With TeachLang the screens are clean, without lines:
 * the component stays so as not to touch every screen, but it draws nothing.
 */
export function Quadretti(_: { margine?: boolean }) {
  return null;
}

/** Text with the parts between == highlighted in yellow. */
export function Evidenziato({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const parti = children.split('==');
  return (
    <Text style={style}>
      {parti.map((p, i) =>
        i % 2 === 1 ? (
          <Text key={i} style={st.evidenziato}>
            {p}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

/**
 * Headings for important moments (teacher's comments, "Well done!", the word of the day).
 * They used to be hand-written in Caveat; now in Atkinson Hyperlegible extra-black, more legible.
 * The sizes come designed for Caveat, which is much smaller at the same number: they are reduced a little.
 */
export function Mano({ children, colore = colori.penna, size = 30, style }: { children: React.ReactNode; colore?: string; size?: number; style?: StyleProp<TextStyle> }) {
  const dimensione = Math.round(Math.max(20, size * 0.78));
  return <Text style={[testo.mano, { color: colore, fontSize: dimensione, lineHeight: Math.round(dimensione * 1.2) }, style]}>{children}</Text>;
}

type Variante = 'pieno' | 'contorno' | 'verde' | 'rosso' | 'testo';

export function Pulsante({
  titolo,
  onPress,
  variante = 'pieno',
  disabilitato = false,
  icona,
  style,
}: {
  titolo: string;
  onPress: () => void;
  variante?: Variante;
  disabilitato?: boolean;
  icona?: NomeIcona;
  style?: StyleProp<ViewStyle>;
}) {
  const sfondo = { pieno: colori.accentoForte, contorno: colori.bianco, verde: colori.verde, rosso: colori.rosso, testo: 'transparent' }[variante];
  const colTesto = variante === 'contorno' || variante === 'testo' ? colori.penna : colori.bianco;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabilitato }}
      onPress={onPress}
      disabled={disabilitato}
      style={({ pressed }) => [
        st.pulsante,
        { backgroundColor: disabilitato && variante !== 'testo' ? colori.linea : sfondo },
        variante === 'contorno' && st.pulsanteContorno,
        variante === 'testo' && st.pulsanteTesto,
        pressed && !disabilitato && { opacity: 0.85, transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {icona && <Ionicons name={icona} size={24} color={disabilitato ? colori.spento : colTesto} />}
      <Text style={[st.pulsanteTitolo, { color: disabilitato ? colori.spento : colTesto }]}>{titolo}</Text>
    </Pressable>
  );
}

export function Barra({ valore, colore = colori.penna, altezza = 10, style }: { valore: number; colore?: string; altezza?: number; style?: StyleProp<ViewStyle> }) {
  const v = Math.max(0, Math.min(1, valore));
  return (
    <View style={[st.barra, { height: altezza, borderRadius: altezza / 2 }, style]} accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(v * 100), min: 0, max: 100 }}>
      <View style={{ width: `${v * 100}%`, height: '100%', backgroundColor: colore, borderRadius: altezza / 2 }} />
    </View>
  );
}

/** "Coming soon" box. */
export function InArrivo({ titolo, testo: descrizione, icona }: { titolo: string; testo: string; icona: string }) {
  return (
    <View style={st.inArrivo}>
      <Ionicons name={icona as NomeIcona} size={24} color={colori.testoTenue} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[testo.corpo, { fontWeight: '700' }]}>{titolo}</Text>
        <Text style={testo.piccolo}>{descrizione}</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  colonna: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  evidenziato: { backgroundColor: colori.evidenziatore, fontWeight: '700' },
  pulsante: {
    minHeight: 60,
    borderRadius: raggi.medio,
    paddingHorizontal: spazi.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spazi.s,
  },
  pulsanteContorno: { borderWidth: 2, borderColor: colori.penna },
  pulsanteTesto: { minHeight: 52 },
  pulsanteTitolo: { fontSize: 19, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
  barra: { backgroundColor: colori.linea, overflow: 'hidden', alignSelf: 'stretch' },
  inArrivo: {
    flexDirection: 'row',
    gap: spazi.m,
    alignItems: 'center',
    paddingVertical: spazi.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
});
