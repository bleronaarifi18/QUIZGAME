import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '../locales/LanguageContext';
import { ProgressProvider, useProgress } from '../storage/ProgressContext';
import { GameAudioProvider } from '../audio/GameAudioContext';
import OnboardingOverlay from '../components/OnboardingOverlay';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <LanguageProvider>
          <GameAudioProvider>
            <ThemedStatusBar />
            <Stack screenOptions={{ headerShown: false }} />
            <OnboardingOverlay />
          </GameAudioProvider>
        </LanguageProvider>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}

function ThemedStatusBar() {
  const { progress } = useProgress();
  return <StatusBar animated style={progress.themeMode === 'dark' ? 'light' : 'dark'} />;
}
