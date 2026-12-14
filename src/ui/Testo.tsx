// The app's Text and TextInput: like React Native's, but
//  - text follows the text size chosen in the iOS settings (Dynamic Type), including the
//    largest Accessibility sizes: learners are often over 50. As in Apple's apps, every
//    text stops at a maximum size (scalaMassima), so words and titles stay on the screen.
//    Only where the space is truly fixed (game tiles, narrow labels) is a limit passed with
//    maxFontSizeMultiplier, for example SCALA_STRETTA;
//  - they use Atkinson Hyperlegible Next, picking the right file for the weight (fontWeight).
// They are used in place of the ones from 'react-native'.

import React from 'react';
import { Platform, Text as RNText, TextInput as RNTextInput, StyleSheet, useWindowDimensions, type StyleProp, type TextInputProps, type TextProps, type TextStyle } from 'react-native';
import { FONT } from './tema';

/**
 * The largest size (in points) reached by a text whose base size is `fontSize`: 36 + 0.4 × fontSize.
 * Body text (19) reaches ~44 pt (2.3 times, beyond the second Accessibility size), titles (32) ~49:
 * they all grow, the order title > subtitle > body > small is kept, and "pomeriggio" still fits on one line.
 */
export function dimensioneMassima(fontSize: number): number {
  return 36 + 0.4 * fontSize;
}

/** How much a text of this size can grow: at least 1.4 times (the normal iOS slider), then up to the maximum. */
export function scalaMassima(fontSize: number | undefined): number {
  const dimensione = fontSize ?? 14;
  return Math.max(1.4, dimensioneMassima(dimensione) / dimensione);
}

/**
 * Limit for titles in the top bars (next to the X): as in iOS navigation bars
 * they grow only a little, and wrap to two lines at most.
 */
export const SCALA_BARRA = 1.4;

/** Limit for text in fixed spaces (tiles, narrow labels): beyond it, it would not fit. */
export const SCALA_STRETTA = 2;

/**
 * Only for trying things in the browser (which has no Dynamic Type): `?testo=3.5` in the address enlarges the text
 * as iOS would with that scale. On the phone it is always 1.
 */
export const SCALA_PROVA_WEB: number = (() => {
  if (Platform.OS !== 'web' || typeof location === 'undefined') return 1;
  const n = Number(new URLSearchParams(location.search).get('testo'));
  return n > 0 ? n : 1;
})();

/** The text scale chosen in the phone's settings (1 = normal); it updates if it changes. */
export function useScalaTesto(): number {
  const { fontScale } = useWindowDimensions();
  return Platform.OS === 'web' ? SCALA_PROVA_WEB : fontScale;
}

/**
 * True with the Accessibility sizes (text from ~1.8 times upward): there, as in Apple's apps, the
 * "icon + text + chevron" rows become columns, otherwise the text stays squeezed to a few letters per line.
 */
export function useTestoGrande(): boolean {
  return useScalaTesto() >= 1.7;
}

/** Enlarges fontSize and lineHeight as iOS does, in the web test (`?testo=`). */
function scalaProva(style: StyleProp<TextStyle>, max: number | null | undefined, annidato = false): StyleProp<TextStyle> {
  if (SCALA_PROVA_WEB === 1) return style;
  const scala = max && max >= 1 ? Math.min(SCALA_PROVA_WEB, max) : SCALA_PROVA_WEB;
  const piatto = StyleSheet.flatten(style) ?? {};
  // Inside another Text without its own fontSize: the (already enlarged) size comes from the parent.
  if (annidato && piatto.fontSize == null) return style;
  const fontSize = (piatto.fontSize ?? 14) * scala;
  return [style, { fontSize, ...(piatto.lineHeight != null ? { lineHeight: piatto.lineHeight * scala } : {}) }];
}

/** The font file for weight and italics; a fontFamily already chosen stays as it is. */
export function conFont(style: StyleProp<TextStyle>): StyleProp<TextStyle> {
  const piatto = StyleSheet.flatten(style) ?? {};
  if (piatto.fontFamily) return style;
  const peso = Number(piatto.fontWeight === 'bold' ? 700 : piatto.fontWeight ?? 400);
  const corsivo = piatto.fontStyle === 'italic';
  const famiglia = corsivo
    ? peso >= 600
      ? FONT.grassettoCorsivo
      : FONT.corsivo
    : peso >= 800
      ? FONT.nero
      : peso >= 700
        ? FONT.grassetto
        : peso >= 600
          ? FONT.semi
          : peso >= 500
            ? FONT.medio
            : FONT.normale;
  // The weight is already in the file: removing fontWeight/fontStyle stops iOS from trying to "embolden" the font a second time.
  return [style, { fontFamily: famiglia, fontWeight: 'normal', fontStyle: 'normal' }];
}

/** True inside another Text: there the font is inherited from the parent, unless a weight is chosen. */
const DentroTesto = React.createContext(false);

export function Text({ maxFontSizeMultiplier, style, ...props }: TextProps) {
  const annidato = React.useContext(DentroTesto);
  const piatto = StyleSheet.flatten(style) ?? {};
  const eredita = annidato && piatto.fontWeight == null && piatto.fontStyle == null;
  // Inside another Text without its own size the parent's limit applies (undefined = inherit).
  const max = maxFontSizeMultiplier ?? (annidato && piatto.fontSize == null ? undefined : scalaMassima(piatto.fontSize));
  return (
    <DentroTesto.Provider value>
      <RNText
        maxFontSizeMultiplier={max}
        style={eredita ? style : scalaProva(conFont(style), max, annidato)}
        {...props}
      />
    </DentroTesto.Provider>
  );
}

export function TextInput({ maxFontSizeMultiplier, style, ...props }: TextInputProps) {
  const max = maxFontSizeMultiplier ?? scalaMassima(StyleSheet.flatten(style)?.fontSize);
  return <RNTextInput maxFontSizeMultiplier={max} style={scalaProva(conFont(style), max)} {...props} />;
}
