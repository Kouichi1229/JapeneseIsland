/**
 * 純閒聊抽句引擎（純函式，不碰 React／瀏覽器 API）。
 *
 * 抽句順序：情境句優先 → 5% 稀有句 → 好感度四層輪替。
 * 四層輪替嚴格排除「昨日出現句」與「上一句」；同一天連續換話題時，
 * 優先挑今天還沒聊過的句子，整層聊完才回到今天已聊過的句子。
 */
import {
  loveCasualChatsFor,
  type LoveCasualChat,
  type LoveCasualChatSituation,
  type LoveCasualChatTier,
} from '../../../data/love/casualChats';
import type {
  LoveCasualChatNpcHistory,
  LoveIntimacyLevel,
  LoveNpcId,
} from '../types';

/** 稀有句觸發機率（5%）。 */
export const LOVE_CASUAL_RARE_CHANCE = 0.05;
/** 每個角色保留的今日已聊句數上限。 */
export const LOVE_CASUAL_TODAY_LIMIT = 24;
/** 連續登入幾天後開始出現「連續登入」情境句。 */
export const LOVE_CASUAL_STREAK_DAYS = 3;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export type LoveCasualChatRandom = () => number;

export type LoveCasualChatContext = {
  npcId: LoveNpcId;
  level: LoveIntimacyLevel;
  /** 這場對話的即時情境；換話題時傳 `null`，避免整場都停在情境句。 */
  situation?: LoveCasualChatSituation | null;
  history?: LoveCasualChatNpcHistory;
};

/** Lv.1→第一層、Lv.2→第二層、Lv.3→第三層、Lv.4/Lv.5→第四層。 */
export function loveCasualTierForLevel(level: LoveIntimacyLevel): LoveCasualChatTier {
  if (level <= 1) return 1;
  if (level === 2) return 2;
  if (level === 3) return 3;
  return 4;
}

/** 兩個 `YYYY-MM-DD` 之間的日數差；格式錯誤回傳 NaN。 */
export function loveCasualDayDiff(from: string, to: string): number {
  if (!DATE_PATTERN.test(from) || !DATE_PATTERN.test(to)) return Number.NaN;
  const start = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)));
  const end = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)));
  return Math.round((end - start) / 86_400_000);
}

export type LoveCasualSituationInput = {
  today: string;
  hour: number;
  history?: LoveCasualChatNpcHistory;
  /** 同一場對話剛發生的學習事件（答錯題目／答對情境練習）。 */
  hint?: 'grammar' | 'mistake' | null;
};

/**
 * 決定這場對話要觸發哪一種情境句。
 *
 * 學習事件最即時，其次才是久違回訪、連續登入，最後才是深夜與早晨。
 * 回訪定義為「隔了兩天以上才回來」，天天報到的玩家不會每天被回訪句洗版。
 */
export function loveCasualSituationFor({
  today,
  hour,
  history,
  hint = null,
}: LoveCasualSituationInput): LoveCasualChatSituation | null {
  if (hint === 'mistake' || hint === 'grammar') return hint;

  const lastSeen = history?.lastSeenDate ?? '';
  const gap = lastSeen ? loveCasualDayDiff(lastSeen, today) : Number.NaN;
  if (Number.isFinite(gap)) {
    if (gap >= 2) return 'revisit';
    if (gap === 1 && (history?.streak ?? 0) + 1 >= LOVE_CASUAL_STREAK_DAYS) return 'streak';
  }
  if (hour >= 22 || hour < 5) return 'night';
  if (hour >= 5 && hour < 10) return 'morning';
  return null;
}

/** 從清單裡均勻抽一句；`random` 可注入固定值方便測試。 */
function pickRandom(list: readonly LoveCasualChat[], random: LoveCasualChatRandom): LoveCasualChat | null {
  if (list.length === 0) return null;
  const raw = random();
  const index = Math.min(list.length - 1, Math.max(0, Math.floor(raw * list.length)));
  return list[index];
}

function pickWithout(
  list: readonly LoveCasualChat[],
  excluded: ReadonlySet<string>,
  random: LoveCasualChatRandom,
): LoveCasualChat | null {
  return pickRandom(list.filter((chat) => !excluded.has(chat.id)), random);
}

/**
 * 抽一句純閒聊台詞。
 *
 * @param context 角色、好感度層級、情境與該角色的輪替紀錄。
 * @param random 亂數來源（預設 Math.random）；單元測試可注入固定序列。
 */
export function pickLoveCasualChat(
  context: LoveCasualChatContext,
  random: LoveCasualChatRandom = Math.random,
): LoveCasualChat | null {
  const pool = loveCasualChatsFor(context.npcId);
  if (pool.length === 0) return null;

  const history = context.history;
  const blocked = new Set<string>(history?.yesterdayIds ?? []);
  if (history?.lastId) blocked.add(history.lastId);
  const seenToday = new Set<string>(history?.todayIds ?? []);
  const avoid = new Set<string>([...blocked, ...seenToday]);

  if (context.situation) {
    const situationPool = pool.filter((chat) => chat.kind === 'situation' && chat.situation === context.situation);
    const picked = pickWithout(situationPool, avoid, random) ?? pickWithout(situationPool, blocked, random);
    if (picked) return picked;
  }

  const rare = pool.find((chat) => chat.kind === 'rare') ?? null;
  if (rare && !blocked.has(rare.id) && !seenToday.has(rare.id) && random() < LOVE_CASUAL_RARE_CHANCE) {
    return rare;
  }

  const tier = loveCasualTierForLevel(context.level);
  const inTier = pool.filter((chat) => chat.kind === 'tier' && chat.tier === tier);
  const lowerTiers = pool.filter((chat) => chat.kind === 'tier' && (chat.tier ?? 0) < tier);

  return pickWithout(inTier, avoid, random)
    ?? pickWithout(inTier, blocked, random)
    ?? pickWithout(lowerTiers, avoid, random)
    ?? pickWithout(lowerTiers, blocked, random)
    ?? inTier[0]
    ?? lowerTiers[0]
    ?? pool[0];
}
