import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import {
  clearProgress,
  initialProgress,
  loadProgress,
  PlayerProgress,
  saveProgress,
  GameKind,
  GameMode,
} from './progress';

type ProgressContextValue = {
  progress: PlayerProgress;
  ready: boolean;
  completeGame: (game: GameKind, score: number, stars: number, levelId?: string, dailyDate?: string) => void;
  updateSettings: (changes: Partial<Pick<PlayerProgress, 'soundEnabled' | 'musicEnabled' | 'gameMode' | 'themeMode'>>) => void;
  unlockPlant: (plant: string, cost: number) => boolean;
  unlockDecoration: (decoration: string, cost: number) => boolean;
  resetProgress: () => Promise<void>;
  setGameMode: (mode: GameMode) => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<PlayerProgress>(initialProgress);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadProgress().then(setProgress).finally(() => setReady(true));
  }, []);

  const update = (change: (current: PlayerProgress) => PlayerProgress) => {
    setProgress((current) => {
      const next = change(current);
      void saveProgress(next);
      return next;
    });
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
    if (progress.ownedPlants.includes(plant) || progress.xp < cost) return false;
    update((current) => ({ ...current, xp: current.xp - cost, ownedPlants: [...current.ownedPlants, plant] }));
    return true;
  };

  const unlockDecoration = (decoration: string, cost: number) => {
    if (progress.ownedDecorations.includes(decoration) || progress.xp < cost) return false;
    update((current) => ({
      ...current,
      xp: current.xp - cost,
      ownedDecorations: [...current.ownedDecorations, decoration],
    }));
    return true;
  };

  const resetProgress = async () => {
    await clearProgress();
    setProgress(initialProgress);
  };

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
