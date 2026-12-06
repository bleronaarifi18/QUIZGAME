import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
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
import { MobileDrawer, NavigationKey, Sidebar, Texts } from './HomeScreen';
import BotanicalIllustration, { IllustrationKind } from './art/BotanicalIllustration';

type Chapter = {
  id: number;
  title: string;
  description: string;
  illustration: IllustrationKind;
  locked: boolean;
};

type LevelGame = Exclude<GameKind, 'daily'>;

export default function LevelsScreen() {
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { language, setLanguage, t } = useLanguage();
  const { progress } = useProgress();
  const isWide = width >= 900;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'chapters' | 'all'>('chapters');
  const [selectedGame, setSelectedGame] = useState<LevelGame>('memory');
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [notice, setNotice] = useState('');

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 2800);
  };

  const handleNavigation = (key: NavigationKey) => {
    setDrawerOpen(false);
    if (key === 'home') {
      router.replace('/');
    } else if (key === 'levels') {
      router.replace('/levels');
    } else if (key === 'dailyMind') {
      router.push({ pathname: '/game/[type]', params: { type: 'daily' } });
    } else {
      router.push({ pathname: '/[section]', params: { section: key } });
    }
  };

  const chapters: Chapter[] = [
    { id: 1, title: t.awakening, description: t.awakeningDescription, illustration: 'flower', locked: false },
    { id: 2, title: t.focusChapter, description: t.focusDescription, illustration: 'flower', locked: !progress.completedLevelIds.includes(`${selectedGame}-${5}`) },
    { id: 3, title: t.discovery, description: t.discoveryDescription, illustration: 'mushroom', locked: !progress.completedLevelIds.includes(`${selectedGame}-${10}`) },
    { id: 4, title: t.masterMind, description: t.masterMindDescription, illustration: 'crystal', locked: !progress.completedLevelIds.includes(`${selectedGame}-${15}`) },
    { id: 5, title: t.bloomingTrail, description: t.bloomingTrailDescription, illustration: 'leaf', locked: !progress.completedLevelIds.includes(`${selectedGame}-${20}`) },
    { id: 6, title: t.mushroomGrove, description: t.mushroomGroveDescription, illustration: 'mushroom', locked: !progress.completedLevelIds.includes(`${selectedGame}-${25}`) },
    { id: 7, title: t.crystalCreek, description: t.crystalCreekDescription, illustration: 'crystal', locked: !progress.completedLevelIds.includes(`${selectedGame}-${30}`) },
    { id: 8, title: t.evergreenSummit, description: t.evergreenSummitDescription, illustration: 'garden', locked: !progress.completedLevelIds.includes(`${selectedGame}-${35}`) },
    { id: 9, title: t.starfallMeadow, description: t.starfallMeadowDescription, illustration: 'daily', locked: !progress.completedLevelIds.includes(`${selectedGame}-${40}`) },
    { id: 10, title: t.hiddenGlen, description: t.hiddenGlenDescription, illustration: 'leaf', locked: !progress.completedLevelIds.includes(`${selectedGame}-${45}`) },
    { id: 11, title: t.twilightCanopy, description: t.twilightCanopyDescription, illustration: 'flower', locked: !progress.completedLevelIds.includes(`${selectedGame}-${50}`) },
    { id: 12, title: t.finalBloom, description: t.finalBloomDescription, illustration: 'crystal', locked: !progress.completedLevelIds.includes(`${selectedGame}-${55}`) },
  ];

  const chooseChapter = (chapter: Chapter) => {
    if (chapter.locked) {
      showNotice(t.locked);
      return;
    }
    setSelectedChapter(chapter.id);
  };

  const openLevel = (chapter: number, level: number) => {
    const globalLevel = (chapter - 1) * 5 + level;
    const previousLevelId = `${selectedGame}-${globalLevel - 1}`;
    const levelId = `${selectedGame}-${globalLevel}`;
    if (globalLevel > 1 && !progress.completedLevelIds.includes(previousLevelId) && !progress.completedLevelIds.includes(levelId)) {
      showNotice(t.locked);
      return;
    }
    router.push({ pathname: '/game/[type]', params: { type: selectedGame, level: String(globalLevel), levelId } });
  };

  const unlockedThrough = (chapter: Chapter) => {
    if (chapter.locked) return 0;
    const firstLevel = (chapter.id - 1) * 5 + 1;
    let unlocked = 0;
    for (let offset = 0; offset < 5; offset += 1) {
      if (progress.completedLevelIds.includes(`${selectedGame}-${firstLevel + offset}`)) {
        unlocked = offset + 1;
      } else {
        return offset + 1;
      }
    }
    return unlocked;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.appFrame}>
        {isWide && (
          <Sidebar
            activeKey="levels"
            language={language}
            onLanguageChange={setLanguage}
            onNavigate={handleNavigation}
            t={t}
          />
        )}

        <View style={styles.mainColumn}>
          {!isWide && (
            <View style={styles.mobileHeader}>
              <Pressable
                accessibilityLabel={t.menu}
                accessibilityRole="button"
                onPress={() => setDrawerOpen(true)}
                style={styles.menuButton}
              >
                <Text style={styles.menuIcon}>☰</Text>
              </Pressable>
              <View style={styles.mobileBrand}>
                <Text style={styles.brandName}>{t.brand}</Text>
                <Text style={styles.brandTagline}>{t.tagline}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => setLanguage(language === 'en' ? 'sq' : 'en')}
                style={styles.languageButton}
              >
                <Text style={styles.languageText}>{language.toUpperCase()}  ⌄</Text>
              </Pressable>
            </View>
          )}

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.content, isWide && styles.wideContent]}>
              <View style={styles.pageHeader}>
                <View>
                  <Text style={styles.eyebrow}>{t.brand}  ·  {t.levels}</Text>
                  <Text style={styles.pageTitle}>{t.levelsTitle}</Text>
                  <Text style={styles.pageSubtitle}>{t.doingGreat}</Text>
                </View>
                <View style={styles.trophyBadge}><Text style={styles.trophy}>🏆</Text></View>
              </View>

              <View style={styles.progressBanner}>
                <View style={styles.bannerIcon}><Text style={styles.bannerFlower}>🌱</Text></View>
                <View style={styles.bannerCopy}>
                  <Text style={styles.bannerTitle}>{t.keepGoing}</Text>
                  <Text style={styles.bannerText}>{t.points}</Text>
                </View>
                <View style={styles.bannerStars}>
                  <Text style={styles.bannerStar}>★</Text>
                  <Text style={styles.bannerStarCount}>1</Text>
                </View>
              </View>

              <View style={styles.tabBar}>
                <TabButton
                  active={selectedTab === 'chapters'}
                  label={t.chaptersTab}
                  onPress={() => setSelectedTab('chapters')}
                />
                <TabButton
                  active={selectedTab === 'all'}
                  label={t.allLevelsTab}
                  onPress={() => setSelectedTab('all')}
                />
              </View>

              <View style={styles.gamePicker}>
                {(['memory', 'pattern', 'focus', 'market', 'shapes'] as LevelGame[]).map((gameType) => (
                  <Pressable
                    accessibilityRole="button"
                    key={gameType}
                    onPress={() => {
                      setSelectedGame(gameType);
                      setSelectedChapter(1);
                    }}
                    style={[styles.gameChoice, selectedGame === gameType && styles.gameChoiceActive]}
                  >
                    <Text style={[styles.gameChoiceText, selectedGame === gameType && styles.gameChoiceTextActive]}>
                      {t[gameType]}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {selectedTab === 'chapters' ? (
                <View style={styles.chapterList}>
                  {chapters.map((chapter) => (
                    <ChapterCard
                      chapter={chapter}
                      expanded={selectedChapter === chapter.id}
                      key={chapter.id}
                      onPress={() => chooseChapter(chapter)}
                      onLevelPress={(level) => openLevel(chapter.id, level)}
                      unlockedThrough={unlockedThrough(chapter)}
                      gameType={selectedGame}
                      chapterNumber={chapter.id}
                      levelResults={progress.levelResults}
                      t={t}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.allLevelsPanel}>
                  <Text style={styles.panelTitle}>{t.allLevelsIntro}</Text>
                  {chapters.map((chapter) => (
                    <View key={chapter.id} style={styles.allLevelsChapter}>
                      <View style={styles.allLevelsHeading}>
                        <BotanicalIllustration kind={chapter.illustration} size={44} />
                        <View style={styles.allLevelsCopy}>
                          <Text style={styles.allLevelsName}>{chapter.title}</Text>
                          <Text style={styles.allLevelsDescription}>{chapter.description}</Text>
                        </View>
                        {chapter.locked && <Text style={styles.lockIcon}>🔒</Text>}
                      </View>
                      <LevelMarkers
                        chapterLocked={chapter.locked}
                        onLevelPress={(level) => openLevel(chapter.id, level)}
                        onLockedPress={() => showNotice(t.locked)}
                        unlockedThrough={unlockedThrough(chapter)}
                        gameType={selectedGame}
                        chapterNumber={chapter.id}
                        levelResults={progress.levelResults}
                        t={t}
                      />
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.encouragement}>
                <Text style={styles.encouragementPlant}>🌿</Text>
                <View style={styles.encouragementCopy}>
                  <Text style={styles.encouragementTitle}>{t.keepGoing}</Text>
                  <Text style={styles.encouragementText}>{t.doingGreat}</Text>
                </View>
                <Text style={styles.encouragementTrophy}>🏆</Text>
              </View>
            </View>
          </ScrollView>
        </View>

        {!isWide && drawerOpen && (
          <MobileDrawer
            activeKey="levels"
            language={language}
            onClose={() => setDrawerOpen(false)}
            onLanguageChange={setLanguage}
            onNavigate={handleNavigation}
            t={t}
          />
        )}

        {notice !== '' && (
          <View accessibilityLiveRegion="polite" style={styles.notice}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function TabButton({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.tabButton, active && styles.tabButtonActive]}
    >
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function ChapterCard({
  chapter,
  expanded,
  onPress,
  onLevelPress,
  unlockedThrough,
  gameType,
  chapterNumber,
  levelResults,
  t,
}: {
  chapter: Chapter;
  expanded: boolean;
  onPress: () => void;
  onLevelPress: (level: number) => void;
  unlockedThrough: number;
  gameType: LevelGame;
  chapterNumber: number;
  levelResults: Record<string, { score: number; stars: number }>;
  t: Texts;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.chapterCard, expanded && styles.chapterCardActive]}>
      <Pressable accessibilityRole="button" onPress={onPress} style={styles.chapterPressable}>
        <View style={[styles.chapterArt, chapter.locked && styles.chapterArtLocked]}>
          <BotanicalIllustration kind={chapter.illustration} size={62} />
          <Text style={styles.chapterNumber}>{chapter.id}</Text>
        </View>
        <View style={styles.chapterCopy}>
          <Text style={styles.chapterKicker}>{t.chapterLabel} {chapter.id}</Text>
          <Text style={styles.chapterTitle}>{chapter.title}</Text>
          <Text style={styles.chapterDescription}>{chapter.description}</Text>
          <Text style={styles.chapterCount}>★  {t.fiveLevels}</Text>
        </View>
        <Text style={styles.chapterAction}>{chapter.locked ? '🔒' : expanded ? '⌄' : '›'}</Text>
      </Pressable>
      {expanded && (
        <View style={styles.expandedLevels}>
          <Text style={styles.expandedTitle}>{t.chaptersTab}</Text>
          <LevelMarkers onLevelPress={onLevelPress} t={t} unlockedThrough={unlockedThrough} gameType={gameType} chapterNumber={chapter.id} levelResults={levelResults} />
        </View>
      )}
    </View>
  );
}

function LevelMarkers({
  chapterLocked = false,
  onLevelPress,
  onLockedPress,
  unlockedThrough = 1,
  gameType,
  chapterNumber,
  levelResults,
  t,
}: {
  chapterLocked?: boolean;
  onLevelPress: (level: number) => void;
  onLockedPress?: () => void;
  unlockedThrough?: number;
  gameType: LevelGame;
  chapterNumber: number;
  levelResults: Record<string, { score: number; stars: number }>;
  t: Texts;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.levelMarkers}>
      {[1, 2, 3, 4, 5].map((level) => {
        const globalLevel = (chapterNumber - 1) * 5 + level;
        const savedResult = levelResults[`${gameType}-${globalLevel}`];
        const isComplete = Boolean(savedResult);
        const isLocked = chapterLocked || (level > unlockedThrough && !isComplete);
        const isAvailable = !isLocked && !isComplete;
        return (
        <View key={level} style={styles.levelMarkerGroup}>
          <Pressable
            accessibilityLabel={`${t.levelWord} ${globalLevel}${savedResult ? `, ${savedResult.score} ${t.pointsWord}, ${savedResult.stars} ${t.starsWord}` : ''}`}
            accessibilityRole="button"
            onPress={() => isLocked ? onLockedPress?.() : onLevelPress(level)}
            style={[styles.levelMarker, isAvailable && styles.levelMarkerAvailable, isComplete && styles.levelMarkerComplete]}
          >
            <Text style={[styles.levelMarkerText, isAvailable && styles.levelMarkerTextAvailable, isComplete && styles.levelMarkerTextComplete]}>
              {isComplete ? '✓' : isAvailable ? '▶' : level}
            </Text>
          </Pressable>
          {savedResult && <Text style={styles.levelScore}>{'★'.repeat(savedResult.stars)} · {savedResult.score}</Text>}
        </View>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory },
  appFrame: { flex: 1, flexDirection: 'row', backgroundColor: colors.ivory },
  mainColumn: { flex: 1, minWidth: 0 },
  mobileHeader: { height: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, backgroundColor: colors.paper, borderBottomWidth: 1, borderBottomColor: colors.line },
  menuButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: colors.control },
  menuIcon: { fontSize: 20, color: colors.forest },
  mobileBrand: { alignItems: 'center' },
  brandName: { fontSize: 15, color: colors.forest, letterSpacing: 2, fontWeight: '900' },
  brandTagline: { fontSize: 9, color: colors.muted, marginTop: 2 },
  languageButton: { minWidth: 65, height: 35, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line },
  languageText: { fontSize: 10, color: colors.forest, fontWeight: '800' },
  scrollContent: { padding: 22, paddingBottom: 38 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  wideContent: { maxWidth: 1000 },
  pageHeader: { minHeight: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  eyebrow: { fontSize: 10, color: colors.sage, letterSpacing: 1.4, fontWeight: '900' },
  pageTitle: { color: colors.ink, fontSize: 30, fontWeight: '800', marginTop: 6 },
  pageSubtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  trophyBadge: { width: 54, height: 54, borderRadius: 20, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  trophy: { fontSize: 29 },
  progressBanner: { minHeight: 74, padding: 14, marginBottom: 18, borderRadius: radius.medium, backgroundColor: colors.greenSoft, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bannerIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  bannerFlower: { fontSize: 24 },
  bannerCopy: { flex: 1 },
  bannerTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  bannerText: { color: colors.muted, fontSize: 10, marginTop: 4 },
  bannerStars: { alignItems: 'center', flexDirection: 'row', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: colors.goldSoft },
  bannerStar: { color: colors.gold, fontSize: 16 },
  bannerStarCount: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  tabBar: { minHeight: 48, padding: 4, marginBottom: 16, borderRadius: radius.pill, backgroundColor: colors.cardSoft, flexDirection: 'row' },
  tabButton: { flex: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  tabButtonActive: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.sage },
  tabText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: colors.ink, fontWeight: '800' },
  gamePicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 16 },
  gameChoice: { flex: 1, minWidth: 86, minHeight: 42, paddingHorizontal: 7, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardSoft },
  gameChoiceActive: { backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.sage },
  gameChoiceText: { color: colors.muted, fontSize: 9, textAlign: 'center', fontWeight: '700' },
  gameChoiceTextActive: { color: colors.forest, fontWeight: '900' },
  chapterList: { gap: 12 },
  chapterCard: { borderRadius: radius.medium, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  chapterCardActive: { borderWidth: 2, borderColor: colors.sage },
  chapterPressable: { minHeight: 118, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 14 },
  chapterArt: { width: 76, height: 88, borderRadius: 18, backgroundColor: '#456B54', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  chapterArtLocked: { backgroundColor: '#557366' },
  chapterIllustration: { fontSize: 42 },
  chapterNumber: { position: 'absolute', right: 6, bottom: 5, color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  chapterCopy: { flex: 1, minWidth: 0 },
  chapterKicker: { color: colors.muted, fontSize: 9, fontWeight: '800' },
  chapterTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 3 },
  chapterDescription: { color: colors.muted, fontSize: 11, marginTop: 3 },
  chapterCount: { color: colors.muted, fontSize: 10, fontWeight: '700', marginTop: 8 },
  chapterAction: { width: 30, color: colors.forest, textAlign: 'center', fontSize: 20 },
  expandedLevels: { paddingHorizontal: 17, paddingTop: 12, paddingBottom: 15, borderTopWidth: 1, borderTopColor: colors.line },
  expandedTitle: { color: colors.muted, fontSize: 10, fontWeight: '800', marginBottom: 10 },
  levelMarkers: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  levelMarkerGroup: { alignItems: 'center', gap: 4 },
  levelMarker: { width: 40, height: 40, borderRadius: 15, backgroundColor: colors.cardSoft, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  levelMarkerAvailable: { backgroundColor: colors.forest },
  levelMarkerComplete: { backgroundColor: colors.sageLight, borderColor: colors.sage },
  levelMarkerText: { color: colors.ink, fontSize: 12, fontWeight: '900' },
  levelMarkerTextAvailable: { color: '#F5D98D', fontSize: 16 },
  levelMarkerTextComplete: { color: colors.forest, fontWeight: '900' },
  levelScore: { color: colors.muted, fontSize: 8, fontWeight: '700' },
  allLevelsPanel: { padding: 16, borderRadius: radius.medium, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  panelTitle: { color: colors.ink, fontSize: 13, fontWeight: '700', marginBottom: 14 },
  allLevelsChapter: { paddingVertical: 13, borderTopWidth: 1, borderTopColor: colors.line },
  allLevelsHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 11 },
  allLevelsIcon: { fontSize: 24 },
  allLevelsCopy: { flex: 1 },
  allLevelsName: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  allLevelsDescription: { color: colors.muted, fontSize: 10, marginTop: 2 },
  lockIcon: { fontSize: 15 },
  encouragement: { minHeight: 76, marginTop: 18, padding: 14, borderRadius: radius.medium, backgroundColor: colors.greenSoft, flexDirection: 'row', alignItems: 'center', gap: 12 },
  encouragementPlant: { fontSize: 26 },
  encouragementCopy: { flex: 1 },
  encouragementTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  encouragementText: { color: colors.muted, fontSize: 10, marginTop: 3 },
  encouragementTrophy: { fontSize: 31 },
  notice: { position: 'absolute', left: 20, right: 20, bottom: 18, maxWidth: 460, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 13, borderRadius: radius.pill, backgroundColor: colors.forest },
  noticeText: { color: colors.white, textAlign: 'center', fontSize: 12, fontWeight: '700' },
});
