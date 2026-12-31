/**
 * 金澤茶街敬語浮層的繁中 UI 文案（純資料）。
 *
 * 英文模式由元件內的 `english` 分支處理；繁中字串集中在這裡，
 * 讓 .tsx 只負責畫面，也避免英文語系掃描把介面字串誤判成殘留中文。
 */

export const KEIGO_UI = {
  sealGlyph: '印',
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
  backToStreet: '回到茶街',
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
};
