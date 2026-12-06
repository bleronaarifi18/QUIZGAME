import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode } from '../constants/theme';

export type GameKind = 'memory' | 'pattern' | 'focus' | 'market' | 'shapes' | 'daily';
export type GameMode = 'relax' | 'challenge';
export type LevelResult = { score: number; stars: number };
export type DailyRewardClaim = { day: number; xp: number; claimedAt: number };

export type PlayerProgress = {
  xp: number;
  stars: number;
  gamesPlayed: number;
  completedLevels: number;
  completedLevelIds: string[];
  levelResults: Record<string, LevelResult>;
  dailyChallenges: number;
  dailyChallengeDates: string[];
  bestScores: Partial<Record<GameKind, number>>;
  ownedPlants: string[];
  ownedDecorations: string[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  gameMode: GameMode;
  themeMode: ThemeMode;
  onboardingCompleted: boolean;
  dailyRewardLastClaimAt: number | null;
  dailyRewardCycleDay: number;
  dailyRewardClaimCount: number;
  dailyRewardHistory: DailyRewardClaim[];
};

const STORAGE_KEY = 'mindora.progress.v1';

export const initialProgress: PlayerProgress = {
  xp: 120,
  stars: 1,
  gamesPlayed: 0,
  completedLevels: 0,
  completedLevelIds: [],
  levelResults: {},
  dailyChallenges: 0,
  dailyChallengeDates: [],
  bestScores: {},
  ownedPlants: ['🌷'],
  ownedDecorations: [],
  soundEnabled: true,
  musicEnabled: true,
  gameMode: 'relax',
  themeMode: 'light',
  onboardingCompleted: false,
  dailyRewardLastClaimAt: null,
  dailyRewardCycleDay: 0,
  dailyRewardClaimCount: 0,
  dailyRewardHistory: [],
};

export async function loadProgress(): Promise<PlayerProgress> {
  try {
    const savedValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (!savedValue) return initialProgress;
    const savedProgress = JSON.parse(savedValue) as Partial<PlayerProgress>;
    return {
      ...initialProgress,
      ...savedProgress,
      // Existing players skip first-launch onboarding; new installations still see it.
      onboardingCompleted: savedProgress.onboardingCompleted ?? true,
      dailyRewardLastClaimAt: savedProgress.dailyRewardLastClaimAt ?? null,
      dailyRewardCycleDay: savedProgress.dailyRewardCycleDay ?? 0,
      dailyRewardClaimCount: savedProgress.dailyRewardClaimCount ?? 0,
      dailyRewardHistory: savedProgress.dailyRewardHistory ?? [],
      ownedDecorations: savedProgress.ownedDecorations ?? [],
      completedLevelIds: savedProgress.completedLevelIds ?? [],
      levelResults: savedProgress.levelResults ?? {},
      dailyChallengeDates: savedProgress.dailyChallengeDates ?? [],
    };
  } catch {
    return initialProgress;
  }
}

export async function saveProgress(progress: PlayerProgress) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export async function clearProgress() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
