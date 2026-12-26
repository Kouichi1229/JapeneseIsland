/**
 * 「重聽語音」的目標解析（純函式，不碰 React／瀏覽器 API）。
 *
 * 對話框一次只會顯示一種台詞：情境練習句、日常閒聊句或純閒聊句。
 * 每個模式只認自己那一句的 ID——特別是「純閒聊・無限」模式，
 * 即使快取裡還留著舊的 dailyChats／情境 ID，也必須精準重播當前純閒聊句，
 * 不得退回任何舊台詞。
 */

import type { LoveNpcId } from '../types';

/** 對話框目前顯示的台詞來源。 */
export type LoveReplayMode = 'scenario' | 'daily' | 'casual';

export type LoveReplayTarget = {
  npcId: LoveNpcId;
  /** 要交給 `playLoveVoice` 的台詞 ID。 */
  lineId: string;
  source: LoveReplayMode;
};

/** 畫面上正在顯示的一句台詞（元件回報給對話框的原始資料）。 */
export type LoveSpokenLine = {
  id: string;
  lineJa: string;
};

export type LoveReplayCandidates = {
  npcId: LoveNpcId;
  mode: LoveReplayMode;
  /** 當前顯示的純閒聊句 ID（只有 casual 模式會用到）。 */
  casualLineId?: string | null;
  /** 當前顯示的日常閒聊句 ID（只有 daily 模式會用到）。 */
  dailyLineId?: string | null;
  /** 當前顯示的情境句或已選選項回覆 ID（只有 scenario 模式會用到）。 */
  scenarioLineId?: string | null;
};

function usableId(id: string | null | undefined): string | null {
  return typeof id === 'string' && id.length > 0 ? id : null;
}

/**
 * 解析「重聽語音」要播放哪一句。
 *
 * 模式之間嚴格互斥：純閒聊模式絕不採用 daily／scenario 的殘留 ID，
 * 沒有對應台詞時回傳 `null`（按鈕應維持停用狀態），而不是亂播上一句。
 */
export function resolveLoveReplayTarget({
  npcId,
  mode,
  casualLineId,
  dailyLineId,
  scenarioLineId,
}: LoveReplayCandidates): LoveReplayTarget | null {
  const candidate = mode === 'casual'
    ? casualLineId
    : mode === 'daily'
      ? dailyLineId
      : scenarioLineId;
  const lineId = usableId(candidate);
  return lineId ? { npcId, lineId, source: mode } : null;
}
