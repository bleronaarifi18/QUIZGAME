export type AdPlacement = 'rewarded' | 'interstitial' | 'banner';
export type AdScreen = 'home' | 'games' | 'garden' | 'statistics' | 'profile' | 'settings' | 'dailyRewards' | 'game';

export type AdPolicyState = {
  adsConfigured: boolean;
  consentGranted: boolean;
  adFreePurchaseActive: boolean;
  gameInProgress: boolean;
  safeScreen: AdScreen;
  completedLevelsSinceInterstitial: number;
  lastInterstitialAt: number | null;
  lastRewardedAdAt: number | null;
};

const INTERSTITIAL_LEVEL_INTERVAL = 3;
const INTERSTITIAL_TIME_INTERVAL_MS = 12 * 60 * 1000;
const REWARDED_TIME_INTERVAL_MS = 30 * 60 * 1000;
const BANNER_SCREENS: AdScreen[] = ['home', 'games', 'garden', 'statistics', 'profile', 'settings', 'dailyRewards'];

/** Central policy gate for a real AdMob adapter; it never creates or simulates an ad. */
export function canRequestAd(placement: AdPlacement, now: number, state: AdPolicyState) {
  if (!state.adsConfigured || !state.consentGranted || state.adFreePurchaseActive || state.gameInProgress) return false;
  if (placement === 'banner') return BANNER_SCREENS.includes(state.safeScreen);

  if (placement === 'interstitial') {
    const hasWaited = state.lastInterstitialAt === null || now - state.lastInterstitialAt >= INTERSTITIAL_TIME_INTERVAL_MS;
    return state.completedLevelsSinceInterstitial >= INTERSTITIAL_LEVEL_INTERVAL && hasWaited;
  }

  return state.lastRewardedAdAt === null || now - state.lastRewardedAdAt >= REWARDED_TIME_INTERVAL_MS;
}
