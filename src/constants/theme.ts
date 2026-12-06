export type ThemeMode = 'light' | 'dark';

const lightColors = {
  forest: '#263D35',
  forestLight: '#35594B',
  sage: '#88A58D',
  sageLight: '#DCE7D8',
  cream: '#E9E8D9',
  ivory: '#F6F4EE',
  paper: '#FFFCF5',
  ink: '#26352F',
  muted: '#758078',
  line: '#E8E3D7',
  gold: '#D99B37',
  peach: '#F5DCC4',
  rose: '#E9A69B',
  sky: '#DDE9E7',
  white: '#FFFFFF',
  cardSoft: '#F0EFE5',
  greenSoft: '#E7EEE3',
  goldSoft: '#F5E8C5',
  peachSoft: '#F5EBDD',
  blueSoft: '#E2ECEB',
  control: '#EDF1E9',
  primaryText: '#FFFFFF',
};

const darkColors: typeof lightColors = {
  forest: '#345743',
  forestLight: '#B3CDB5',
  sage: '#A9C7A9',
  sageLight: '#2F4034',
  cream: '#28342D',
  ivory: '#131A16',
  paper: '#202923',
  ink: '#F2F3EB',
  muted: '#B7C0B7',
  line: '#39453D',
  gold: '#E3C272',
  peach: '#523C34',
  rose: '#604044',
  sky: '#2A4140',
  white: '#F7F8F2',
  cardSoft: '#2A342D',
  greenSoft: '#29392E',
  goldSoft: '#443C29',
  peachSoft: '#42322C',
  blueSoft: '#273A39',
  control: '#2C3931',
  primaryText: '#FFFFFF',
};

export type ThemeColors = typeof lightColors;

export const colors = lightColors;
export const getPalette = (mode: ThemeMode): ThemeColors => mode === 'dark' ? darkColors : lightColors;

export const radius = {
  small: 14,
  medium: 20,
  large: 28,
  pill: 999,
};

