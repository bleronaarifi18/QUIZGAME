import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, ThemeColors } from '../constants/theme';
import { useThemedStyles } from '../theme/useThemeStyles';
import { useLanguage } from '../locales/LanguageContext';
import { useProgress } from '../storage/ProgressContext';
import { GameKind } from '../storage/progress';
import { useGameAudio } from '../audio/GameAudioContext';
import BotanicalIllustration, { IllustrationKind } from './art/BotanicalIllustration';

const dailyOrder: GameKind[] = ['memory', 'pattern', 'focus'];
const memoryDeck: IllustrationKind[] = [
  'leaf', 'flower', 'mushroom', 'crystal', 'ladybug',
  'daily', 'pattern', 'focus', 'memory', 'bugAlt',
  'butterfly', 'acorn', 'bee', 'tulip',
];
const patternPuzzles = [
  { sequence: [2, 4, 8, 16], choices: [24, 30, 32], answer: 32, explanation: 'patternExplanation' },
  { sequence: [5, 10, 15, 20], choices: [25, 30, 32], answer: 25, explanation: 'patternAddFive' },
  { sequence: [3, 6, 9, 12], choices: [15, 18, 24], answer: 15, explanation: 'patternAddThree' },
  { sequence: [1, 4, 9, 16], choices: [20, 25, 30], answer: 25, explanation: 'patternSquares' },
  { sequence: [1, 1, 2, 3, 5], choices: [7, 8, 9], answer: 8, explanation: 'patternFibonacci' },
  { sequence: [2, 5, 9, 14], choices: [18, 19, 20], answer: 20, explanation: 'patternGrowingSteps' },
  { sequence: [40, 35, 30, 25], choices: [15, 20, 22], answer: 20, explanation: 'patternSubtractFive' },
  { sequence: [2, 5, 11, 23], choices: [45, 46, 47], answer: 47, explanation: 'patternDoublePlusOne' },
  { sequence: [1, 3, 6, 10], choices: [14, 15, 16], answer: 15, explanation: 'patternTriangular' },
  { sequence: [2, 10, 3, 15, 4], choices: [5, 18, 20], answer: 20, explanation: 'patternAlternating' },
  { sequence: [2, 3, 5, 7], choices: [9, 10, 11], answer: 11, explanation: 'patternPrimes' },
  { sequence: [1, 8, 27], choices: [36, 64, 81], answer: 64, explanation: 'patternCubes' },
  { sequence: [81, 27, 9, 3], choices: [1, 2, 0], answer: 1, explanation: 'patternDivideThree' },
  { sequence: [2, 3, 5, 8], choices: [11, 12, 13], answer: 13, explanation: 'patternFibonacci' },
  { sequence: [2, 6, 18, 54], choices: [108, 162, 216], answer: 162, explanation: 'patternMultiplyThree' },
  { sequence: [11, 22, 44, 88], choices: [166, 176, 188], answer: 176, explanation: 'patternDoubleHigher' },
  { sequence: [25, 36, 49, 64], choices: [72, 81, 100], answer: 81, explanation: 'patternSquaresHigher' },
  { sequence: [11, 13, 17, 19], choices: [21, 23, 25], answer: 23, explanation: 'patternPrimesHigher' },
  { sequence: [1, 3, 6, 10, 15], choices: [20, 21, 22], answer: 21, explanation: 'patternTriangularHigher' },
  { sequence: [3, 9, 27, 81], choices: [162, 243, 324], answer: 243, explanation: 'patternMultiplyThreeHigher' },
  { sequence: [3, 5, 8, 13, 21], choices: [32, 34, 36], answer: 34, explanation: 'patternFibonacciHigher' },
  { sequence: [5, 9, 17, 33], choices: [49, 65, 67], answer: 65, explanation: 'patternDoubleMinusOne' },
  { sequence: [100, 90, 75, 55], choices: [25, 30, 35], answer: 30, explanation: 'patternGrowingSubtract' },
  { sequence: [1, 2, 6, 24], choices: [96, 120, 144], answer: 120, explanation: 'patternFactorial' },
  { sequence: [2, 6, 12, 20, 30], choices: [40, 42, 44], answer: 42, explanation: 'patternGrowingEvenSteps' },
  { sequence: [64, 32, 16, 8], choices: [2, 4, 6], answer: 4, explanation: 'patternHalves' },
  { sequence: [2, 5, 10, 17, 26], choices: [35, 37, 39], answer: 37, explanation: 'patternSquaresPlusOne' },
  { sequence: [1, 4, 10, 20, 35], choices: [49, 54, 56], answer: 56, explanation: 'patternGrowingSubtract' },
  { sequence: [7, 14, 28, 56], choices: [98, 112, 120], answer: 112, explanation: 'patternDoubleHigher' },
  { sequence: [4, 7, 13, 25], choices: [45, 49, 51], answer: 49, explanation: 'patternDoubleMinusOne' },
] as const;

type ShapeToken = { glyph: string; color: string };
type ShapePuzzle = { sequence: ShapeToken[]; choices: ShapeToken[]; answer: ShapeToken };

const shapeToken = (glyph: string, color: string): ShapeToken => ({ glyph, color });
const shapeColors = ['#D94C56', '#43845A', '#4D83C7', '#D49A35', '#9A68C7'];
const shapeGlyphs = ['●', '▲', '■', '◆', '★'];
const allShapeTokens = shapeGlyphs.flatMap((glyph) => shapeColors.map((color) => shapeToken(glyph, color)));
const shapePuzzles: ShapePuzzle[] = [
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('▲', '#43845A'), shapeToken('●', '#D94C56'), shapeToken('▲', '#43845A')], choices: [shapeToken('●', '#D94C56'), shapeToken('■', '#4D83C7'), shapeToken('◆', '#D49A35')], answer: shapeToken('●', '#D94C56') },
  { sequence: [shapeToken('■', '#4D83C7'), shapeToken('■', '#4D83C7'), shapeToken('●', '#D94C56'), shapeToken('■', '#4D83C7'), shapeToken('■', '#4D83C7')], choices: [shapeToken('▲', '#43845A'), shapeToken('●', '#D94C56'), shapeToken('★', '#9A68C7')], answer: shapeToken('●', '#D94C56') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('▲', '#4D83C7'), shapeToken('◆', '#43845A'), shapeToken('●', '#D94C56'), shapeToken('▲', '#4D83C7')], choices: [shapeToken('◆', '#43845A'), shapeToken('■', '#D49A35'), shapeToken('●', '#9A68C7')], answer: shapeToken('◆', '#43845A') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('●', '#4D83C7'), shapeToken('▲', '#D94C56'), shapeToken('▲', '#4D83C7'), shapeToken('■', '#D94C56')], choices: [shapeToken('■', '#4D83C7'), shapeToken('◆', '#43845A'), shapeToken('★', '#D49A35')], answer: shapeToken('■', '#4D83C7') },
  { sequence: [shapeToken('★', '#D49A35'), shapeToken('◆', '#9A68C7'), shapeToken('★', '#D49A35'), shapeToken('◆', '#9A68C7')], choices: [shapeToken('★', '#D49A35'), shapeToken('▲', '#43845A'), shapeToken('●', '#4D83C7')], answer: shapeToken('★', '#D49A35') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('▲', '#43845A'), shapeToken('■', '#4D83C7'), shapeToken('◆', '#9A68C7'), shapeToken('●', '#D94C56'), shapeToken('▲', '#43845A')], choices: [shapeToken('★', '#D49A35'), shapeToken('■', '#4D83C7'), shapeToken('◆', '#9A68C7')], answer: shapeToken('■', '#4D83C7') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('●', '#4D83C7'), shapeToken('●', '#D49A35'), shapeToken('●', '#D94C56')], choices: [shapeToken('●', '#4D83C7'), shapeToken('▲', '#43845A'), shapeToken('◆', '#9A68C7')], answer: shapeToken('●', '#4D83C7') },
  { sequence: [shapeToken('◆', '#4D83C7'), shapeToken('■', '#D94C56'), shapeToken('▲', '#43845A'), shapeToken('◆', '#4D83C7'), shapeToken('■', '#D94C56')], choices: [shapeToken('▲', '#43845A'), shapeToken('●', '#D49A35'), shapeToken('★', '#9A68C7')], answer: shapeToken('▲', '#43845A') },
  { sequence: [shapeToken('▲', '#43845A'), shapeToken('▲', '#4D83C7'), shapeToken('■', '#43845A'), shapeToken('■', '#4D83C7')], choices: [shapeToken('●', '#43845A'), shapeToken('▲', '#43845A'), shapeToken('■', '#43845A')], answer: shapeToken('●', '#43845A') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('▲', '#4D83C7'), shapeToken('■', '#43845A'), shapeToken('●', '#D94C56'), shapeToken('▲', '#4D83C7')], choices: [shapeToken('■', '#43845A'), shapeToken('◆', '#9A68C7'), shapeToken('★', '#D49A35')], answer: shapeToken('■', '#43845A') },
  { sequence: [shapeToken('◆', '#4D83C7'), shapeToken('●', '#D94C56'), shapeToken('◆', '#4D83C7'), shapeToken('●', '#D94C56')], choices: [shapeToken('◆', '#4D83C7'), shapeToken('▲', '#43845A'), shapeToken('■', '#D49A35')], answer: shapeToken('◆', '#4D83C7') },
  { sequence: [shapeToken('★', '#D49A35'), shapeToken('◆', '#9A68C7'), shapeToken('▲', '#43845A'), shapeToken('★', '#D49A35'), shapeToken('◆', '#9A68C7')], choices: [shapeToken('▲', '#43845A'), shapeToken('●', '#D94C56'), shapeToken('■', '#4D83C7')], answer: shapeToken('▲', '#43845A') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('▲', '#D94C56'), shapeToken('■', '#4D83C7'), shapeToken('●', '#D94C56'), shapeToken('▲', '#D94C56')], choices: [shapeToken('■', '#4D83C7'), shapeToken('◆', '#43845A'), shapeToken('★', '#9A68C7')], answer: shapeToken('■', '#4D83C7') },
  { sequence: [shapeToken('●', '#4D83C7'), shapeToken('▲', '#43845A'), shapeToken('■', '#D49A35'), shapeToken('◆', '#9A68C7')], choices: [shapeToken('●', '#4D83C7'), shapeToken('▲', '#D94C56'), shapeToken('★', '#D49A35')], answer: shapeToken('●', '#4D83C7') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('●', '#43845A'), shapeToken('▲', '#D94C56'), shapeToken('▲', '#43845A')], choices: [shapeToken('■', '#D94C56'), shapeToken('●', '#43845A'), shapeToken('◆', '#4D83C7')], answer: shapeToken('■', '#D94C56') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('▲', '#4D83C7'), shapeToken('■', '#43845A'), shapeToken('●', '#4D83C7'), shapeToken('▲', '#D94C56')], choices: [shapeToken('■', '#4D83C7'), shapeToken('◆', '#9A68C7'), shapeToken('★', '#D49A35')], answer: shapeToken('■', '#4D83C7') },
  { sequence: [shapeToken('●', '#D49A35'), shapeToken('■', '#D94C56'), shapeToken('●', '#4D83C7'), shapeToken('■', '#43845A'), shapeToken('●', '#9A68C7')], choices: [shapeToken('■', '#D49A35'), shapeToken('◆', '#4D83C7'), shapeToken('★', '#43845A')], answer: shapeToken('■', '#D49A35') },
  { sequence: [shapeToken('▲', '#43845A'), shapeToken('◆', '#4D83C7'), shapeToken('★', '#D49A35'), shapeToken('▲', '#43845A'), shapeToken('◆', '#4D83C7'), shapeToken('★', '#D49A35')], choices: [shapeToken('▲', '#43845A'), shapeToken('■', '#D94C56'), shapeToken('●', '#9A68C7')], answer: shapeToken('▲', '#43845A') },
  { sequence: [shapeToken('■', '#D94C56'), shapeToken('■', '#4D83C7'), shapeToken('◆', '#D94C56'), shapeToken('◆', '#4D83C7'), shapeToken('★', '#D94C56')], choices: [shapeToken('★', '#4D83C7'), shapeToken('●', '#43845A'), shapeToken('▲', '#9A68C7')], answer: shapeToken('★', '#4D83C7') },
  { sequence: [shapeToken('●', '#D94C56'), shapeToken('■', '#D94C56'), shapeToken('●', '#4D83C7'), shapeToken('■', '#4D83C7'), shapeToken('●', '#D49A35')], choices: [shapeToken('■', '#D49A35'), shapeToken('◆', '#43845A'), shapeToken('★', '#9A68C7')], answer: shapeToken('■', '#D49A35') },
];

type GameResult = { score: number; stars: number; dailyFinal: boolean; failed?: boolean; bonusAwarded?: boolean; newRecord?: boolean; levelUnlocked?: boolean };

export default function GameScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string; level?: string; levelId?: string }>();
  const { width } = useWindowDimensions();
  const { t } = useLanguage();
  const { progress, completeGame } = useProgress();
  const { playEffect } = useGameAudio();
  const requestedGame = params.type;
  const game: GameKind = requestedGame === 'pattern' || requestedGame === 'focus' || requestedGame === 'market' || requestedGame === 'shapes' || requestedGame === 'daily'
    ? requestedGame
    : 'memory';
  const levelNumber = Math.min(60, Math.max(1, Number.parseInt(params.level ?? '1', 10) || 1));
  const levelId = game === 'daily' ? undefined : params.levelId;
  const [dailyStep, setDailyStep] = useState(0);
  const [dailyScore, setDailyScore] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [gameInstance, setGameInstance] = useState(0);
  const activeGame = game === 'daily' ? dailyOrder[dailyStep] : game;
  const gameTitle = t[activeGame];
  const isWide = width >= 900;
  const today = getLocalDateKey();
  const dailySeed = getDateSeed(today);
  const challengeDuration = progress.gameMode === 'challenge' ? getChallengeDuration(activeGame, levelNumber) : 0;
  const [secondsRemaining, setSecondsRemaining] = useState(challengeDuration);

  useEffect(() => {
    if (result || challengeDuration === 0) return;

    let seconds = challengeDuration;
    const timer = setInterval(() => {
      seconds -= 1;
      setSecondsRemaining(seconds);
      if (seconds <= 0) {
        clearInterval(timer);
        playEffect('miss');
        setResult({ score: 0, stars: 0, dailyFinal: game !== 'daily', failed: true });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeGame, challengeDuration, game, gameInstance, playEffect, result]);

  const handleFinish = (score: number, stars: number) => {
    playEffect('complete');
    const timeBonus = progress.gameMode === 'challenge' ? Math.floor(secondsRemaining / 2) : 0;
    const finalScore = score + timeBonus;
    const newRecord = finalScore > (progress.bestScores[activeGame] ?? 0);
    const levelUnlocked = Boolean(levelId && !progress.completedLevelIds.includes(levelId) && levelNumber < 60);
    completeGame(activeGame, finalScore, stars, levelId);
    if (game === 'daily' && dailyStep < dailyOrder.length - 1) {
      setDailyScore((previous) => previous + finalScore);
      setResult({ score: finalScore, stars, dailyFinal: false, newRecord });
      return;
    }
    if (game === 'daily') {
      const bonusAwarded = !progress.dailyChallengeDates.includes(today);
      if (bonusAwarded) completeGame('daily', 50, 1, undefined, today);
      setResult({
        score: dailyScore + finalScore + (bonusAwarded ? 50 : 0),
        stars: stars + (bonusAwarded ? 1 : 0),
        dailyFinal: true,
        bonusAwarded,
        newRecord,
      });
      return;
    }
    setResult({ score: finalScore, stars, dailyFinal: true, newRecord, levelUnlocked });
  };

  const retryCurrentGame = () => {
    setSecondsRemaining(challengeDuration);
    setResult(null);
    setGameInstance((instance) => instance + 1);
  };

  const continueAfterResult = () => {
    if (game === 'daily' && !result?.dailyFinal) {
      const nextStep = dailyStep + 1;
      setSecondsRemaining(progress.gameMode === 'challenge' ? getChallengeDuration(dailyOrder[nextStep], levelNumber) : 0);
      setDailyStep(nextStep);
      setResult(null);
      return;
    }
    router.replace(levelId ? '/levels' : '/');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.content, isWide && styles.wideContent]}>
          <View style={styles.topRow}>
            <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <Text style={styles.brand}>{t.brand}</Text>
            <View style={styles.modePill}>
              <Text style={styles.modeText}>{progress.gameMode === 'relax' ? t.relaxed : t.challengeMode}</Text>
              {progress.gameMode === 'challenge' && !result && (
                <Text accessibilityLabel={`${t.timeLeft}: ${secondsRemaining}`} style={styles.timerText}>
                  ◷ {secondsRemaining}s
                </Text>
              )}
            </View>
          </View>

          <View style={styles.heading}>
            <Text style={styles.eyebrow}>
              {game === 'daily' ? `${t.dailyStep} ${dailyStep + 1}/3` : levelId ? `${t.levelWord} ${levelNumber}` : t.gameInstructions}
            </Text>
            <Text style={styles.title}>{result ? result.failed ? t.timeUp : t.finish : gameTitle}</Text>
            {!result && <Text style={styles.subtitle}>{game === 'daily' ? t.dailyDescription : t.gameInstructions}</Text>}
          </View>

          {result ? (
            <View style={styles.resultCard}>
              <ResultCelebration failed={Boolean(result.failed)} stars={result.stars} />
              <Text style={styles.resultTitle}>
                {result.failed
                  ? t.timeUp
                  : result.dailyFinal && game === 'daily'
                    ? result.bonusAwarded ? t.dailyBonus : t.dailyAlreadyComplete
                    : t.earned}
              </Text>
              <AnimatedScore score={result.score} pointsWord={t.pointsWord} />
              {result.stars > 0 && <AnimatedStars count={result.stars} label={t.starsWord} />}
              {result.newRecord && !result.failed && <AnimatedNotice icon="🏆" message={t.newRecord} style={styles.recordCelebration} />}
              {result.levelUnlocked && !result.failed && <AnimatedNotice icon="🔓" message={t.levelUnlocked} style={styles.levelUnlockCelebration} />}
              <Pressable onPress={result.failed ? retryCurrentGame : continueAfterResult} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>
                  {result.failed ? t.retry : game === 'daily' && !result.dailyFinal ? t.continueDaily : levelId ? t.backToLevels : t.returnHome}  →
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.gameCard}>
              {activeGame === 'memory' && <MemoryGame key={`${gameInstance}-${activeGame}-${dailySeed}`} levelNumber={levelNumber} seed={game === 'daily' ? dailySeed : undefined} onFinish={handleFinish} t={t} />}
              {activeGame === 'pattern' && <PatternGame key={`${gameInstance}-${activeGame}-${dailySeed}`} levelNumber={levelNumber} seed={game === 'daily' ? dailySeed : undefined} onFinish={handleFinish} t={t} />}
              {activeGame === 'focus' && <FocusGame key={`${gameInstance}-${activeGame}-${dailySeed}`} levelNumber={levelNumber} seed={game === 'daily' ? dailySeed : undefined} onFinish={handleFinish} t={t} />}
              {activeGame === 'market' && <MarketGame key={`${gameInstance}-${activeGame}`} levelNumber={levelNumber} onFinish={handleFinish} t={t} />}
              {activeGame === 'shapes' && <ShapeGame key={`${gameInstance}-${activeGame}-${dailySeed}`} levelNumber={levelNumber} seed={game === 'daily' ? dailySeed : undefined} onFinish={handleFinish} t={t} />}
            </View>
          )}

          {game === 'daily' && <DailyProgress step={dailyStep} t={t} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ResultCelebration({ failed, stars }: { failed: boolean; stars: number }) {
  const styles = useThemedStyles(createStyles);
  const [scale] = useState(() => new Animated.Value(0.7));

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 9 }).start();
  }, [scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Text style={styles.resultPlant}>{failed ? '⏱' : stars >= 3 ? '🌟' : '🌷'}</Text>
    </Animated.View>
  );
}

function AnimatedScore({ score, pointsWord }: { score: number; pointsWord: string }) {
  const styles = useThemedStyles(createStyles);
  const [value] = useState(() => new Animated.Value(0));
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const listenerId = value.addListener(({ value: currentValue }) => setDisplayScore(Math.round(currentValue)));
    value.setValue(0);
    const animation = Animated.timing(value, { toValue: score, duration: 700, useNativeDriver: false });
    animation.start();
    return () => {
      animation.stop();
      value.removeListener(listenerId);
    };
  }, [score, value]);

  return <Text style={styles.resultScore}>+{displayScore} {pointsWord}</Text>;
}

function AnimatedStars({ count, label }: { count: number; label: string }) {
  const styles = useThemedStyles(createStyles);
  const [scale] = useState(() => new Animated.Value(0.6));

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 10 }).start();
  }, [scale]);

  return (
    <Animated.Text style={[styles.resultStars, { transform: [{ scale }] }]}>
      {'★'.repeat(count)}  +{count} {label}
    </Animated.Text>
  );
}

function AnimatedNotice({ icon, message, style }: { icon: string; message: string; style: object }) {
  const [scale] = useState(() => new Animated.Value(0.8));
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 15, bounciness: 8 }).start();
  }, [scale]);
  return <Animated.Text style={[style, { transform: [{ scale }] }]}>{icon}  {message}</Animated.Text>;
}

function MemoryGame({ onFinish, t, levelNumber, seed }: { onFinish: (score: number, stars: number) => void; t: (typeof import('../locales/translations').translations)['en']; levelNumber: number; seed?: number }) {
  const styles = useThemedStyles(createStyles);
  const { playEffect } = useGameAudio();
  const pairCount = getMemoryPairCount(levelNumber);
  const symbols = memoryDeck.slice(0, pairCount);
  const [cards, setCards] = useState(() => shuffle([...symbols, ...symbols], seed));
  const [openCards, setOpenCards] = useState<number[]>([]);
  const [matchedCards, setMatchedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);

  const restart = () => {
    playEffect('tap');
    setCards(shuffle([...symbols, ...symbols]));
    setOpenCards([]);
    setMatchedCards([]);
    setMoves(0);
    setHintsUsed(0);
    setBusy(false);
  };

  const showHint = () => {
    if (busy || matchedCards.length === cards.length) return;
    playEffect('tap');
    const firstIndex = cards.findIndex((card, index) => !matchedCards.includes(index) && !openCards.includes(index));
    const matchingIndex = cards.findIndex((card, index) => index !== firstIndex && card === cards[firstIndex] && !matchedCards.includes(index));
    if (firstIndex < 0 || matchingIndex < 0) return;
    setOpenCards([firstIndex, matchingIndex]);
    setBusy(true);
    setHintsUsed((count) => count + 1);
    setTimeout(() => {
      setOpenCards([]);
      setBusy(false);
    }, 1000);
  };

  const revealCard = (index: number) => {
    if (busy || matchedCards.includes(index) || openCards.includes(index)) return;
    playEffect('tap');
    if (openCards.length === 0) {
      setOpenCards([index]);
      return;
    }

    const firstIndex = openCards[0];
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    setOpenCards([firstIndex, index]);
    setBusy(true);

    if (cards[firstIndex] === cards[index]) {
      playEffect('match');
      const nextMatched = [...matchedCards, firstIndex, index];
      setMatchedCards(nextMatched);
      if (nextMatched.length === cards.length) {
        const score = Math.max(50, pairCount * 35 - Math.max(0, nextMoves - pairCount) * 7 - hintsUsed * 10);
        const stars = hintsUsed === 0 && nextMoves <= pairCount + 1
          ? 3
          : nextMoves <= pairCount * 2 + 1 ? 2 : 1;
        setTimeout(() => onFinish(score, stars), 550);
      }
    }

    if (cards[firstIndex] !== cards[index]) playEffect('miss');

    setTimeout(() => {
      setOpenCards([]);
      setBusy(false);
    }, cards[firstIndex] === cards[index] ? 420 : 900);
  };

  return (
    <>
      <View style={styles.statsRow}>
        <StatPill label={t.moves} value={String(moves)} />
        <StatPill label={t.pairsFound} value={`${matchedCards.length / 2}/${pairCount}`} />
      </View>
      <Text style={styles.instruction}>{t.findPairs}</Text>
        <View style={styles.memoryGrid}>
        {cards.map((card, index) => {
          const revealed = openCards.includes(index) || matchedCards.includes(index);
          return (
            <Pressable
              accessibilityLabel={revealed ? card : t.levelWord}
              accessibilityRole="button"
              key={`${card}-${index}`}
              onPress={() => revealCard(index)}
              style={[styles.memoryTile, revealed && styles.memoryTileRevealed]}
            >
              <BotanicalIllustration
                kind={revealed ? card : 'leaf'}
                size={revealed ? 58 : 38}
                showBackdrop={!revealed}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.gameActions}>
        <Pressable accessibilityRole="button" onPress={showHint} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>✦  {t.hint}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={restart} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>↻  {t.restart}</Text>
        </Pressable>
      </View>
    </>
  );
}

function PatternGame({ onFinish, t, levelNumber, seed }: { onFinish: (score: number, stars: number) => void; t: (typeof import('../locales/translations').translations)['en']; levelNumber: number; seed?: number }) {
  const styles = useThemedStyles(createStyles);
  const { playEffect } = useGameAudio();
  const puzzleIndex = seed === undefined
    ? levelNumber <= 40 ? (levelNumber - 1) % 15 : 15 + ((levelNumber - 41) % 15)
    : seed % patternPuzzles.length;
  const puzzle = patternPuzzles[puzzleIndex];
  const [answer, setAnswer] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [wrongAnswers, setWrongAnswers] = useState(0);

  const chooseAnswer = (choice: number) => {
    setAnswer(choice);
    if (choice === puzzle.answer) {
      playEffect('match');
      setMessage(t.correct);
    } else {
      playEffect('miss');
      setMessage(t.notQuite);
      setWrongAnswers((count) => count + 1);
      return;
    }
  };

  return (
    <>
      <Text style={styles.instruction}>{t.patternQuestion}</Text>
      <View style={styles.sequenceRow}>
        {[...puzzle.sequence, '?'].map((number, index) => (
          <View key={`${number}-${index}`} style={[styles.sequenceCell, number === '?' && styles.sequenceUnknown]}>
            <Text style={[styles.sequenceText, number === '?' && styles.sequenceUnknownText]}>{number}</Text>
          </View>
        ))}
      </View>
      <View style={styles.answerList}>
        {puzzle.choices.map((choice) => (
          <Pressable
            key={choice}
            onPress={() => chooseAnswer(choice)}
            style={[styles.answerButton, answer === choice && (choice === puzzle.answer ? styles.answerCorrect : styles.answerWrong)]}
          >
            <Text style={styles.answerText}>{choice}</Text>
          </Pressable>
        ))}
      </View>
      {message !== '' && <Text style={styles.feedback}>{message}</Text>}
      {answer === puzzle.answer && (
        <>
          <Text style={styles.explanation}>{t[puzzle.explanation]}</Text>
          <Pressable onPress={() => onFinish(Math.max(50, 100 - wrongAnswers * 15), wrongAnswers === 0 ? 3 : wrongAnswers < 3 ? 2 : 1)} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{t.finish}  →</Text>
          </Pressable>
        </>
      )}
    </>
  );
}

function MarketGame({ onFinish, t, levelNumber }: { onFinish: (score: number, stars: number) => void; t: (typeof import('../locales/translations').translations)['en']; levelNumber: number }) {
  const styles = useThemedStyles(createStyles);
  const { playEffect } = useGameAudio();
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const challenge = createMarketChallenge(levelNumber, t);

  const chooseAnswer = (choice: number) => {
    setSelectedAnswer(choice);
    if (choice !== challenge.answer) {
      playEffect('miss');
      setWrongAnswers((count) => count + 1);
      return;
    }
    playEffect('match');
  };

  const isCorrect = selectedAnswer === challenge.answer;

  return (
    <>
      <Text style={styles.instruction}>{t.marketQuestion}</Text>
      <View style={styles.marketIllustration}><Text style={styles.marketIllustrationText}>🪙  🧺  🌷</Text></View>
      <Text style={styles.marketPrompt}>{challenge.question}</Text>
      <View style={styles.answerList}>
        {challenge.choices.map((choice) => (
          <Pressable
            key={choice}
            onPress={() => chooseAnswer(choice)}
            style={[styles.answerButton, selectedAnswer === choice && (isCorrect ? styles.answerCorrect : styles.answerWrong)]}
          >
            <Text style={styles.answerText}>{choice}</Text>
          </Pressable>
        ))}
      </View>
      {selectedAnswer !== null && (
        <Text style={isCorrect ? styles.feedback : styles.wrongFeedback}>
          {isCorrect ? `${t.correct} ${challenge.explanation}` : t.notQuite}
        </Text>
      )}
      {isCorrect && (
        <Pressable onPress={() => onFinish(Math.max(50, 110 - wrongAnswers * 15), wrongAnswers === 0 ? 3 : wrongAnswers < 2 ? 2 : 1)} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>{t.finish}  →</Text>
        </Pressable>
      )}
    </>
  );
}

function ShapeGame({ onFinish, t, levelNumber, seed }: { onFinish: (score: number, stars: number) => void; t: (typeof import('../locales/translations').translations)['en']; levelNumber: number; seed?: number }) {
  const styles = useThemedStyles(createStyles);
  const { playEffect } = useGameAudio();
  const puzzleIndex = seed === undefined
    ? levelNumber <= 40 ? (levelNumber - 1) % 10 : 10 + ((levelNumber - 41) % 10)
    : seed % shapePuzzles.length;
  const puzzle = shapePuzzles[puzzleIndex];
  const [choices] = useState(() => createShapeChoices(puzzle, levelNumber));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const isCorrect = selectedIndex !== null && sameShape(choices[selectedIndex], puzzle.answer);

  return (
    <>
      <Text style={styles.instruction}>{t.shapeQuestion}</Text>
      <View style={styles.shapeSequence}>
        {puzzle.sequence.map((token, index) => (
          <View key={`${token.glyph}-${token.color}-${index}`} style={styles.shapeCell}>
            <Text style={[styles.shapeSymbol, { color: token.color }]}>{token.glyph}</Text>
          </View>
        ))}
        <View style={[styles.shapeCell, styles.shapeQuestionCell]}><Text style={styles.shapeQuestionMark}>?</Text></View>
      </View>
      <View style={styles.shapeChoices}>
        {choices.map((token, index) => (
          <Pressable
            accessibilityRole="button"
            key={`${token.glyph}-${token.color}-${index}`}
            onPress={() => {
              setSelectedIndex(index);
              if (sameShape(token, puzzle.answer)) playEffect('match');
              else {
                playEffect('miss');
                setWrongAnswers((count) => count + 1);
              }
            }}
            style={[styles.shapeChoice, selectedIndex === index && (isCorrect ? styles.answerCorrect : styles.answerWrong)]}
          >
            <Text style={[styles.shapeChoiceSymbol, { color: token.color }]}>{token.glyph}</Text>
          </Pressable>
        ))}
      </View>
      {selectedIndex !== null && (
        <Text style={isCorrect ? styles.feedback : styles.wrongFeedback}>{isCorrect ? t.correct : t.notQuite}</Text>
      )}
      {isCorrect && (
        <Pressable onPress={() => onFinish(Math.max(50, 110 - wrongAnswers * 15), wrongAnswers === 0 ? 3 : wrongAnswers < 2 ? 2 : 1)} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>{t.finish}  →</Text>
        </Pressable>
      )}
    </>
  );
}

function createMarketChallenge(levelNumber: number, t: (typeof import('../locales/translations').translations)['en']) {
  const itemNames = [t.marketSeeds, t.marketFlowers, t.marketPots, t.marketWateringCans];
  let answer: number;
  let question: string;
  let explanation: string;

  if (levelNumber <= 10) {
    const quantity = 2 + ((levelNumber - 1) % 4);
    const price = 2 + ((levelNumber - 1) % 5);
    const item = itemNames[(levelNumber - 1) % itemNames.length];
    answer = quantity * price;
    question = formatMessage(t.marketMultiplyQuestion, { quantity, item, price });
    explanation = formatMessage(t.marketAnswer, { first: quantity, second: price, answer });
  } else if (levelNumber <= 20) {
    const quantity = 4 + ((levelNumber - 11) % 5);
    const price = 6 + ((levelNumber - 11) % 7);
    const item = itemNames[(levelNumber - 11) % itemNames.length];
    answer = quantity * price;
    question = formatMessage(t.marketMultiplyQuestion, { quantity, item, price });
    explanation = formatMessage(t.marketAnswer, { first: quantity, second: price, answer });
  } else if (levelNumber <= 30) {
    const firstQuantity = 2 + ((levelNumber - 21) % 4);
    const firstPrice = 3 + ((levelNumber - 21) % 6);
    const secondQuantity = 3 + ((levelNumber - 21) % 3);
    const secondPrice = 4 + ((levelNumber - 21) % 7);
    answer = firstQuantity * firstPrice + secondQuantity * secondPrice;
    question = formatMessage(t.marketBasketQuestion, {
      firstQuantity,
      firstPrice,
      firstItem: itemNames[(levelNumber - 21) % itemNames.length],
      secondQuantity,
      secondPrice,
      secondItem: itemNames[(levelNumber - 18) % itemNames.length],
    });
    explanation = formatMessage(t.marketBasketAnswer, { firstQuantity, firstPrice, secondQuantity, secondPrice, answer });
  } else if (levelNumber <= 40) {
    const quantity = 5 + ((levelNumber - 31) % 5);
    const price = 5 + ((levelNumber - 31) % 8);
    const item = itemNames[(levelNumber - 31) % itemNames.length];
    const total = quantity * price;
    const paid = Math.ceil(total / 10) * 10 + (total % 10 === 0 ? 10 : 0);
    answer = paid - total;
    question = formatMessage(t.marketChangeQuestion, { quantity, item, price, paid });
    explanation = formatMessage(t.marketChangeAnswer, { paid, quantity, price, answer });
  } else if (levelNumber <= 50) {
    const firstQuantity = 3 + ((levelNumber - 41) % 4);
    const firstPrice = 5 + ((levelNumber - 41) % 8);
    const secondQuantity = 2 + ((levelNumber - 41) % 5);
    const secondPrice = 7 + ((levelNumber - 41) % 6);
    const thirdQuantity = 1 + ((levelNumber - 41) % 3);
    const thirdPrice = 8 + ((levelNumber - 41) % 7);
    answer = firstQuantity * firstPrice + secondQuantity * secondPrice + thirdQuantity * thirdPrice;
    question = formatMessage(t.marketThreeItemsQuestion, {
      firstQuantity,
      firstItem: itemNames[(levelNumber - 41) % itemNames.length],
      firstPrice,
      secondQuantity,
      secondItem: itemNames[(levelNumber - 39) % itemNames.length],
      secondPrice,
      thirdQuantity,
      thirdItem: itemNames[(levelNumber - 37) % itemNames.length],
      thirdPrice,
    });
    explanation = formatMessage(t.marketThreeItemsAnswer, { firstQuantity, firstPrice, secondQuantity, secondPrice, thirdQuantity, thirdPrice, answer });
  } else {
    const quantity = 5 + ((levelNumber - 51) % 6);
    const price = 8 + ((levelNumber - 51) % 7) * 4;
    const total = quantity * price;
    const discount = total / 4;
    answer = total - discount;
    const item = itemNames[(levelNumber - 51) % itemNames.length];
    question = formatMessage(t.marketDiscountQuestion, { quantity, item, price, total });
    explanation = formatMessage(t.marketDiscountAnswer, { total, discount, answer });
  }

  return { answer, question, explanation, choices: createNumberChoices(answer) };
}

function createNumberChoices(answer: number) {
  const choices = new Set([answer]);
  for (const offset of [2, 3, 5, 7, 10, 12, 15]) {
    choices.add(answer + offset);
    if (answer - offset > 0) choices.add(answer - offset);
    if (choices.size >= 3) break;
  }
  return shuffle([...choices].slice(0, 3));
}

function formatMessage(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => String(values[key] ?? ''));
}

function sameShape(first: ShapeToken, second: ShapeToken) {
  return first.glyph === second.glyph && first.color === second.color;
}

function createShapeChoices(puzzle: ShapePuzzle, levelNumber: number) {
  const targetCount = Math.min(6, 3 + Math.floor((levelNumber - 1) / 10));
  const choices = [...puzzle.choices];
  for (const token of allShapeTokens) {
    if (choices.length >= targetCount) break;
    if (choices.some((choice) => sameShape(choice, token))) continue;
    choices.push(token);
  }
  return shuffle(choices);
}

function FocusGame({ onFinish, t, levelNumber, seed }: { onFinish: (score: number, stars: number) => void; t: (typeof import('../locales/translations').translations)['en']; levelNumber: number; seed?: number }) {
  const styles = useThemedStyles(createStyles);
  const { playEffect } = useGameAudio();
  const itemCount = getFocusItemCount(levelNumber);
  const targetCount = levelNumber >= 51 ? 2 : 1;
  const [differentBugs] = useState(() => shuffle(Array.from({ length: itemCount }, (_, index) => index), seed).slice(0, targetCount));
  const [foundBugs, setFoundBugs] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [wrongTaps, setWrongTaps] = useState(0);

  return (
    <>
      <Text style={styles.instruction}>{targetCount === 2 ? t.focusFindTwo : t.focusQuestion}</Text>
      <View style={styles.focusGrid}>
        {Array.from({ length: itemCount }, (_, index) => (
          <Pressable
            key={index}
            onPress={() => {
              if (foundBugs.includes(index)) return;
              if (differentBugs.includes(index)) {
                playEffect('match');
                const nextFoundBugs = [...foundBugs, index];
                setFoundBugs(nextFoundBugs);
                if (nextFoundBugs.length === targetCount) {
                  onFinish(Math.max(50, 110 - wrongTaps * 10), wrongTaps === 0 ? 3 : wrongTaps < 3 ? 2 : 1);
                } else {
                  setMessage(t.focusOneFound);
                }
              } else {
                playEffect('miss');
                setWrongTaps((count) => count + 1);
                setMessage(t.notQuite);
              }
            }}
            style={styles.bugTile}
          >
            <BotanicalIllustration
              kind={differentBugs.includes(index) ? 'bugAlt' : 'ladybug'}
              size={48}
              showBackdrop={false}
            />
          </Pressable>
        ))}
      </View>
      {message !== '' && <Text style={styles.feedback}>{message}</Text>}
    </>
  );
}

function DailyProgress({ step, t }: { step: number; t: (typeof import('../locales/translations').translations)['en'] }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.dailySteps}>
      {dailyOrder.map((game, index) => (
        <View key={game} style={[styles.dailyStep, index <= step && styles.dailyStepActive]}>
          <Text style={[styles.dailyStepText, index <= step && styles.dailyStepTextActive]}>{index + 1}</Text>
        </View>
      ))}
      <Text style={styles.dailyStepLabel}>{t.dailyStep}</Text>
    </View>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.statPill}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function shuffle<T>(items: T[], seed?: number) {
  const shuffledItems = [...items];
  let randomState = seed;
  const nextRandom = () => {
    if (randomState === undefined) return Math.random();
    randomState = (randomState * 1664525 + 1013904223) % 4294967296;
    return randomState / 4294967296;
  };
  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(nextRandom() * (index + 1));
    [shuffledItems[index], shuffledItems[swapIndex]] = [shuffledItems[swapIndex], shuffledItems[index]];
  }
  return shuffledItems;
}

function getDateSeed(dateKey: string) {
  return Number(dateKey.replaceAll('-', ''));
}

function getLocalDateKey() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function getMemoryPairCount(levelNumber: number) {
  return Math.min(14, 4 + Math.floor((levelNumber - 1) / 4));
}

function getFocusItemCount(levelNumber: number) {
  return Math.min(44, 16 + Math.floor((levelNumber - 1) / 5) * 4);
}

function getChallengeDuration(game: GameKind, levelNumber: number) {
  if (game === 'memory') return Math.max(50, 100 - getMemoryPairCount(levelNumber) * 5);
  if (game === 'pattern') return Math.max(16, 42 - Math.floor((levelNumber - 1) / 5) * 4);
  return Math.max(14, 32 - Math.floor((levelNumber - 1) / 5) * 3);
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory },
  scrollContent: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  wideContent: { maxWidth: 680 },
  topRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.control },
  backIcon: { color: colors.forest, fontSize: 31, lineHeight: 34, marginTop: -4 },
  brand: { color: colors.forest, fontSize: 14, letterSpacing: 2, fontWeight: '900' },
  modePill: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.cardSoft },
  modeText: { color: colors.muted, fontSize: 9, fontWeight: '800' },
  timerText: { color: colors.forest, fontSize: 11, fontWeight: '900', marginTop: 3, textAlign: 'center' },
  heading: { alignItems: 'center', marginTop: 18, marginBottom: 17 },
  eyebrow: { color: colors.sage, fontSize: 10, fontWeight: '900', letterSpacing: 1.1, textTransform: 'uppercase' },
  title: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 6, textAlign: 'center' },
  gameCard: { padding: 19, borderRadius: radius.large, borderWidth: 1, borderColor: '#ECE6DA', backgroundColor: colors.paper },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  statPill: { flex: 1, minHeight: 58, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardSoft },
  statLabel: { color: colors.muted, fontSize: 9, fontWeight: '700' },
  statValue: { color: colors.ink, fontSize: 19, fontWeight: '800', marginTop: 2 },
  instruction: { color: colors.ink, fontSize: 14, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  memoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  memoryTile: { width: '22%', aspectRatio: 0.95, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.line },
  memoryTileRevealed: { backgroundColor: colors.peachSoft, borderColor: '#E8D6B9' },
  memoryTileText: { color: colors.forest, fontSize: 29, fontWeight: '800' },
  gameActions: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  secondaryButton: { alignSelf: 'center', marginTop: 17, paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: '#EDF0E8' },
  secondaryButtonText: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  sequenceRow: { flexDirection: 'row', justifyContent: 'center', gap: 7, marginVertical: 8 },
  marketIllustration: { alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  marketIllustrationText: { fontSize: 37 },
  marketPrompt: { color: colors.ink, fontSize: 14, lineHeight: 22, fontWeight: '700', textAlign: 'center', marginBottom: 10 },
  wrongFeedback: { color: '#B64940', fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 14 },
  shapeSequence: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7, marginVertical: 12 },
  shapeCell: { width: 43, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.line },
  shapeQuestionCell: { backgroundColor: colors.forest },
  shapeSymbol: { fontSize: 31, fontWeight: '900', lineHeight: 37 },
  shapeQuestionMark: { color: colors.white, fontSize: 25, fontWeight: '900' },
  shapeChoices: { maxWidth: 245, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 13, marginTop: 14 },
  shapeChoice: { width: 70, height: 70, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardSoft, borderWidth: 1, borderColor: colors.line },
  shapeChoiceSymbol: { fontSize: 45, fontWeight: '900', lineHeight: 52 },
  sequenceCell: { width: 42, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  sequenceUnknown: { backgroundColor: colors.forest },
  sequenceText: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  sequenceUnknownText: { color: '#F0D994' },
  answerList: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 15 },
  answerButton: { width: 78, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardSoft, borderWidth: 1, borderColor: colors.line },
  answerCorrect: { backgroundColor: '#DCE9D9', borderColor: colors.sage },
  answerWrong: { backgroundColor: colors.peachSoft, borderColor: colors.rose },
  answerText: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  feedback: { color: colors.forestLight, fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 14 },
  explanation: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', marginTop: 8 },
  primaryButton: { minHeight: 48, paddingHorizontal: 18, marginTop: 17, borderRadius: radius.pill, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  primaryButtonText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  focusGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  bugTile: { width: '22%', aspectRatio: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldSoft },
  bugEmoji: { fontSize: 28 },
  resultCard: { padding: 28, alignItems: 'center', borderRadius: radius.large, backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.line },
  resultPlant: { fontSize: 54, marginBottom: 8 },
  resultTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  resultScore: { color: colors.forest, fontSize: 26, fontWeight: '900', marginTop: 8 },
  resultStars: { color: colors.gold, fontSize: 13, fontWeight: '800', marginTop: 6 },
  recordCelebration: { color: colors.forest, backgroundColor: colors.goldSoft, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, fontSize: 12, fontWeight: '900', textAlign: 'center', marginTop: 11, overflow: 'hidden' },
  levelUnlockCelebration: { color: colors.forest, backgroundColor: colors.cardSoft, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, fontSize: 12, fontWeight: '900', textAlign: 'center', marginTop: 8, overflow: 'hidden' },
  dailySteps: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18 },
  dailyStep: { width: 25, height: 25, borderRadius: 13, backgroundColor: '#E7E3D7', alignItems: 'center', justifyContent: 'center' },
  dailyStepActive: { backgroundColor: colors.forest },
  dailyStepText: { color: colors.muted, fontSize: 10, fontWeight: '800' },
  dailyStepTextActive: { color: colors.white },
  dailyStepLabel: { color: colors.muted, fontSize: 10, marginLeft: 6 },
});
