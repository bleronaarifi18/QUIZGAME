import { DailyRewardClaim } from './progress';

export const DAILY_REWARD_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const STREAK_RESET_MS = 48 * 60 * 60 * 1000;
export const DAILY_REWARD_XP = [50, 75, 100, 125, 150, 200, 300] as const;

export type DailyRewardStatus = {
  available: boolean;
  nextDay: number;
  nextXp: number;
  remainingMs: number;
};

export function getDailyRewardStatus(
  now: number,
  lastClaimAt: number | null,
  lastCycleDay: number,
): DailyRewardStatus {
  if (lastClaimAt === null) {
    return { available: true, nextDay: 1, nextXp: DAILY_REWARD_XP[0], remainingMs: 0 };
  }

  const elapsedMs = Math.max(0, now - lastClaimAt);
  const available = elapsedMs >= DAILY_REWARD_COOLDOWN_MS;
  const remainingMs = Math.max(0, DAILY_REWARD_COOLDOWN_MS - elapsedMs);
  const nextDay = elapsedMs > STREAK_RESET_MS ? 1 : (lastCycleDay % DAILY_REWARD_XP.length) + 1;

  return {
    available,
    nextDay,
    nextXp: DAILY_REWARD_XP[nextDay - 1],
    remainingMs,
  };
}

export function makeDailyRewardClaim(
  now: number,
  lastClaimAt: number | null,
  lastCycleDay: number,
): DailyRewardClaim {
  const status = getDailyRewardStatus(now, lastClaimAt, lastCycleDay);
  return { day: status.nextDay, xp: status.nextXp, claimedAt: now };
}

export function formatRewardCountdown(remainingMs: number) {
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':');
}
