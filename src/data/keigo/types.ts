/**
 * 金澤茶街・敬語五幕的純資料型別。
 *
 * 只描述劇本結構，不引入 React、瀏覽器 API 或 Three.js。
 */

export type KeigoActId = 1 | 2 | 3 | 4 | 5;

export type KeigoStationId = 'wagashi' | 'tea-house' | 'inn' | 'meeting' | 'board';

/**
 * correct：標準答案，劇情前進。
 * knowledge：也正確但分寸不同，劇情前進並補一個知識點。
 * wrong：方向或對象錯誤，劇情停在原地，NPC 反應＋提示。
 */
export type KeigoOptionKind = 'correct' | 'knowledge' | 'wrong';

export interface KeigoOption {
  id: string;
  kind: KeigoOptionKind;
  /** 日文原句（第五幕為填空的接續詞）。 */
  labelJa: string;
  labelZh: string;
  labelEn: string;
  /** 選錯或知識點分支時的泡泡框 emoji。 */
  emoji: string;
  hintZh?: string;
  hintEn?: string;
  knowledgeZh?: string;
  knowledgeEn?: string;
}

export interface KeigoQuestion {
  id: string;
  /** `public/audio/kanazawa/` 底下的 NPC 語音檔名（不含副檔名）。 */
  npcVoice?: string;
  npcLineJa?: string;
  npcLineZh?: string;
  npcLineEn?: string;
  /** 選對時播放的整句語音（第五幕公告句）。 */
  answerVoice?: string;
  promptZh: string;
  promptEn: string;
  /** 第五幕填空句，`{answer}` 會換成玩家選的接續詞。 */
  blankJa?: string;
  blankZh?: string;
  blankEn?: string;
  options: KeigoOption[];
}

/** 情境標籤：這一句是對誰說、想達成什麼。 */
export interface KeigoContextPill {
  partnerZh: string;
  partnerEn: string;
  goalZh: string;
  goalEn: string;
}

/** 句型積木：例句以【】標出關鍵敬語詞彙，pattern 是一行白話公式。 */
export interface KeigoFormula {
  exampleJa: string;
  exampleZh: string;
  exampleEn: string;
  patternZh: string;
  patternEn: string;
}

/** 實境小動作演出徽章（端茶、端菓子、蓋印貼公告）。 */
export interface KeigoActionCue {
  emoji: string;
  labelZh: string;
  labelEn: string;
}

/** 每題的學習輔助：情境＋公式＋（選配）動作演出。 */
export interface KeigoCoaching {
  questionId: string;
  context: KeigoContextPill;
  formula: KeigoFormula;
  action?: KeigoActionCue;
  /** 知識點分支專用的對照公式：補充正確但分寸不同的說法。 */
  knowledgeFormula?: KeigoFormula;
}

export interface KeigoAct {
  id: KeigoActId;
  stationId: KeigoStationId;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  /** 站點與對話框使用的泡泡框 emoji。 */
  emoji: string;
  questions: KeigoQuestion[];
}
