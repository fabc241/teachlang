import React from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text, useTestoGrande } from '@/ui/Testo';
import { colori, raggi, spazi, testo } from './tema';

/** Name of the TeachLang mascot: a corgi with reading glasses and a blue bandana. */
export const NOME_MASCOTTE = 'Teddy';

/** Teddy's expressions; "felice" and "pensa" use the closest poses. */
export type UmoreMascotte = 'normale' | 'felice' | 'saluta' | 'pensa' | 'festa';

// Teddy in 3D, generated with Figma (tools/marca/teddy-3d-figma.png → python3 tools/marca/genera-teddy.py).
const POSE = {
  normale: require('../../assets/teddy/normale.png'),
  saluta: require('../../assets/teddy/saluta.png'),
  festa: require('../../assets/teddy/festa.png'),
} as const;
const POSA: Record<UmoreMascotte, keyof typeof POSE> = { normale: 'normale', pensa: 'normale', saluta: 'saluta', felice: 'festa', festa: 'festa' };

/** Teddy, the TeachLang mascot. Decorative: screen readers skip it. */
export function Mascotte({ umore = 'normale', size = 96, style }: { umore?: UmoreMascotte; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: size, height: size }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={POSE[POSA[umore]]} style={{ width: size, height: size }} resizeMode="contain" />
    </View>
  );
}

/** The logo: Teddy and the TeachLang wordmark. */
export function Logo({ size = 44 }: { size?: number }) {
  return (
    <View style={st.logo} accessible accessibilityLabel="TeachLang">
      <Mascotte size={size} />
      {/* The wordmark is a drawing: it grows only a little, otherwise it goes off the screen. */}
      <Text maxFontSizeMultiplier={1.4} style={[st.marchio, { fontSize: size * 0.62, lineHeight: size * 0.75 }]}>
        TeachLang
      </Text>
    </View>
  );
}

/** The mascot speaking, with a speech bubble next to it (below it, with very large text). */
export function MascotteDice({ umore = 'normale', size = 76, children }: { umore?: UmoreMascotte; size?: number; children: React.ReactNode }) {
  const grande = useTestoGrande();
  return (
    <View style={[st.dice, grande && st.diceColonna]}>
      <Mascotte umore={umore} size={size} />
      <View style={[st.nuvoletta, grande && st.nuvolettaSotto]}>
        <View style={[st.punta, grande && { left: size / 2 - 8, top: -9, marginTop: 0, transform: [{ rotate: '135deg' }] }]} />
        {typeof children === 'string' ? <Text style={[testo.corpo, { fontWeight: '600' }]}>{children}</Text> : children}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  logo: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  marchio: { fontWeight: '800', color: colori.penna, letterSpacing: -0.5 },
  dice: { flexDirection: 'row', alignItems: 'center', gap: spazi.m },
  diceColonna: { flexDirection: 'column', alignItems: 'flex-start' },
  nuvolettaSotto: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', alignSelf: 'stretch' },
  nuvoletta: {
    flex: 1,
    backgroundColor: colori.bianco,
    borderRadius: raggi.grande,
    borderWidth: 2,
    borderColor: colori.pennaChiara,
    paddingVertical: spazi.m,
    paddingHorizontal: spazi.l,
  },
  punta: {
    position: 'absolute',
    left: -9,
    top: '50%',
    marginTop: -8,
    width: 16,
    height: 16,
    backgroundColor: colori.bianco,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colori.pennaChiara,
    transform: [{ rotate: '45deg' }],
  },
});
