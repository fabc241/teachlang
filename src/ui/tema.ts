// TeachLang theme, designed for people learning English at 50-60: large text, high contrast,
// a single coloured action per screen.
//
// 60/30/10 rule:
//  - 60% base: "cloud", a light blue-white for backgrounds, and the white of the cards;
//  - 30% contrast: Oxford blue for titles, icons, active tabs, secondary buttons;
//  - 10% accent: the orange of Teddy's fur (the corgi mascot) for the main button,
//    the day streak and the moments to celebrate.
// Green and red are kept only for right/wrong.

export const colori = {
  // 60% base
  carta: '#F3F6FB', // screen background
  bianco: '#FFFFFF', // cards and boxes
  linea: '#D9E0EC',
  quadretti: '#E6EBF4',

  // 30% contrast
  penna: '#1D3A6E', // Oxford blue: titles, icons, links, secondary buttons (10.3:1 on the background)
  pennaChiara: '#E4EBF6',
  testo: '#15223F', // 14,5:1
  testoTenue: '#4A5674', // 6.7:1, dark enough even for tired eyes
  spento: '#7C879F', // secondary and disabled icons

  // 10% accent
  accento: '#EF6A32', // Teddy's orange: decorations and mascot only (2.9:1, not enough for icons that mean something)
  accentoForte: '#C9481B', // main button (white text 4.7:1) and orange icons with a meaning
  accentoChiaro: '#FDEDE5',

  // meanings
  rosso: '#B3261E', // errors
  rossoChiaro: '#FBEAE8',
  verde: '#1A7A45', // right
  verdeChiaro: '#E3F3E9',
  arancione: '#A35400', // speaking: word half understood
  arancioneChiaro: '#FDF1E3',
  evidenziatore: '#FFE27A',
  margine: '#F2B8BE',
} as const;

export const spazi = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;

export const raggi = { piccolo: 10, medio: 16, grande: 24 } as const;

/** Side of a grid square (still used for some measurements of the writing sheet). */
export const QUADRETTO = 22;

/** Atkinson Hyperlegible Next: designed for people with low vision, letters that cannot be confused (I l 1, O 0). */
export const FONT = {
  normale: 'AtkinsonHyperlegibleNext_400Regular',
  medio: 'AtkinsonHyperlegibleNext_500Medium',
  semi: 'AtkinsonHyperlegibleNext_600SemiBold',
  grassetto: 'AtkinsonHyperlegibleNext_700Bold',
  nero: 'AtkinsonHyperlegibleNext_800ExtraBold',
  corsivo: 'AtkinsonHyperlegibleNext_400Regular_Italic',
  grassettoCorsivo: 'AtkinsonHyperlegibleNext_700Bold_Italic',
} as const;

// The "hand-written" font used to be Caveat: for this audience it is hard to read, now it is the heading font.
export const FONT_MANO = FONT.nero;
export const FONT_MANO_BOLD = FONT.nero;

export const testo = {
  titolo: { fontSize: 32, lineHeight: 38, fontWeight: '800' as const, color: colori.testo, letterSpacing: -0.4 },
  sottotitolo: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, color: colori.testo },
  corpo: { fontSize: 19, lineHeight: 27, color: colori.testo },
  piccolo: { fontSize: 16, lineHeight: 22, color: colori.testoTenue },
  inglese: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const, color: colori.testo },
  mano: { fontFamily: FONT_MANO, fontSize: 30, lineHeight: 36, letterSpacing: -0.3 },
};
