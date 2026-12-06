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
import { DailyRewardClaim, GameKind, PlayerProgress } from '../storage/progress';
import { DAILY_REWARD_XP, formatRewardCountdown, getDailyRewardStatus } from '../storage/dailyRewards';
import { NavigationKey, Sidebar, MobileDrawer, Texts } from './HomeScreen';
import BotanicalIllustration, { IllustrationKind } from './art/BotanicalIllustration';

const gardenPlants: { id: string; cost: number; art: IllustrationKind }[] = [
  { id: '🌷', cost: 0, art: 'flower' },
  { id: '🌻', cost: 100, art: 'daily' },
  { id: '💜', cost: 250, art: 'crystal' },
  { id: '🌼', cost: 400, art: 'flower' },
];

const gardenDecorations = [
  { id: 'stone-path', icon: '🪨', cost: 120 },
  { id: 'lantern', icon: '🏮', cost: 240 },
  { id: 'birdbath', icon: '⛲', cost: 360 },
];

const gameCards: { id: GameKind; art: IllustrationKind; titleKey: GameKind; symbol?: string }[] = [
  { id: 'memory', art: 'memory', titleKey: 'memory' },
  { id: 'pattern', art: 'pattern', titleKey: 'pattern' },
  { id: 'focus', art: 'focus', titleKey: 'focus' },
  { id: 'market', art: 'daily', titleKey: 'market', symbol: '🧺' },
  { id: 'shapes', art: 'pattern', titleKey: 'shapes', symbol: '🔺' },
  { id: 'daily', art: 'daily', titleKey: 'daily' },
];

export default function UtilityScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const params = useLocalSearchParams<{ section?: string }>();
  const { width } = useWindowDimensions();
  const { language, setLanguage, t } = useLanguage();
  const { progress, updateSettings, unlockPlant, unlockDecoration, resetProgress, claimDailyReward, reopenOnboarding } = useProgress();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [now, setNow] = useState(0);
  const section = params.section ?? 'games';
  const isWide = width >= 900;
  const activeKey = isNavigationKey(section) ? section : 'games';

  useEffect(() => {
    if (section !== 'dailyRewards') return;
    const firstTick = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(firstTick);
      clearInterval(timer);
    };
  }, [section]);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 2800);
  };

  const navigate = (key: NavigationKey) => {
    setDrawerOpen(false);
    if (key === 'home') {
      router.replace('/');
    } else if (key === 'levels') {
      router.push('/levels');
    } else if (key === 'dailyMind') {
      openGame('daily');
    } else {
      router.push({ pathname: '/[section]', params: { section: key } });
    }
  };

  const openGame = (game: GameKind) => {
    router.push({ pathname: '/game/[type]', params: { type: game } });
  };

  const renderContent = () => {
    switch (section) {
      case 'games':
        return (
          <>
            <PageHeading title={t.gamesTitle} subtitle={t.gameInstructions} />
            <View style={styles.gameList}>
              {gameCards.map((game) => (
                <Pressable key={game.id} onPress={() => openGame(game.id)} style={styles.gameCard}>
                  {game.symbol ? <Text style={styles.gameSymbol}>{game.symbol}</Text> : <BotanicalIllustration kind={game.art} size={72} />}
                  <Text style={styles.gameTitle}>{t[game.titleKey]}</Text>
                  <Text style={styles.gameArrow}>→</Text>
                </Pressable>
              ))}
            </View>
          </>
        );
      case 'dailyRewards':
        return <DailyRewardsPage now={now} onClaim={claimDailyReward} progress={progress} t={t} />;
      case 'garden':
        return (
          <>
            <PageHeading title={t.garden} subtitle={t.gardenNote} />
            <View style={styles.gardenHero}>
              <BotanicalIllustration kind="garden" size={128} />
              <Text style={styles.gardenBalance}>{progress.xp} XP</Text>
              <View style={styles.gardenCollection}>
                {gardenPlants.filter((plant) => progress.ownedPlants.includes(plant.id)).map((plant) => (
                  <Text key={plant.id} style={styles.gardenCollectionIcon}>{plant.id}</Text>
                ))}
                {gardenDecorations.filter((decoration) => progress.ownedDecorations.includes(decoration.id)).map((decoration) => (
                  <Text key={decoration.id} style={styles.gardenCollectionIcon}>{decoration.icon}</Text>
                ))}
              </View>
            </View>
            <Text style={styles.sectionTitle}>{t.plantsTitle}</Text>
            <View style={styles.plantGrid}>
              {gardenPlants.map((plant) => {
                const owned = progress.ownedPlants.includes(plant.id);
                return (
                  <View key={plant.id} style={styles.plantCard}>
                    <BotanicalIllustration kind={plant.art} size={58} />
                    <Text style={styles.plantCost}>{owned ? t.owned : `${plant.cost} XP`}</Text>
                    <Pressable
                      disabled={owned}
                      onPress={() => {
                        const success = unlockPlant(plant.id, plant.cost);
                        showNotice(success ? t.unlockedPlant : t.notEnoughPoints);
                      }}
                      style={[styles.smallAction, owned && styles.disabledAction]}
                    >
                      <Text style={styles.smallActionText}>{owned ? '✓' : t.unlock}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
            <Text style={styles.sectionTitle}>{t.decorationsTitle}</Text>
            <Text style={styles.gardenNoteText}>{t.decorationsDescription}</Text>
            <View style={styles.plantGrid}>
              {gardenDecorations.map((decoration) => {
                const owned = progress.ownedDecorations.includes(decoration.id);
                return (
                  <View key={decoration.id} style={styles.plantCard}>
                    <Text style={styles.decorationIcon}>{decoration.icon}</Text>
                    <Text style={styles.plantCost}>{owned ? t.owned : `${decoration.cost} XP`}</Text>
                    <Pressable
                      accessibilityRole="button"
                      disabled={owned}
                      onPress={() => {
                        const success = unlockDecoration(decoration.id, decoration.cost);
                        showNotice(success ? t.unlockedPlant : t.notEnoughPoints);
                      }}
                      style={[styles.smallAction, owned && styles.disabledAction]}
                    >
                      <Text style={styles.smallActionText}>{owned ? '✓' : t.unlock}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </>
        );
      case 'statistics':
        return (
          <>
            <PageHeading title={t.statistics} subtitle={t.latest} />
            <View style={styles.statsGrid}>
              <MetricCard icon="🌱" label={t.levelsCompleted} value={progress.completedLevels} />
              <MetricCard icon="✦" label={t.pointsTitle} value={progress.xp} />
              <MetricCard icon="⭐" label={t.stars} value={progress.stars} />
              <MetricCard icon="☼" label={t.dailyCompleted} value={progress.dailyChallenges} />
            </View>
            <Text style={styles.sectionTitle}>{t.bestScores}</Text>
            <View style={styles.scoreList}>
              {gameCards.map((game) => (
                <View key={game.id} style={styles.scoreRow}>
                  <BotanicalIllustration kind={game.art} size={34} />
                  <Text style={styles.scoreName}>{t[game.titleKey]}</Text>
                  <Text style={styles.scoreValue}>{progress.bestScores[game.id] ?? 0}</Text>
                </View>
              ))}
            </View>
          </>
        );
      case 'profile':
        return (
          <>
            <PageHeading title={t.profile} subtitle={t.guestProfile} />
            <View style={styles.profileCard}>
              <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>🌿</Text></View>
              <Text style={styles.profileName}>{t.guestName}</Text>
              <Text style={styles.profileLevel}>{t.level}</Text>
              <View style={styles.profileStats}>
                <MetricCard icon="✦" label={t.xp} value={progress.xp} />
                <MetricCard icon="⭐" label={t.stars} value={progress.stars} />
              </View>
            </View>
          </>
        );
      case 'settings':
        return (
          <>
            <PageHeading title={t.settings} subtitle={t.preferences} />
            <View style={styles.settingsCard}>
              <Text style={styles.sectionTitle}>{t.language}</Text>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>English</Text>
                <ChoiceButton active={language === 'en'} onPress={() => setLanguage('en')} />
              </View>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Shqip</Text>
                <ChoiceButton active={language === 'sq'} onPress={() => setLanguage('sq')} />
              </View>
              <View style={styles.settingDivider} />
              <Text style={styles.sectionTitle}>{t.theme}</Text>
              <View style={styles.modeRow}>
                <ChoicePill active={progress.themeMode === 'light'} label={`☀ ${t.lightMode}`} onPress={() => updateSettings({ themeMode: 'light' })} />
                <ChoicePill active={progress.themeMode === 'dark'} label={`☾ ${t.darkMode}`} onPress={() => updateSettings({ themeMode: 'dark' })} />
              </View>
              <View style={styles.settingDivider} />
              <ToggleRow label={t.sound} value={progress.soundEnabled} onToggle={() => updateSettings({ soundEnabled: !progress.soundEnabled })} />
              <ToggleRow label={t.music} value={progress.musicEnabled} onToggle={() => updateSettings({ musicEnabled: !progress.musicEnabled })} />
              <View style={styles.settingDivider} />
              <Text style={styles.sectionTitle}>{t.gameMode}</Text>
              <View style={styles.modeRow}>
                <ChoicePill active={progress.gameMode === 'relax'} label={t.relaxed} onPress={() => updateSettings({ gameMode: 'relax' })} />
                <ChoicePill active={progress.gameMode === 'challenge'} label={t.challengeMode} onPress={() => updateSettings({ gameMode: 'challenge' })} />
              </View>
              <View style={styles.settingDivider} />
              <Pressable accessibilityRole="button" onPress={reopenOnboarding} style={styles.tutorialButton}>
                <Text style={styles.tutorialButtonIcon}>✦</Text>
                <Text style={styles.tutorialButtonText}>{t.tutorial}</Text>
                <Text style={styles.tutorialButtonArrow}>→</Text>
              </Pressable>
            </View>
            <View style={styles.resetCard}>
              {!confirmReset ? (
                <Pressable onPress={() => setConfirmReset(true)} style={styles.resetButton}>
                  <Text style={styles.resetButtonText}>{t.resetProgress}</Text>
                </Pressable>
              ) : (
                <View>
                  <Text style={styles.resetQuestion}>{t.confirmReset}</Text>
                  <View style={styles.resetActions}>
                    <Pressable onPress={() => setConfirmReset(false)} style={styles.cancelButton}><Text style={styles.cancelText}>{t.cancel}</Text></Pressable>
                    <Pressable onPress={() => { void resetProgress(); setConfirmReset(false); showNotice(t.resetMessage); }} style={styles.resetButton}><Text style={styles.resetButtonText}>{t.confirm}</Text></Pressable>
                  </View>
                </View>
              )}
            </View>
          </>
        );
      default:
        return <PageHeading title={t.gamesTitle} subtitle={t.unavailable} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.appFrame}>
        {isWide && <Sidebar activeKey={activeKey} language={language} onLanguageChange={setLanguage} onNavigate={navigate} t={t} />}
        <View style={styles.mainColumn}>
          {!isWide && (
            <View style={styles.mobileHeader}>
              <Pressable accessibilityRole="button" onPress={() => setDrawerOpen(true)} style={styles.menuButton}>
                <Text style={styles.menuIcon}>☰</Text>
              </Pressable>
              <View style={styles.mobileBrand}>
                <Text style={styles.brand}>{t.brand}</Text>
                <Text style={styles.tagline}>{t.tagline}</Text>
              </View>
              <Pressable onPress={() => setLanguage(language === 'en' ? 'sq' : 'en')} style={styles.languageButton}>
                <Text style={styles.languageText}>{language.toUpperCase()}</Text>
              </Pressable>
            </View>
          )}
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isWide && styles.wideContent]}>{renderContent()}</View>
          </ScrollView>
        </View>
        {!isWide && drawerOpen && (
          <MobileDrawer activeKey={activeKey} language={language} onClose={() => setDrawerOpen(false)} onLanguageChange={setLanguage} onNavigate={navigate} t={t} />
        )}
        {notice !== '' && <View accessibilityLiveRegion="polite" style={styles.notice}><Text style={styles.noticeText}>{notice}</Text></View>}
      </View>
    </SafeAreaView>
  );
}

function DailyRewardsPage({
  now,
  onClaim,
  progress,
  t,
}: {
  now: number;
  onClaim: (now: number) => DailyRewardClaim | null;
  progress: PlayerProgress;
  t: Texts;
}) {
  const styles = useThemedStyles(createStyles);
  const { language } = useLanguage();
  const [latestClaim, setLatestClaim] = useState<DailyRewardClaim | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [rewardScale] = useState(() => new Animated.Value(1));
  const status = getDailyRewardStatus(now, progress.dailyRewardLastClaimAt, progress.dailyRewardCycleDay);
  const dayProgress = status.available ? status.nextDay - 1 : progress.dailyRewardCycleDay;

  const claimReward = () => {
    if (claiming || !status.available) return;
    setClaiming(true);
    const reward = onClaim(Date.now());
    if (!reward) {
      setClaiming(false);
      return;
    }
    setLatestClaim(reward);
    rewardScale.setValue(0.65);
    Animated.sequence([
      Animated.spring(rewardScale, { toValue: 1.2, useNativeDriver: true, speed: 18, bounciness: 8 }),
      Animated.spring(rewardScale, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 5 }),
    ]).start(() => setClaiming(false));
  };

  return (
    <>
      <PageHeading title={t.dailyRewards} subtitle={t.dailyRewardDescription} />
      <View style={styles.rewardHero}>
        <Animated.View style={[styles.rewardHeroIcon, { transform: [{ scale: rewardScale }] }]}>
          <Text style={styles.rewardHeroEmoji}>{latestClaim ? '🌟' : '🎁'}</Text>
        </Animated.View>
        <Text style={styles.rewardDayTitle}>{t.rewardDay.replace('{day}', String(status.nextDay))}</Text>
        <Text style={styles.rewardHeroDescription}>{latestClaim ? t.rewardClaimed : status.available ? t.rewardAvailable : t.rewardWait}</Text>
        {!status.available && <Text accessibilityLiveRegion="polite" style={styles.rewardCountdown}>{formatRewardCountdown(status.remainingMs)}</Text>}
        <Pressable
          accessibilityRole="button"
          disabled={!status.available || claiming}
          onPress={claimReward}
          style={({ pressed }) => [styles.rewardClaimButton, (!status.available || claiming) && styles.rewardClaimButtonDisabled, pressed && status.available && styles.rewardPressed]}
        >
          <Text style={styles.rewardClaimText}>
            {status.available
              ? t.rewardClaim.replace('{xp}', String(status.nextXp))
              : `${t.rewardNext}  ·  ${status.nextXp} XP`}
          </Text>
        </Pressable>
        <Text style={styles.rewardCycleNote}>{t.rewardCycle}</Text>
      </View>

      <Text style={styles.sectionTitle}>{t.rewardNext}</Text>
      <View style={styles.rewardGrid}>
        {DAILY_REWARD_XP.map((xp, index) => {
          const day = index + 1;
          const claimed = day <= dayProgress;
          const current = day === status.nextDay;
          return (
            <View key={day} style={[styles.rewardDayCard, current && styles.rewardDayCardCurrent, claimed && styles.rewardDayCardClaimed]}>
              <Text style={[styles.rewardSmallDay, current && styles.rewardCurrentText]}>{t.rewardDay.replace('{day}', String(day))}</Text>
              <Text style={[styles.rewardDayXp, current && styles.rewardCurrentText]}>{xp} XP</Text>
              {claimed && <Text style={styles.rewardCheck}>✓</Text>}
            </View>
          );
        })}
      </View>

      <View style={styles.rewardHistoryHeader}>
        <Text style={styles.sectionTitle}>{t.rewardHistory}</Text>
        <Text style={styles.rewardTotal}>{t.rewardHistoryCount.replace('{count}', String(progress.dailyRewardClaimCount))}</Text>
      </View>
      <View style={styles.rewardHistoryCard}>
        {progress.dailyRewardHistory.length === 0 ? (
          <Text style={styles.rewardEmpty}>{t.rewardNoHistory}</Text>
        ) : (
          [...progress.dailyRewardHistory].reverse().slice(0, 8).map((claim, index) => (
            <View key={`${claim.claimedAt}-${index}`} style={styles.rewardHistoryRow}>
              <Text style={styles.rewardHistoryIcon}>✦</Text>
              <Text style={styles.rewardHistoryDate}>
                {new Date(claim.claimedAt).toLocaleDateString(language === 'sq' ? 'sq-AL' : 'en-US', { month: 'short', day: 'numeric' })}
                {'  ·  '}{t.rewardDay.replace('{day}', String(claim.day))}
              </Text>
              <Text style={styles.rewardHistoryXp}>+{claim.xp} XP</Text>
            </View>
          ))
        )}
      </View>
    </>
  );
}

function isNavigationKey(key: string): key is NavigationKey {
  return ['home', 'levels', 'games', 'dailyMind', 'garden', 'statistics', 'profile', 'settings'].includes(key);
}

function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.pageHeading}>
      <Text style={styles.eyebrow}>MINDORA</Text>
      <Text style={styles.pageTitle}>{title}</Text>
      <Text style={styles.pageSubtitle}>{subtitle}</Text>
    </View>
  );
}

function MetricCard({ icon, label, value }: { icon: string; label: string; value: number }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricIcon}>{icon}</Text>
      <Text style={styles.metricValue}>{value.toLocaleString()}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function ChoiceButton({ active, onPress }: { active: boolean; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  return <Pressable accessibilityRole="radio" accessibilityState={{ selected: active }} hitSlop={12} onPress={onPress} style={[styles.choiceOuter, active && styles.choiceOuterActive]}><View style={active && styles.choiceInner} /></Pressable>;
}

function ChoicePill({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  return <Pressable onPress={onPress} style={[styles.choicePill, active && styles.choicePillActive]}><Text style={[styles.choicePillText, active && styles.choicePillTextActive]}>{label}</Text></Pressable>;
}

function ToggleRow({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} onPress={onToggle} style={[styles.toggle, value && styles.toggleOn]}>
        <View style={[styles.toggleKnob, value && styles.toggleKnobOn]} />
      </Pressable>
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory },
  appFrame: { flex: 1, flexDirection: 'row', backgroundColor: colors.ivory },
  mainColumn: { flex: 1, minWidth: 0 },
  mobileHeader: { height: 62, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.paper, borderBottomWidth: 1, borderBottomColor: colors.line },
  menuButton: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.control },
  menuIcon: { color: colors.forest, fontSize: 20 },
  mobileBrand: { alignItems: 'center' },
  brand: { color: colors.forest, fontSize: 14, letterSpacing: 2, fontWeight: '900' },
  tagline: { color: colors.muted, fontSize: 9, marginTop: 2 },
  languageButton: { minWidth: 58, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  languageText: { color: colors.forest, fontSize: 10, fontWeight: '800' },
  scrollContent: { flexGrow: 1, padding: 22, paddingBottom: 36 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  wideContent: { maxWidth: 1000 },
  pageHeading: { marginBottom: 18 },
  eyebrow: { color: colors.sage, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  pageTitle: { color: colors.ink, fontSize: 29, fontWeight: '800', marginTop: 6 },
  pageSubtitle: { color: colors.muted, fontSize: 12, marginTop: 5 },
  gameList: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gameCard: { flexGrow: 1, flexBasis: '44%', minWidth: 140, minHeight: 140, padding: 17, borderRadius: radius.medium, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, justifyContent: 'space-between' },
  gameSymbol: { fontSize: 54, lineHeight: 64 },
  gameIcon: { fontSize: 32 },
  gameTitle: { color: colors.ink, fontSize: 13, fontWeight: '800', marginTop: 12 },
  gameArrow: { color: colors.sage, position: 'absolute', right: 15, bottom: 14, fontSize: 20 },
  gardenHero: { minHeight: 150, borderRadius: radius.large, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  gardenHeroArt: { fontSize: 37 },
  gardenBalance: { color: colors.forest, fontSize: 12, fontWeight: '800', marginTop: 10 },
  gardenCollection: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 10 },
  gardenCollectionIcon: { fontSize: 22 },
  gardenNoteText: { color: colors.muted, fontSize: 10, marginTop: -5, marginBottom: 12 },
  decorationIcon: { fontSize: 35 },
  sectionTitle: { color: colors.ink, fontSize: 14, fontWeight: '800', marginBottom: 10 },
  plantGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  plantCard: { flexGrow: 1, flexBasis: '22%', minHeight: 135, padding: 12, borderRadius: 17, alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  plantIcon: { fontSize: 35 },
  plantCost: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  smallAction: { minWidth: 68, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.forest },
  disabledAction: { backgroundColor: colors.sageLight },
  smallActionText: { color: colors.white, fontSize: 9, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  metricCard: { flexGrow: 1, flexBasis: '44%', minHeight: 105, padding: 13, borderRadius: 17, backgroundColor: colors.cardSoft, alignItems: 'center', justifyContent: 'center' },
  metricIcon: { fontSize: 21 },
  metricValue: { color: colors.ink, fontSize: 18, fontWeight: '900', marginTop: 4 },
  metricLabel: { color: colors.muted, fontSize: 9, textAlign: 'center', marginTop: 2 },
  scoreList: { paddingHorizontal: 14, borderRadius: radius.medium, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  scoreRow: { minHeight: 49, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line, gap: 10 },
  scoreIcon: { fontSize: 19 },
  scoreName: { flex: 1, color: colors.ink, fontSize: 11, fontWeight: '700' },
  scoreValue: { color: colors.forest, fontSize: 12, fontWeight: '900' },
  profileCard: { padding: 25, borderRadius: radius.large, backgroundColor: colors.greenSoft, alignItems: 'center' },
  profileAvatar: { width: 82, height: 82, borderRadius: 30, backgroundColor: colors.cardSoft, alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { fontSize: 42 },
  profileName: { color: colors.ink, fontSize: 20, fontWeight: '900', marginTop: 13 },
  profileLevel: { color: colors.muted, fontSize: 11, marginTop: 4 },
  profileStats: { width: '100%', flexDirection: 'row', gap: 10, marginTop: 22 },
  settingsCard: { padding: 17, borderRadius: radius.medium, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  settingRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingLabel: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  choiceOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  choiceOuterActive: { borderColor: '#198B62' },
  choiceInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#198B62' },
  settingDivider: { height: 1, backgroundColor: colors.line, marginVertical: 11 },
  toggle: { width: 43, height: 25, padding: 3, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: '#C8C9BE' },
  toggleOn: { backgroundColor: '#1A8F64' },
  toggleKnob: { width: 19, height: 19, borderRadius: 10, backgroundColor: colors.white },
  toggleKnobOn: { alignSelf: 'flex-end' },
  modeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 10 },
  tutorialButton: { minHeight: 50, paddingHorizontal: 12, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.greenSoft },
  tutorialButtonIcon: { color: colors.gold, fontSize: 18 },
  tutorialButtonText: { flex: 1, color: colors.forest, fontSize: 13, fontWeight: '800' },
  tutorialButtonArrow: { color: colors.forest, fontSize: 18, fontWeight: '800' },
  choicePill: { flexGrow: 1, flexBasis: '45%', minWidth: 105, minHeight: 44, paddingHorizontal: 8, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardSoft },
  choicePillActive: { backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.sage },
  choicePillText: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  choicePillTextActive: { color: colors.forest, fontWeight: '900' },
  resetCard: { marginTop: 15, padding: 15, borderRadius: radius.medium, backgroundColor: colors.peachSoft },
  rewardHero: { paddingHorizontal: 20, paddingVertical: 24, alignItems: 'center', borderRadius: radius.large, backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.line, marginBottom: 22 },
  rewardHeroIcon: { width: 88, height: 88, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper, marginBottom: 13 },
  rewardHeroEmoji: { fontSize: 45 },
  rewardDayTitle: { color: colors.ink, fontSize: 22, lineHeight: 28, fontWeight: '900', textAlign: 'center' },
  rewardHeroDescription: { color: colors.muted, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 6 },
  rewardCountdown: { color: colors.forest, fontSize: 25, fontWeight: '900', fontVariant: ['tabular-nums'], marginTop: 7 },
  rewardClaimButton: { minHeight: 52, minWidth: 190, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.forest, marginTop: 17 },
  rewardClaimButtonDisabled: { backgroundColor: colors.sageLight },
  rewardClaimText: { color: colors.primaryText, fontSize: 14, fontWeight: '900' },
  rewardPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  rewardCycleNote: { color: colors.muted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 12 },
  rewardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 22 },
  rewardDayCard: { flexGrow: 1, flexBasis: '27%', minWidth: 88, minHeight: 78, padding: 10, borderRadius: 16, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  rewardDayCardCurrent: { backgroundColor: colors.goldSoft, borderColor: colors.gold, borderWidth: 2 },
  rewardDayCardClaimed: { backgroundColor: colors.greenSoft },
  rewardSmallDay: { color: colors.muted, fontSize: 10, lineHeight: 14, fontWeight: '700', textAlign: 'center' },
  rewardDayXp: { color: colors.forest, fontSize: 14, fontWeight: '900', marginTop: 5 },
  rewardCurrentText: { color: colors.forest },
  rewardCheck: { position: 'absolute', top: 5, right: 8, color: colors.forest, fontSize: 11, fontWeight: '900' },
  rewardHistoryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  rewardTotal: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  rewardHistoryCard: { paddingHorizontal: 14, borderRadius: radius.medium, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  rewardEmpty: { color: colors.muted, fontSize: 13, paddingVertical: 18, textAlign: 'center' },
  rewardHistoryRow: { minHeight: 51, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: colors.line },
  rewardHistoryIcon: { color: colors.gold, fontSize: 17 },
  rewardHistoryDate: { flex: 1, color: colors.ink, fontSize: 12, fontWeight: '700' },
  rewardHistoryXp: { color: colors.forest, fontSize: 12, fontWeight: '900' },
  resetButton: { minHeight: 40, borderRadius: radius.pill, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DD7866' },
  resetButtonText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  resetQuestion: { color: colors.ink, fontSize: 12, fontWeight: '800', marginBottom: 12 },
  resetActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  cancelButton: { minHeight: 40, paddingHorizontal: 15, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper },
  cancelText: { color: colors.ink, fontSize: 11, fontWeight: '700' },
  notice: { position: 'absolute', left: 20, right: 20, bottom: 18, maxWidth: 460, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 13, borderRadius: radius.pill, backgroundColor: colors.forest },
  noticeText: { color: colors.white, textAlign: 'center', fontSize: 12, fontWeight: '700' },
});
