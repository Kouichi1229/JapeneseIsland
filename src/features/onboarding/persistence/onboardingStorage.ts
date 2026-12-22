import { islands } from '../../../data/islands';
import type {
  OnboardingDailyMinutes,
  OnboardingGoal,
  OnboardingLevel,
  StoredOnboardingRecommendation,
} from '../types';

/** 新手路線 v1 專用 key；既有 jli-onboarding-done 行為保持不變。 */
export const ONBOARDING_RECOMMENDATION_STORAGE_KEY = 'jli-onboarding-v1';

/** 首頁「開始今天的練習」浮窗：只記錄被收合的日期，隔天自動重新提醒。 */
export const ROUTE_CTA_DISMISSED_STORAGE_KEY = 'jli-route-cta-dismissed';

const ISLAND_IDS = new Set(islands.map((island) => island.id));
const GOALS: readonly OnboardingGoal[] = ['jlpt', 'travel', 'media', 'casual', 'review'];
const LEVELS: readonly OnboardingLevel[] = ['kana-weak', 'kana-ok', 'n4', 'n3plus'];
const DAILY_MINUTES: readonly OnboardingDailyMinutes[] = [5, 10, 20];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isStoredOnboardingRecommendation(
  value: unknown,
): value is StoredOnboardingRecommendation {
  if (!isRecord(value)) return false;

  const { goal, level, dailyMinutes, startIslandId, routeIslandIds, reasonText, completedAt } = value;

  if (!GOALS.includes(goal as OnboardingGoal)) return false;
  if (!LEVELS.includes(level as OnboardingLevel)) return false;
  if (!DAILY_MINUTES.includes(dailyMinutes as OnboardingDailyMinutes)) return false;
  if (typeof startIslandId !== 'string' || !ISLAND_IDS.has(startIslandId)) return false;
  if (typeof reasonText !== 'string' || reasonText.trim().length === 0) return false;
  if (typeof completedAt !== 'string' || Number.isNaN(Date.parse(completedAt))) return false;
  if (!Array.isArray(routeIslandIds) || routeIslandIds.length !== 3) return false;

  const route = routeIslandIds as unknown[];
  if (route.some((id) => typeof id !== 'string' || !ISLAND_IDS.has(id))) return false;
  if (new Set(route).size !== route.length) return false;

  return true;
}

export function readOnboardingRecommendation(): StoredOnboardingRecommendation | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_RECOMMENDATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isStoredOnboardingRecommendation(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeOnboardingRecommendation(record: StoredOnboardingRecommendation): void {
  try {
    localStorage.setItem(ONBOARDING_RECOMMENDATION_STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* ignore quota / private mode errors */
  }
}

export function clearOnboardingRecommendation(): void {
  try {
    localStorage.removeItem(ONBOARDING_RECOMMENDATION_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function readRouteCtaDismissedDate(): string {
  try {
    return localStorage.getItem(ROUTE_CTA_DISMISSED_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function writeRouteCtaDismissedDate(date: string): void {
  try {
    localStorage.setItem(ROUTE_CTA_DISMISSED_STORAGE_KEY, date);
  } catch {
    /* ignore quota / private mode errors */
  }
}
