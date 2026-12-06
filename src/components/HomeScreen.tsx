import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, ThemeColors } from '../constants/theme';
import { useThemedStyles, useThemeColors } from '../theme/useThemeStyles';
import { useLanguage } from '../locales/LanguageContext';
import { Language } from '../locales/translations';
import { useProgress } from '../storage/ProgressContext';
import BotanicalIllustration from './art/BotanicalIllustration';

export type NavigationKey =
  | 'home'
  | 'levels'
  | 'games'
  | 'dailyMind'
  | 'garden'
  | 'statistics'
  | 'profile'
  | 'settings';

const navigationItems: { key: NavigationKey; icon: string }[] = [
  { key: 'home', icon: '⌂' },
  { key: 'levels', icon: '✦' },
  { key: 'games', icon: '▦' },
  { key: 'dailyMind', icon: '☼' },
  { key: 'garden', icon: '❀' },
  { key: 'statistics', icon: '▥' },
  { key: 'profile', icon: '◉' },
  { key: 'settings', icon: '⚙' },
];

const gameCards = [
  { key: 'memory' as const, art: 'memory' as const },
  { key: 'pattern' as const, art: 'pattern' as const },
  { key: 'focus' as const, art: 'focus' as const },
  { key: 'market' as const, art: 'daily' as const },
  { key: 'shapes' as const, art: 'pattern' as const },
  { key: 'daily' as const, art: 'daily' as const },
];

export default function HomeScreen() {
  const styles = useThemedStyles(createStyles);
  const palette = useThemeColors();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const isWide = width >= 900;
  const isCompact = width < 560;
  const { language, setLanguage, t } = useLanguage();
  const { progress } = useProgress();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavigation = (key: NavigationKey) => {
    setDrawerOpen(false);
    if (key === 'levels') {
      router.push('/levels');
    } else if (key === 'home') {
      router.replace('/');
    } else if (key === 'dailyMind') {
      router.push({ pathname: '/game/[type]', params: { type: 'daily' } });
    } else {
      router.push({ pathname: '/[section]', params: { section: key } });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.appFrame}>
        {isWide && (
          <Sidebar
            language={language}
            onLanguageChange={setLanguage}
            onNavigate={handleNavigation}
            activeKey="home"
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
              <Brand t={t} />
              <LanguageButton
                language={language}
                onPress={() => setLanguage(language === 'en' ? 'sq' : 'en')}
              />
            </View>
          )}

          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              isWide && styles.wideScrollContent,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.content, isWide && styles.wideContent]}>
              {isWide && (
                <View style={styles.desktopTopbar}>
                  <Text style={styles.breadcrumb}>{t.home}</Text>
                  <View style={styles.topbarRight}>
                    <Text style={styles.streak}>✦  {t.days}</Text>
                    <View style={styles.avatarSmall}>
                      <Text style={styles.avatarSmallText}>🌿</Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={[styles.welcomeRow, isCompact && styles.welcomeCompact]}>
                <View style={styles.welcomeCopy}>
                  <Text style={styles.eyebrow}>{t.days}  ·  {t.brand}</Text>
                  <Text style={[styles.title, isCompact && styles.titleCompact]}>
                    {t.hello} <Text style={styles.wave}>✦</Text>
                  </Text>
                  <Text style={styles.subtitle}>{t.greeting}</Text>
                </View>
                <View style={styles.welcomeArt}><BotanicalIllustration kind="flower" size={94} /></View>
              </View>

              <View style={[styles.dashboardGrid, isWide && styles.dashboardWide]}>
                <View style={styles.primaryColumn}>
                  <ProgressCard progress={progress} t={t} />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/game/[type]', params: { type: 'memory' } })}
                    style={({ pressed }) => [styles.continueButton, pressed && styles.pressed]}
                  >
                    <View style={styles.playCircle}><Text style={styles.playIcon}>▶</Text></View>
                    <Text style={styles.continueText}>{t.continuePlaying}</Text>
                    <Text style={styles.continueArrow}>→</Text>
                  </Pressable>

                  <DailyCard
                    compact={isCompact}
                    onStart={() => router.push({ pathname: '/game/[type]', params: { type: 'daily' } })}
                    t={t}
                  />
                  <DailyGiftCard
                    onPress={() => router.push({ pathname: '/[section]', params: { section: 'dailyRewards' } })}
                    t={t}
                  />
                </View>

                <View style={styles.secondaryColumn}>
                  <SectionTitle title={t.categories} />
                  <View style={styles.gameGrid}>
                    {gameCards.map((game) => (
                      <Pressable
                        accessibilityRole="button"
                        key={game.key}
                        onPress={() => router.push({ pathname: '/game/[type]', params: { type: game.key === 'daily' ? 'daily' : game.key } })}
                        style={({ pressed }) => [
                          styles.gameCard,
                          isCompact ? styles.gameCardCompact : styles.gameCardRegular,
                          { backgroundColor: game.key === 'focus' ? palette.blueSoft : game.key === 'pattern' || game.key === 'shapes' ? palette.peachSoft : game.key === 'daily' || game.key === 'market' ? palette.goldSoft : palette.greenSoft },
                          pressed && styles.pressed,
                        ]}
                      >
                        {game.key === 'market' ? (
                          <Text style={styles.gameIcon}>🧺</Text>
                        ) : game.key === 'shapes' ? (
                          <Text style={styles.gameIcon}>🔺</Text>
                        ) : (
                          <BotanicalIllustration kind={game.art} size={66} />
                        )}
                        <Text style={styles.gameName}>{t[game.key]}</Text>
                        <Text style={styles.cardArrow}>↗</Text>
                      </Pressable>
                    ))}
                  </View>
                  <GardenCard
                    compact={isCompact}
                    onVisit={() => router.push({ pathname: '/[section]', params: { section: 'garden' } })}
                    t={t}
                  />
                </View>
              </View>

              <View style={styles.achievementRow}>
                <View style={styles.achievementIcon}><Text style={styles.achievementEmoji}>🌱</Text></View>
                <View style={styles.achievementCopy}>
                  <Text style={styles.achievementHeading}>{t.latest}</Text>
                  <Text style={styles.achievementBody}>
                    <Text style={styles.achievementName}>{t.achievement}</Text>
                    {'  ·  '}{t.achievementDescription}
                  </Text>
                </View>
                <Text style={styles.achievementSparkle}>✦</Text>
              </View>

              <Text style={styles.footerText}>{t.tagline}</Text>
            </View>
          </ScrollView>
        </View>

        {!isWide && drawerOpen && (
          <MobileDrawer
            language={language}
            onClose={() => setDrawerOpen(false)}
            onLanguageChange={setLanguage}
            onNavigate={handleNavigation}
            activeKey="home"
            t={t}
          />
        )}

      </View>
    </SafeAreaView>
  );
}

export type Texts = ReturnType<typeof useLanguage>['t'];

function Brand({ t }: { t: Texts }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.brandBlock}>
      <Text style={styles.brandName}>{t.brand}</Text>
      <Text style={styles.brandTagline}>{t.tagline}</Text>
    </View>
  );
}

function LanguageButton({ language, onPress }: { language: Language; onPress: () => void }) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.languageButton}>
      <Text style={styles.languageButtonText}>{language.toUpperCase()}</Text>
      <Text style={styles.languageChevron}>⌄</Text>
    </Pressable>
  );
}

export function Sidebar({
  activeKey,
  language,
  onLanguageChange,
  onNavigate,
  t,
}: {
  activeKey: NavigationKey;
  language: Language;
  onLanguageChange: (language: Language) => void;
  onNavigate: (key: NavigationKey) => void;
  t: Texts;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.sidebar}>
      <View style={styles.sidebarBrand}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>❋</Text></View>
        <Brand t={t} />
      </View>
      <Text style={styles.navCaption}>{t.menu}</Text>
      <View style={styles.navList}>
        {navigationItems.map((item) => (
          <NavItem
            active={item.key === activeKey}
            icon={item.icon}
            key={item.key}
            label={t[item.key]}
            onPress={() => onNavigate(item.key)}
          />
        ))}
      </View>
      <View style={styles.sidebarBottom}>
        <View style={styles.sidebarSprout}><Text style={styles.sidebarSproutEmoji}>🌿</Text></View>
        <Text style={styles.sidebarQuote}>{t.tagline}</Text>
        <LanguageButton
          language={language}
          onPress={() => onLanguageChange(language === 'en' ? 'sq' : 'en')}
        />
      </View>
    </View>
  );
}

export function MobileDrawer({
  activeKey,
  language,
  onClose,
  onLanguageChange,
  onNavigate,
  t,
}: {
  activeKey: NavigationKey;
  language: Language;
  onClose: () => void;
  onLanguageChange: (language: Language) => void;
  onNavigate: (key: NavigationKey) => void;
  t: Texts;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.drawerLayer}>
      <Pressable accessibilityLabel={t.close} onPress={onClose} style={styles.drawerScrim} />
      <View style={styles.drawerPanel}>
        <View style={styles.drawerTop}>
          <View style={styles.sidebarBrand}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>❋</Text></View>
            <Brand t={t} />
          </View>
          <Pressable accessibilityLabel={t.close} onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </Pressable>
        </View>
        <Text style={styles.navCaption}>{t.menu}</Text>
        <View style={styles.navList}>
          {navigationItems.map((item) => (
            <NavItem
              active={item.key === activeKey}
              icon={item.icon}
              key={item.key}
              label={t[item.key]}
              onPress={() => onNavigate(item.key)}
            />
          ))}
        </View>
        <View style={styles.drawerLanguage}>
          <Text style={styles.languageLabel}>{t.language}</Text>
          <LanguageButton
            language={language}
            onPress={() => onLanguageChange(language === 'en' ? 'sq' : 'en')}
          />
        </View>
      </View>
    </View>
  );
}

function NavItem({
  active,
  icon,
  label,
  onPress,
}: {
  active: boolean;
  icon: string;
  label: string;
  onPress: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.navItem, active && styles.navItemActive, pressed && styles.pressed]}
    >
      <Text style={[styles.navIcon, active && styles.navIconActive]}>{icon}</Text>
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
      {active && <View style={styles.activeDot} />}
    </Pressable>
  );
}

function ProgressCard({ t, progress }: { t: Texts; progress: { xp: number; stars: number } }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.progressCard}>
      <View style={styles.levelBadge}><Text style={styles.levelBadgeText}>✦</Text></View>
      <View style={styles.progressInfo}>
        <View style={styles.progressHeadingRow}>
          <View>
            <Text style={styles.levelTitle}>{t.level}</Text>
            <Text style={styles.progressCaption}>{t.progress}</Text>
          </View>
          <Text style={styles.xpLabel}>{progress.xp} XP</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min(progress.xp / 5, 100)}%` }]} />
        </View>
        <View style={styles.progressFoot}>
          <Text style={styles.progressSmall}>{progress.xp} / 500 XP  ·  {progress.stars} ★</Text>
          <Text style={styles.progressFlower}>🌼</Text>
        </View>
      </View>
    </View>
  );
}

function DailyCard({ compact, onStart, t }: { compact: boolean; onStart: () => void; t: Texts }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.dailyCard, compact && styles.dailyCompact]}>
      <View style={styles.dailyIconWrap}><Text style={styles.dailyIcon}>☼</Text></View>
      <View style={styles.dailyCopy}>
        <Text style={styles.dailyEyebrow}>{t.dailyMind}</Text>
        <Text style={styles.dailyTitle}>{t.dailyTitle}</Text>
        <Text style={styles.dailyDescription}>{t.dailyDescription}</Text>
        <Pressable accessibilityRole="button" onPress={onStart} style={styles.dailyButton}>
          <Text style={styles.dailyButtonText}>{t.start}  →</Text>
        </Pressable>
      </View>
      <View style={styles.brainArt}><BotanicalIllustration kind="daily" size={66} /></View>
    </View>
  );
}

function DailyGiftCard({ onPress, t }: { onPress: () => void; t: Texts }) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.dailyGiftCard, pressed && styles.pressed]}>
      <View style={styles.dailyGiftIcon}><Text style={styles.dailyGiftEmoji}>🎁</Text></View>
      <View style={styles.dailyGiftCopy}>
        <Text style={styles.dailyGiftTitle}>{t.dailyRewards}</Text>
        <Text style={styles.dailyGiftDescription}>{t.dailyRewardDescription}</Text>
      </View>
      <Text style={styles.dailyGiftArrow}>→</Text>
    </Pressable>
  );
}

function SectionTitle({ title }: { title: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionDecoration}>✦</Text>
    </View>
  );
}

function GardenCard({ compact, onVisit, t }: { compact: boolean; onVisit: () => void; t: Texts }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.gardenCard, compact && styles.gardenCompact]}>
      <View style={styles.gardenCopy}>
        <Text style={styles.gardenKicker}>{t.garden}</Text>
        <Text style={styles.gardenTitle}>{t.gardenTitle}</Text>
        <Text style={styles.gardenDescription}>{t.gardenDescription}</Text>
        <Pressable accessibilityRole="button" onPress={onVisit} style={styles.gardenButton}>
          <Text style={styles.gardenButtonText}>{t.visitGarden}  →</Text>
        </Pressable>
      </View>
      <View style={styles.gardenArt}><BotanicalIllustration kind="garden" size={112} /></View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory },
  appFrame: { flex: 1, flexDirection: 'row', backgroundColor: colors.ivory },
  mainColumn: { flex: 1, minWidth: 0 },
  sidebar: {
    width: 244,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 24,
    backgroundColor: colors.paper,
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  sidebarBrand: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 50 },
  brandMark: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.forest },
  brandMarkText: { color: '#F2D58C', fontSize: 25 },
  brandBlock: { gap: 2 },
  brandName: { color: colors.forest, fontSize: 16, fontWeight: '900', letterSpacing: 2.2 },
  brandTagline: { color: colors.muted, fontSize: 10, maxWidth: 180 },
  navCaption: { color: '#9B9D92', fontSize: 10, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12, marginLeft: 12 },
  navList: { gap: 6 },
  navItem: { minHeight: 48, borderRadius: 15, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 13 },
  navItemActive: { backgroundColor: colors.greenSoft },
  navIcon: { width: 23, textAlign: 'center', color: '#8D9A8E', fontSize: 19 },
  navIconActive: { color: colors.forest },
  navLabel: { flex: 1, color: '#6D776F', fontSize: 13, fontWeight: '600' },
  navLabelActive: { color: colors.forest, fontWeight: '800' },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.sage },
  sidebarBottom: { marginTop: 'auto', paddingTop: 24, alignItems: 'flex-start' },
  sidebarSprout: { height: 70, width: '100%', borderRadius: 20, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  sidebarSproutEmoji: { fontSize: 43 },
  sidebarQuote: { color: colors.muted, fontSize: 11, lineHeight: 17, marginBottom: 16 },
  languageButton: { minWidth: 68, height: 36, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  languageButtonText: { color: colors.forest, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  languageChevron: { color: colors.muted, fontSize: 15 },
  mobileHeader: { height: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 19, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.paper },
  menuButton: { height: 42, width: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.control },
  menuIcon: { color: colors.forest, fontSize: 20 },
  mobileHeaderBrand: { alignItems: 'center' },
  languageLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 },
  wideScrollContent: { paddingHorizontal: 44, paddingTop: 24, paddingBottom: 40 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  wideContent: { maxWidth: 1160 },
  desktopTopbar: { height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  breadcrumb: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  streak: { color: colors.forestLight, fontSize: 12, fontWeight: '800' },
  avatarSmall: { height: 38, width: 38, borderRadius: 19, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  avatarSmallText: { fontSize: 20 },
  welcomeRow: { minHeight: 130, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  welcomeCompact: { minHeight: 112 },
  welcomeCopy: { flex: 1, maxWidth: 680, zIndex: 1 },
  eyebrow: { color: colors.sage, fontSize: 10, fontWeight: '900', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 },
  title: { color: colors.ink, fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 },
  titleCompact: { fontSize: 27, lineHeight: 33 },
  wave: { color: colors.gold },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 7, maxWidth: 460 },
  welcomeArt: { width: 125, height: 118, alignItems: 'center', justifyContent: 'center', marginLeft: -12 },
  welcomeLeafBack: { position: 'absolute', left: 4, top: 15, fontSize: 50, transform: [{ rotate: '-28deg' }] },
  welcomeFlower: { fontSize: 52, zIndex: 1 },
  welcomeLeaf: { position: 'absolute', right: 0, bottom: 9, fontSize: 39, transform: [{ rotate: '30deg' }] },
  dashboardGrid: { gap: 17 },
  dashboardWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 20 },
  primaryColumn: { flex: 1, gap: 14, minWidth: 0 },
  secondaryColumn: { flex: 1, gap: 14, minWidth: 0 },
  progressCard: { minHeight: 104, padding: 17, borderRadius: radius.medium, backgroundColor: colors.paper, flexDirection: 'row', alignItems: 'center', gap: 15, borderWidth: 1, borderColor: colors.line },
  levelBadge: { width: 56, height: 56, borderRadius: 19, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  levelBadgeText: { color: colors.gold, fontSize: 33 },
  progressInfo: { flex: 1, minWidth: 0 },
  progressHeadingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  levelTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  progressCaption: { color: colors.muted, fontSize: 11, marginTop: 3 },
  xpLabel: { color: colors.forestLight, backgroundColor: colors.greenSoft, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 5, fontSize: 10, fontWeight: '800' },
  progressTrack: { height: 7, backgroundColor: colors.line, borderRadius: 4, overflow: 'hidden', marginTop: 10 },
  progressFill: { width: '28%', height: '100%', borderRadius: 4, backgroundColor: '#3E7658' },
  progressFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
  progressSmall: { color: colors.muted, fontSize: 9 },
  progressFlower: { fontSize: 15 },
  continueButton: { height: 58, borderRadius: radius.pill, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.forest },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  playCircle: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#456756' },
  playIcon: { color: '#FFFFFF', fontSize: 11, marginLeft: 2 },
  continueText: { flex: 1, color: colors.white, fontSize: 14, fontWeight: '800' },
  continueArrow: { color: '#D9E2D8', fontSize: 21 },
  dailyCard: { minHeight: 165, borderRadius: radius.medium, padding: 17, backgroundColor: colors.peachSoft, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  dailyCompact: { minHeight: 170 },
  dailyIconWrap: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper, marginRight: 13, alignSelf: 'flex-start' },
  dailyIcon: { color: colors.gold, fontSize: 26, fontWeight: '700' },
  dailyCopy: { flex: 1, zIndex: 1 },
  dailyEyebrow: { color: colors.forestLight, fontSize: 10, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  dailyTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 5 },
  dailyDescription: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 3, maxWidth: 260 },
  dailyButton: { alignSelf: 'flex-start', backgroundColor: colors.sageLight, paddingHorizontal: 13, paddingVertical: 9, borderRadius: radius.pill, marginTop: 11 },
  dailyButtonText: { color: colors.forest, fontSize: 10, fontWeight: '800' },
  dailyGiftCard: { minHeight: 76, borderRadius: radius.medium, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 12 },
  dailyGiftIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper },
  dailyGiftEmoji: { fontSize: 24 },
  dailyGiftCopy: { flex: 1 },
  dailyGiftTitle: { color: colors.ink, fontSize: 13, fontWeight: '900' },
  dailyGiftDescription: { color: colors.muted, fontSize: 11, lineHeight: 15, marginTop: 3 },
  dailyGiftArrow: { color: colors.forest, fontSize: 19, fontWeight: '900' },
  brainArt: { width: 74, height: 90, alignItems: 'center', justifyContent: 'center', marginLeft: 1 },
  brainEmoji: { fontSize: 43 },
  sunEmoji: { position: 'absolute', top: 0, right: 5, color: colors.gold, fontSize: 20 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 },
  sectionTitle: { flex: 1, color: colors.ink, fontSize: 17, fontWeight: '800' },
  sectionDecoration: { color: colors.gold, fontSize: 14, marginLeft: 8 },
  gameGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gameCard: { flexGrow: 0, minWidth: 0, minHeight: 125, borderRadius: 18, alignItems: 'flex-start', justifyContent: 'space-between', padding: 12, borderWidth: 1, borderColor: colors.line },
  gameCardCompact: { width: '48%' },
  gameCardRegular: { width: '31%' },
  gameIcon: { fontSize: 42, lineHeight: 50 },
  gameName: { color: colors.ink, fontSize: 11, lineHeight: 15, fontWeight: '800' },
  cardArrow: { color: colors.muted, fontSize: 12, position: 'absolute', top: 12, right: 12 },
  gardenCard: { minHeight: 175, borderRadius: radius.medium, padding: 17, backgroundColor: colors.greenSoft, flexDirection: 'row', overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  gardenCompact: { minHeight: 190 },
  gardenCopy: { flex: 1, justifyContent: 'center', zIndex: 2, maxWidth: '65%' },
  gardenKicker: { color: '#62816B', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.2 },
  gardenTitle: { color: colors.ink, fontSize: 15, lineHeight: 20, fontWeight: '800', marginTop: 6 },
  gardenDescription: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  gardenButton: { alignSelf: 'flex-start', backgroundColor: colors.forest, paddingHorizontal: 13, paddingVertical: 9, borderRadius: radius.pill, marginTop: 12 },
  gardenButtonText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  gardenArt: { flex: 1, minWidth: 105, alignItems: 'center', justifyContent: 'center' },
  gardenSun: { position: 'absolute', width: 72, height: 72, borderRadius: 36, top: 5, right: 1, backgroundColor: '#EFCF91', opacity: 0.6 },
  gardenHouse: { zIndex: 1, fontSize: 48, marginTop: -4 },
  gardenPlantLeft: { position: 'absolute', left: -7, bottom: 4, fontSize: 39 },
  gardenFlower: { position: 'absolute', right: 1, bottom: 4, fontSize: 29 },
  gardenPlantRight: { position: 'absolute', right: 10, bottom: 28, fontSize: 21 },
  achievementRow: { minHeight: 82, marginTop: 20, padding: 15, borderRadius: radius.medium, backgroundColor: colors.cardSoft, flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 1, borderColor: colors.line },
  achievementIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  achievementEmoji: { fontSize: 25 },
  achievementCopy: { flex: 1 },
  achievementHeading: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  achievementBody: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  achievementName: { color: colors.forestLight, fontWeight: '800' },
  achievementSparkle: { color: colors.gold, fontSize: 19 },
  footerText: { color: '#A0A397', fontSize: 10, textAlign: 'center', marginTop: 19 },
  drawerLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row', zIndex: 10 },
  drawerScrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(24, 39, 32, 0.38)' },
  drawerPanel: { width: 290, maxWidth: '84%', height: '100%', backgroundColor: colors.paper, paddingHorizontal: 22, paddingTop: 25, paddingBottom: 25 },
  drawerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 42 },
  closeButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.control },
  closeButtonText: { color: colors.forest, fontSize: 25, lineHeight: 28 },
  drawerLanguage: { marginTop: 'auto', paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  notice: { position: 'absolute', left: 20, right: 20, bottom: 18, maxWidth: 460, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 13, borderRadius: radius.pill, backgroundColor: colors.forest },
  noticeText: { color: colors.white, textAlign: 'center', fontSize: 12, fontWeight: '700' },
});
