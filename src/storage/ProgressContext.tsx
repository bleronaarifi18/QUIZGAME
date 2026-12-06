import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import {
  clearProgress,
  initialProgress,
  loadProgress,
  PlayerProgress,
  saveProgress,
  GameKind,
  GameMode,
  DailyRewardClaim,
} from './progress';
import { getDailyRewardStatus, makeDailyRewardClaim } from './dailyRewards';

type ProgressContextValue = {
  progress: PlayerProgress;
  ready: boolean;
  completeGame: (game: GameKind, score: number, stars: number, levelId?: string, dailyDate?: string) => void;
  updateSettings: (changes: Partial<Pick<PlayerProgress, 'soundEnabled' | 'musicEnabled' | 'gameMode' | 'themeMode'>>) => void;
  unlockPlant: (plant: string, cost: number) => boolean;
  unlockDecoration: (decoration: string, cost: number) => boolean;
  resetProgress: () => Promise<void>;
  setGameMode: (mode: GameMode) => void;
  claimDailyReward: (now: number) => DailyRewardClaim | null;
  markOnboardingComplete: () => void;
  reopenOnboarding: () => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<PlayerProgress>(initialProgress);
  const progressRef = useRef<PlayerProgress>(initialProgress);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadProgress()
      .then((savedProgress) => {
        progressRef.current = savedProgress;
        setProgress(savedProgress);
      })
      .finally(() => setReady(true));
  }, []);

  const update = (change: (current: PlayerProgress) => PlayerProgress) => {
    const next = change(progressRef.current);
    if (next === progressRef.current) return;
    progressRef.current = next;
    setProgress(next);
    void saveProgress(next);
  };

  const completeGame = (game: GameKind, score: number, stars: number, levelId?: string, dailyDate?: string) => {
    update((current) => {
      const nextStars = current.stars + stars;
      const gardenReward = nextStars >= 5 ? ['🌻', '💜'] : nextStars >= 3 ? ['🌻'] : [];
      const completedLevelIds = levelId && !current.completedLevelIds.includes(levelId)
        ? [...current.completedLevelIds, levelId]
        : current.completedLevelIds;
      const previousLevelResult = levelId ? current.levelResults[levelId] : undefined;
      const levelResults = levelId
        ? {
            ...current.levelResults,
            [levelId]: {
              score: Math.max(previousLevelResult?.score ?? 0, score),
              stars: Math.max(previousLevelResult?.stars ?? 0, stars),
            },
          }
        : current.levelResults;
      const dailyAlreadyCompleted = dailyDate ? current.dailyChallengeDates.includes(dailyDate) : false;
      return {
        ...current,
        xp: current.xp + score,
        stars: nextStars,
        gamesPlayed: current.gamesPlayed + 1,
        completedLevels: current.completedLevels + (levelId && !current.completedLevelIds.includes(levelId) ? 1 : 0),
        completedLevelIds,
        levelResults,
        dailyChallenges: game === 'daily' && dailyDate && !dailyAlreadyCompleted
          ? current.dailyChallenges + 1
          : current.dailyChallenges,
        dailyChallengeDates: game === 'daily' && dailyDate && !dailyAlreadyCompleted
          ? [...current.dailyChallengeDates, dailyDate]
          : current.dailyChallengeDates,
        bestScores: { ...current.bestScores, [game]: Math.max(current.bestScores[game] ?? 0, score) },
        ownedPlants: [...new Set([...current.ownedPlants, ...gardenReward])],
      };
    });
  };

  const updateSettings = (changes: Partial<Pick<PlayerProgress, 'soundEnabled' | 'musicEnabled' | 'gameMode' | 'themeMode'>>) => {
    update((current) => ({ ...current, ...changes }));
  };

  const unlockPlant = (plant: string, cost: number) => {
    if (progressRef.current.ownedPlants.includes(plant) || progressRef.current.xp < cost) return false;
    update((current) => ({ ...current, xp: current.xp - cost, ownedPlants: [...current.ownedPlants, plant] }));
    return true;
  };

  const unlockDecoration = (decoration: string, cost: number) => {
    if (progressRef.current.ownedDecorations.includes(decoration) || progressRef.current.xp < cost) return false;
    update((current) => ({
      ...current,
      xp: current.xp - cost,
      ownedDecorations: [...current.ownedDecorations, decoration],
    }));
    return true;
  };

  const resetProgress = async () => {
    await clearProgress();
    const reset = { ...initialProgress, onboardingCompleted: progressRef.current.onboardingCompleted };
    progressRef.current = reset;
    setProgress(reset);
    await saveProgress(reset);
  };

  const claimDailyReward = (now: number) => {
    let claimedReward: DailyRewardClaim | null = null;
    update((current) => {
      const status = getDailyRewardStatus(now, current.dailyRewardLastClaimAt, current.dailyRewardCycleDay);
      if (!status.available || !Number.isFinite(now)) return current;

      claimedReward = makeDailyRewardClaim(now, current.dailyRewardLastClaimAt, current.dailyRewardCycleDay);
      return {
        ...current,
        xp: current.xp + claimedReward.xp,
        dailyRewardLastClaimAt: claimedReward.claimedAt,
        dailyRewardCycleDay: claimedReward.day,
        dailyRewardClaimCount: current.dailyRewardClaimCount + 1,
        dailyRewardHistory: [...current.dailyRewardHistory, claimedReward].slice(-90),
      };
    });
    return claimedReward;
  };

  const markOnboardingComplete = () => update((current) => ({ ...current, onboardingCompleted: true }));
  const reopenOnboarding = () => update((current) => ({ ...current, onboardingCompleted: false }));

  return (
    <ProgressContext.Provider value={{
      progress,
      ready,
      completeGame,
      updateSettings,
      unlockPlant,
      unlockDecoration,
      resetProgress,
      setGameMode: (gameMode: GameMode) => updateSettings({ gameMode }),
      claimDailyReward,
      markOnboardingComplete,
      reopenOnboarding,
    }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider.');
  return context;
}
