import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlaylist } from 'expo-audio';
import { useProgress } from '../storage/ProgressContext';

type SoundEffect = 'tap' | 'match' | 'miss' | 'complete';
type GameAudioValue = { unlockAudio: () => void; playEffect: (effect: SoundEffect) => void };

const GameAudioContext = createContext<GameAudioValue | null>(null);

export function GameAudioProvider({ children }: { children: ReactNode }) {
  const { progress } = useProgress();
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const musicPlayer = useAudioPlaylist({
    sources: [require('../../assets/audio/garden-ambience.wav')],
    loop: 'single',
  });
  const tapPlayer = useAudioPlayer(require('../../assets/audio/tap.wav'));
  const matchPlayer = useAudioPlayer(require('../../assets/audio/match.wav'));
  const missPlayer = useAudioPlayer(require('../../assets/audio/miss.wav'));
  const completePlayer = useAudioPlayer(require('../../assets/audio/complete.wav'));

  const unlockAudio = useCallback(() => {
    if (!audioUnlocked) {
      setAudioUnlocked(true);
      void setAudioModeAsync({ playsInSilentMode: true });
    }
    if (progress.musicEnabled) musicPlayer.play();
  }, [audioUnlocked, musicPlayer, progress.musicEnabled]);

  useEffect(() => {
    if (progress.musicEnabled && audioUnlocked) {
      musicPlayer.play();
    } else {
      musicPlayer.pause();
    }
  }, [audioUnlocked, musicPlayer, progress.musicEnabled]);

  const playEffect = useCallback((effect: SoundEffect) => {
    unlockAudio();
    if (!progress.soundEnabled) return;

    const player = effect === 'tap'
      ? tapPlayer
      : effect === 'match'
        ? matchPlayer
        : effect === 'miss'
          ? missPlayer
          : completePlayer;
    void player.seekTo(0).then(() => player.play()).catch(() => player.play());
  }, [completePlayer, matchPlayer, missPlayer, progress.soundEnabled, tapPlayer, unlockAudio]);

  const value = useMemo(() => ({ unlockAudio, playEffect }), [playEffect, unlockAudio]);
  return <GameAudioContext.Provider value={value}>{children}</GameAudioContext.Provider>;
}

export function useGameAudio() {
  const context = useContext(GameAudioContext);
  if (!context) throw new Error('useGameAudio must be used inside GameAudioProvider.');
  return context;
}
