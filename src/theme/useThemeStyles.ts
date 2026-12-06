import { useMemo } from 'react';
import { getPalette, ThemeColors } from '../constants/theme';
import { useProgress } from '../storage/ProgressContext';

export function useThemeColors() {
  const { progress } = useProgress();
  return getPalette(progress.themeMode);
}

export function useThemedStyles<T>(createStyles: (colors: ThemeColors) => T) {
  const { progress } = useProgress();
  const colors = getPalette(progress.themeMode);
  return useMemo(() => createStyles(colors), [colors, createStyles]);
}
