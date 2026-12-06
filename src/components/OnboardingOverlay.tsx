import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, ThemeColors } from '../constants/theme';
import { useLanguage } from '../locales/LanguageContext';
import { useProgress } from '../storage/ProgressContext';
import { useThemedStyles } from '../theme/useThemeStyles';
import BotanicalIllustration, { IllustrationKind } from './art/BotanicalIllustration';

const steps: { title: 'tutorialWelcome' | 'tutorialGames' | 'tutorialLevels' | 'tutorialProgress'; body: 'tutorialWelcomeDescription' | 'tutorialGamesDescription' | 'tutorialLevelsDescription' | 'tutorialProgressDescription'; art: IllustrationKind; icon: string }[] = [
  { title: 'tutorialWelcome', body: 'tutorialWelcomeDescription', art: 'garden', icon: '❋' },
  { title: 'tutorialGames', body: 'tutorialGamesDescription', art: 'memory', icon: '▦' },
  { title: 'tutorialLevels', body: 'tutorialLevelsDescription', art: 'crystal', icon: '✦' },
  { title: 'tutorialProgress', body: 'tutorialProgressDescription', art: 'daily', icon: '★' },
];

export default function OnboardingOverlay() {
  const { progress, ready, markOnboardingComplete } = useProgress();
  if (!ready || progress.onboardingCompleted) return null;
  return <OnboardingFlow onFinish={markOnboardingComplete} />;
}

function OnboardingFlow({ onFinish }: { onFinish: () => void }) {
  const styles = useThemedStyles(createStyles);
  const { width } = useWindowDimensions();
  const { t } = useLanguage();
  const [stepIndex, setStepIndex] = useState(0);
  const [entrance] = useState(() => new Animated.Value(0));
  const step = steps[stepIndex];
  const compact = width < 390;

  useEffect(() => {
    entrance.setValue(0);
    Animated.timing(entrance, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance, stepIndex]);

  const finish = () => onFinish();
  const next = () => {
    if (stepIndex === steps.length - 1) finish();
    else setStepIndex((current) => current + 1);
  };

  const slideStyle = {
    opacity: entrance,
    transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={finish}
      transparent
      visible
    >
      <SafeAreaView style={styles.backdrop} edges={['top', 'bottom']}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.stepLabel}>{t.tutorialStep.replace('{current}', String(stepIndex + 1)).replace('{total}', String(steps.length))}</Text>
            <Pressable accessibilityRole="button" onPress={finish} hitSlop={10} style={styles.skipButton}>
              <Text style={styles.skipText}>{t.tutorialSkip}</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Animated.View style={[styles.stepContent, slideStyle]}>
              <View style={[styles.illustrationWell, compact && styles.illustrationWellCompact]}>
                <View style={styles.illustrationAura} />
                <BotanicalIllustration kind={step.art} size={compact ? 116 : 142} />
                <View style={styles.illustrationBadge}><Text style={styles.illustrationBadgeText}>{step.icon}</Text></View>
              </View>
              <Text style={styles.title}>{t[step.title]}</Text>
              <Text style={styles.description}>{t[step.body]}</Text>
              <View style={styles.progressDots} accessibilityLabel={t.tutorialStep.replace('{current}', String(stepIndex + 1)).replace('{total}', String(steps.length))}>
                {steps.map((_item, index) => (
                  <View key={index} style={[styles.progressDot, index === stepIndex && styles.progressDotActive]} />
                ))}
              </View>
              <View style={styles.tipsRow}>
                <View style={styles.tipPill}><Text style={styles.tipIcon}>✦</Text><Text style={styles.tipText}>{t.xp}</Text></View>
                <View style={styles.tipPill}><Text style={styles.tipIcon}>★</Text><Text style={styles.tipText}>{t.stars}</Text></View>
                <View style={styles.tipPill}><Text style={styles.tipIcon}>🌿</Text><Text style={styles.tipText}>{t.progress}</Text></View>
              </View>
            </Animated.View>
          </ScrollView>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={stepIndex === 0}
              onPress={() => setStepIndex((current) => Math.max(0, current - 1))}
              style={[styles.backButton, stepIndex === 0 && styles.backButtonDisabled]}
            >
              <Text style={[styles.backText, stepIndex === 0 && styles.backTextDisabled]}>{t.tutorialBack}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={next} style={styles.nextButton}>
              <Text style={styles.nextText}>{stepIndex === steps.length - 1 ? t.tutorialGetStarted : t.tutorialNext}  →</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: 'rgba(22, 37, 30, 0.64)' },
  card: { width: '100%', maxWidth: 520, maxHeight: '94%', borderRadius: radius.large, padding: 20, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  skipButton: { minHeight: 40, minWidth: 54, alignItems: 'center', justifyContent: 'center' },
  skipText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  stepContent: { alignItems: 'center', paddingHorizontal: 6, paddingTop: 4, paddingBottom: 12 },
  illustrationWell: { width: 190, height: 178, alignItems: 'center', justifyContent: 'center', marginTop: 6, marginBottom: 12 },
  illustrationWellCompact: { width: 160, height: 146 },
  illustrationAura: { position: 'absolute', width: 152, height: 152, borderRadius: 76, backgroundColor: colors.greenSoft },
  illustrationBadge: { position: 'absolute', right: 18, bottom: 16, width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldSoft, borderWidth: 2, borderColor: colors.paper },
  illustrationBadgeText: { color: colors.forest, fontSize: 20, fontWeight: '900' },
  title: { color: colors.ink, fontSize: 25, lineHeight: 31, fontWeight: '900', textAlign: 'center', maxWidth: 400, marginTop: 4 },
  description: { color: colors.muted, fontSize: 15, lineHeight: 23, textAlign: 'center', maxWidth: 410, marginTop: 10 },
  progressDots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 21 },
  progressDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: colors.line },
  progressDotActive: { width: 23, backgroundColor: colors.sage },
  tipsRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 20 },
  tipPill: { minHeight: 34, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, backgroundColor: colors.greenSoft },
  tipIcon: { color: colors.gold, fontSize: 14 },
  tipText: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line },
  backButton: { minHeight: 48, minWidth: 88, paddingHorizontal: 16, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardSoft },
  backButtonDisabled: { opacity: 0.45 },
  backText: { color: colors.forest, fontSize: 14, fontWeight: '800' },
  backTextDisabled: { color: colors.muted },
  nextButton: { flex: 1, minHeight: 50, paddingHorizontal: 18, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.forest },
  nextText: { color: colors.primaryText, fontSize: 14, fontWeight: '900' },
});
