/**
 * 白川鄉冬夜・假設句型實境對話的純資料型別。
 *
 * 只描述劇本結構：誰說話、玩家可以選哪三句、選錯時 NPC 的表情與反應、
 * 答對後的知識點與句型公式。不引入 React、瀏覽器 API 或 Three.js。
 */

/** 主線第 1～6 站，加上分區 B 的村長進階挑戰。 */
export type ShirakawaLessonId =
  | 'station-1'
  | 'station-2'
  | 'station-3'
  | 'station-4'
  | 'station-5'
  | 'station-6'
  | 'chief-challenge';

/** correct：劇情前進；nearMiss：文法接近但用法不對；joke：白目搞笑。 */
export type ShirakawaOptionKind = 'correct' | 'nearMiss' | 'joke';

export interface ShirakawaOption {
  id: string;
  kind: ShirakawaOptionKind;
  labelJa: string;
  labelZh: string;
  labelEn: string;
  /** 選錯後飛到 NPC 頭頂的 Emoji 氣泡。 */
  emoji: string;
  /** 選錯後 NPC 的微動作：歪頭困惑或驚訝後退；正確選項不需要。 */
  motion?: 'tiltHead' | 'stepBack';
  reactionJa?: string;
  reactionZh?: string;
  reactionEn?: string;
  /** 選錯提示語音（`public/audio/shirakawa/` 檔名不含副檔名）；缺檔時靜默。 */
  reactionVoice?: string;
}

/** 情境標籤：這一句是對誰說、站在什麼立場。 */
export interface ShirakawaContext {
  partnerZh: string;
  partnerEn: string;
  goalZh: string;
  goalEn: string;
}

/** 假設句型積木：例句用【】標出接續關鍵，pattern 是一行白話公式。 */
export interface ShirakawaFormula {
  exampleJa: string;
  exampleZh: string;
  exampleEn: string;
  patternZh: string;
  patternEn: string;
}

export interface ShirakawaQuestion {
  id: string;
  /** 對話浮層一打開就自動播放的 NPC 語音。 */
  npcVoice?: string;
  npcLineJa: string;
  npcLineZh: string;
  npcLineEn: string;
  promptZh: string;
  promptEn: string;
  options: ShirakawaOption[];
  /** 選對後加碼播放的整句語音（展望台老爺爺的「その通りじゃ。」）。 */
  successVoice?: string;
  /** 選對後 NPC 的回應台詞與頭頂氣泡。 */
  successJa: string;
  successZh: string;
  successEn: string;
  successEmoji: string;
  knowledgeZh: string;
  knowledgeEn: string;
  context: ShirakawaContext;
  formula: ShirakawaFormula;
}

export interface ShirakawaLesson {
  id: ShirakawaLessonId;
  /** 主線站點序號；村長挑戰為 null。 */
  station: number | null;
  npcId: string;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  emoji: string;
  /** 挑戰開場白：只在村長挑戰的第一題上方顯示，並自動播放開場語音。 */
  opening?: {
    ja: string;
    zh: string;
    en: string;
    voice?: string;
  };
  questions: ShirakawaQuestion[];
}
