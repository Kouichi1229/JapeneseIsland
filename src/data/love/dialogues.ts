/**
 * 戀愛心動島的劇本資料（純資料層）。
 *
 * 六位角色各六組情境（全島 36 組），涵蓋 N5～N2；每個選項都帶好感度增減、表情、
 * 中英雙語提示與反應台詞，以及簡短日文語氣解析。三選一固定為
 * `big`（+15）／`normal`（+5）／`blunder`（-5）；標記 `natural: false` 的
 * `blunder` 會被對話框收進網站既有的錯題複習本，並附角色專屬吐槽。
 * 角色題庫分檔放在 `data/love/dialogues/`，避免單檔超過 400 行。
 */
import type { LoveEmotion, LoveNpcId } from './types';
import { HARU_SCENARIOS } from './dialogues/haru';
import { MOMO_SCENARIOS } from './dialogues/momo';
import { REN_SCENARIOS } from './dialogues/ren';
import { KOTOHA_SCENARIOS } from './dialogues/kotoha';
import { SHION_SCENARIOS } from './dialogues/shion';
import { REINA_SCENARIOS } from './dialogues/reina';

export type LoveScenarioLevel = 'N5' | 'N4' | 'N3' | 'N2';

/** 日文台詞同時提供漢字與假名版本，讓玩家切換閱讀。 */
export type LoveText = { kanji: string; kana: string };

/** 三選一的語氣分級：大心動／普通／白目踩雷。 */
export type LoveScenarioKind = 'big' | 'normal' | 'blunder';

export type LoveScenarioOption = {
  id: string;
  kind?: LoveScenarioKind;
  labelJa: LoveText;
  /** false 代表不自然／失禮的回應，會收入錯題本。 */
  natural: boolean;
  delta: number;
  emotion: LoveEmotion;
  replyJa: string;
  replyZh: string;
  replyEn: string;
  grammarNoteZh: string;
  grammarNoteEn: string;
  /** 踩雷時角色忍不住的幽默吐槽。 */
  tsukkomiZh?: string;
  tsukkomiEn?: string;
};

export type LoveScenario = {
  id: string;
  npcId: LoveNpcId;
  level: LoveScenarioLevel;
  titleZh: string;
  titleEn: string;
  situationJa: LoveText;
  situationZh: string;
  situationEn: string;
  hintZh: string;
  hintEn: string;
  options: LoveScenarioOption[];
  /**
   * 是否已有 VOICEVOX 預錄語音；新擴充題目先以瀏覽器日文 TTS 朗讀。
   * 語音清單仍收錄全部情境，`false` 只代表待執行 `npm run audio:love` 補檔。
   * 未標記時視為 true。
   */
  hasVoice?: boolean;
};

export const LOVE_SCENARIOS: LoveScenario[] = [
  ...HARU_SCENARIOS,
  ...MOMO_SCENARIOS,
  ...REN_SCENARIOS,
  ...KOTOHA_SCENARIOS,
  ...SHION_SCENARIOS,
  ...REINA_SCENARIOS,
];

export const LOVE_SCENARIO_BY_ID = new Map<string, LoveScenario>(
  LOVE_SCENARIOS.map((scenario) => [scenario.id, scenario]),
);

export function loveScenariosForNpc(npcId: LoveNpcId): LoveScenario[] {
  return LOVE_SCENARIOS.filter((scenario) => scenario.npcId === npcId);
}

/** 錯題本題號；與對話框寫入 `markQuiz` 的 ID 必須一致。 */
export function loveScenarioQuizId(scenarioId: string): string {
  return `love:${scenarioId}`;
}
