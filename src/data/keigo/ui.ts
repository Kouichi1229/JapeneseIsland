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
  actComplete: '本幕完成',
  nextStop: '前往茶街的下一站。',
  backToStreet: '回到茶街',
  stationActs: '敬語幕次',
  walkHint: '點擊站點開始敬語對話 · WASD／方向鍵移動 · Esc 返回',
  insideShop: '店內',
  talkToKeeper: '和店員說話',
  stepOutside: '走出店面',
  tapToEnter: '點擊進店',
  shopWalkHint: 'WASD／方向鍵或點地板在店內走動 · 點店員開始對話',
  progress: (answered: number, total: number) => `進度 ${answered} / ${total}`,
  questionProgress: (current: number, total: number) => `第 ${current} 題 / 共 ${total} 題`,
  nextAct: (actId: number) => `前往第 ${actId} 幕`,
  startDialogueAt: (name: string) => `在${name}開始對話`,
};
