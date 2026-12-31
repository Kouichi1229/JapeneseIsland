/**
 * 金澤茶街敬語浮層的繁中 UI 文案（純資料）。
 *
 * 英文模式由元件內的 `english` 分支處理；繁中字串集中在這裡，
 * 讓 .tsx 只負責畫面，也避免英文語系掃描把介面字串誤判成殘留中文。
 */

export const KEIGO_UI = {
  friendName: '朋友',
  npcLabel: 'NPC',
  defaultPlayerName: '旅人',
  closeDialogue: '關閉對話',
  replayVoice: '重聽語音',
  stampedNotice: '公告已蓋章貼上佈告板',
  correctAdvance: '正確，劇情往前。',
  continueLabel: '繼續',
  /** 街上主畫面的沉浸式標題與進度，不再出現「沙盒／幕次」。 */
  streetTitle: '茶屋街實境體驗',
  streetAriaLabel: '金澤・東茶屋街 茶屋街實境體驗',
  stationProgress: '見習進度',
  stationComplete: '本站見習完成',
  stationEyebrow: (index: number, total: number) => `金澤敬語見習 · 第 ${index} 站 / 共 ${total} 站`,
  nextStationHint: (name: string) => `請走出店面，前往下一站：${name}`,
  allStationsDone: '五站見習都完成了，請到河岸佈告欄看看公告。',
  walkHint: '點擊店面進店開始敬語對話 · WASD／方向鍵移動 · Esc 返回',
  insideShop: '店內',
  talkToKeeper: '和店員說話',
  stepOutside: '走出店面',
  /** 第五站純戶外互動：走到河岸佈告欄旁和朋友說話。 */
  boardApproach: '到河岸佈告欄找朋友',
  boardHint: '河岸佈告欄在等你：走近或點擊佈告欄，就能和朋友一起完成最後的公告。',
  shopWalkHint: 'WASD／方向鍵或點地板在店內走動 · 點店員開始對話',
  progress: (answered: number, total: number) => `進度 ${answered} / ${total}`,
  questionProgress: (current: number, total: number) => `第 ${current} 題 / 共 ${total} 題`,
  enterShopAt: (name: string) => `走進${name}`,
  /** 情境標籤：每題 NPC 台詞上方點出「對誰說」與「想達成什麼」。 */
  contextPartnerLabel: '對象',
  contextGoalLabel: '目標',
  /** 句型積木卡：例句關鍵敬語詞彙高亮，下面接一行白話公式。 */
  formulaEyebrow: '敬語核心結構',
  formulaLabel: '公式',
  /** 實境動作徽章：端菓子、接茶碗、蓋印貼公告。 */
  actionEyebrow: '實境動作',
  /** 完結公告：和紙毛筆告示牌與旅伴結尾。 */
  sealLines: ['金澤茶屋街', '見習修了'],
  friendAvatarLabel: '同行朋友頭像',
  replayFriendVoice: '重聽朋友語音',
  claimCertificate: '領取見習證書並返回主島',
};

/** 中英成對的介面文案：新增文案一律放這裡，英文版畫面不會殘留中文。 */
export interface KeigoUiText {
  zh: string;
  en: string;
}

export const KEIGO_UI_TEXT = {
  /** 知識點分支：文法正確但分寸不同，不再顯示「正確，劇情往前。」。 */
  knowledgeFeedbackTitle: {
    zh: '💡 文法正確！補充使用場域差異：',
    en: 'Grammatically Correct! Usage Nuance:',
  },
  /** 右上角收合式選單：離開茶屋街的出口收在這裡，並附二次確認。 */
  menuToggle: { zh: '≡ 選單', en: '≡ Menu' },
  menuTitle: { zh: '茶屋街選單', en: 'Chaya District menu' },
  menuClose: { zh: '關閉選單', en: 'Close menu' },
  leaveStreet: { zh: '← 返回敬語島', en: '← Back to Keigo Island' },
  leaveConfirmBody: {
    zh: '確定要離開茶屋街實境體驗嗎？未完成的見習進度將會重置',
    en: 'Leave the Chaya District immersion? Unfinished apprentice progress will be reset.',
  },
  leaveConfirmYes: { zh: '確定離開', en: 'Yes, leave' },
  leaveConfirmNo: { zh: '留在茶屋街', en: 'Stay here' },
  /** 店內左上角主按鈕：走出店面。 */
  exitShop: { zh: '走出店面', en: 'Step outside' },
  exitRingHint: {
    zh: '走進門口的金色光圈，或直接點箭頭，就能走出店面。',
    en: 'Step into the golden ring at the doorway, or tap the arrow, to leave the shop.',
  },
  /** 兩階段進度：五站完成後解鎖全街自由複習。 */
  freeReviewBadge: { zh: '見習修了・全街自由複習', en: 'Apprenticeship complete · Free review' },
  freeReviewHint: {
    zh: '五站都已解鎖，可自由進入任一店舖重溫對話。',
    en: 'All five stops are unlocked — step into any shop to replay its dialogue.',
  },
  reviewChip: { zh: '複習', en: 'Review' },
  reviewDone: {
    zh: '本站複習完成，可再走進其他店舖重溫。',
    en: 'Review complete. Step into any other shop whenever you like.',
  },
} satisfies Record<string, KeigoUiText>;

export function keigoUiText(entry: KeigoUiText, english: boolean): string {
  return english ? entry.en : entry.zh;
}
