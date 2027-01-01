/**
 * 古寺區參拜面板與 108 除夜鐘雙模式面板的中英雙語文案（純資料）。
 *
 * `.tsx` 不得留下任何中文常值：面板、步驟彈窗、鐘樓玩法全部讀這張表。
 * 英文一律為自然翻譯，零中文殘留。
 */
import type { ActiveLocale } from '../../i18n/types';

export interface TempleRitualCopy {
  /** 右側面板。 */
  panelTitle: string;
  panelMode: string;
  panelBadge: string;
  panelNote: string;
  panelSwitchHint: string;
  panelDone: string;
  panelCurrent: string;
  panelLocked: string;
  panelGoshuin: string;
  panelGoshuinOwned: string;
  /** 步驟彈窗。 */
  stepTitle: string;
  /** 「目前參拜」的古剎名稱前綴（後面接古剎名）。 */
  stepTempleLabel: string;
  stepPhraseLabel: string;
  stepGestureButton: string;
  stepGestureDone: string;
  /** 特寫演出期間畫面角落的小提示（彈窗收合時只留這一行）。 */
  gestureFocusHint: string;
  stepNext: string;
  /** 動作演出中提醒玩家「下一步」仍可按。 */
  stepNextHint: string;
  stepFinish: string;
  stepClose: string;
  stepBellButton: string;
  stepSealButton: string;
  stepSealOwned: string;
  noClapBadge: string;
  /** 鐘樓面板。 */
  bellTitle: string;
  bellIntro: string;
  bellModeQuiz: string;
  bellModeHand: string;
  bellProgress: string;
  bellHandProgress: string;
  bellQuestion: string;
  bellCorrect: string;
  bellWrong: string;
  bellHint: string;
  bellNext: string;
  bellReplay: string;
  bellFinalPrompt: string;
  bellFinalButton: string;
  bellPurified: string;
  bellHandHint: string;
  bellStrikeButton: string;
  bellAscetic: string;
  bellAsceticReward: string;
  bellClose: string;
  bellSoundHint: string;
  bellWordsTitle: string;
  /** 通用。 */
  close: string;
  coins: string;
}

export const TEMPLE_RITUAL_COPY: Record<ActiveLocale, TempleRitualCopy> = {
  'zh-TW': {
    panelTitle: '參拜動線・古寺五步',
    panelMode: '古剎五步',
    panelBadge: '沿石板參道依序參拜',
    panelNote: '點任一步可快捷跳轉並演出 3D 禮儀動作；寺廟不拍手，實際作法依現場公告為準。',
    panelSwitchHint: '山門一禮 ➔ 常香爐撥煙 ➔ 108 除夜鐘 ➔ 大本堂合掌（不拍手）➔ 納經所領御朱印。',
    panelDone: '已完成',
    panelCurrent: '進行中',
    panelLocked: '先完成前一步',
    panelGoshuin: '領取御朱印・{coins} 枚旅行金幣',
    panelGoshuinOwned: '御朱印已收藏',
    stepTitle: '古寺參拜',
    stepTempleLabel: '目前參拜',
    stepPhraseLabel: '日文祈福語',
    stepGestureButton: '演出 3D 禮儀動作',
    stepGestureDone: '動作演出中…',
    gestureFocusHint: '正在演出禮儀動作…',
    stepNext: '下一步 →',
    stepNextHint: '（可以隨時按「下一步 →」繼續）',
    stepFinish: '完成五步參拜',
    stepClose: '關閉',
    stepBellButton: '前往鐘樓敲 108 除夜鐘',
    stepSealButton: '向僧侶領取御朱印',
    stepSealOwned: '這座古剎的御朱印已收藏',
    noClapBadge: '合掌不拍手',
    bellTitle: '弁天山鐘樓・108 除夜鐘',
    bellIntro: '一百零八煩惱，一聲一聲淨化。答題或親手連敲都能推進除夜鐘。',
    bellModeQuiz: '模式① 百八煩惱淨化・日文快問快答',
    bellModeHand: '模式② 親手連敲・除夜苦行僧',
    bellProgress: '除夜鐘進度',
    bellHandProgress: '親手連敲',
    bellQuestion: '第 {n} 問 / 共 {total} 問',
    bellCorrect: '答對了，撞鐘一次，煩惱消散。',
    bellWrong: '再想想：{hint}',
    bellHint: '提示',
    bellNext: '下一題 →',
    bellReplay: '再修一次百八煩惱',
    bellFinalPrompt: '煩惱已淨化 107 下，最後一下留給你親手敲響。',
    bellFinalButton: '親手敲響第 108 響新年鐘聲',
    bellPurified: '百八煩惱盡淨，新年祝福降臨。',
    bellHandHint: '隨時可以親手敲鐘，每敲一下消散一個日文煩惱詞。',
    bellStrikeButton: '親手敲鐘',
    bellAscetic: '隱藏稱號解鎖',
    bellAsceticReward: '額外獲得 108 枚旅行金幣',
    bellClose: '離開鐘樓',
    bellSoundHint: '青銅梵鐘的鐘聲由瀏覽器即時合成，沒有使用任何音檔。',
    bellWordsTitle: '消散的煩惱',
    close: '關閉',
    coins: '旅行金幣',
  },
  en: {
    panelTitle: 'Worship Route · Temple in Five Steps',
    panelMode: 'Temple in five steps',
    panelBadge: 'Walk the stone approach in order',
    panelNote: 'Tap a step to jump there and play its 3D etiquette gesture. Temples never clap; follow on-site notices for real practice.',
    panelSwitchHint: 'Gate bow → incense smoke → 108 New Year bells → gassho at the main hall (no clapping) → goshuin at the seal office.',
    panelDone: 'Done',
    panelCurrent: 'In progress',
    panelLocked: 'Finish the previous step first',
    panelGoshuin: 'Receive the goshuin · {coins} coins',
    panelGoshuinOwned: 'Goshuin collected',
    stepTitle: 'Temple visit',
    stepTempleLabel: 'Now visiting',
    stepPhraseLabel: 'Japanese blessings',
    stepGestureButton: 'Play the 3D gesture',
    stepGestureDone: 'Gesture playing…',
    gestureFocusHint: 'Playing the etiquette gesture…',
    stepNext: 'Next step →',
    stepNextHint: '(you can tap “Next step →” at any time)',
    stepFinish: 'Finish the five steps',
    stepClose: 'Close',
    stepBellButton: 'Ring the 108 New Year bells',
    stepSealButton: 'Receive the goshuin from the monk',
    stepSealOwned: 'This temple’s goshuin is already collected',
    noClapBadge: 'Palms together, no clapping',
    bellTitle: 'Benzaiten Bell Tower · 108 New Year Bells',
    bellIntro: 'One hundred and eight worries, cleared one stroke at a time. Answer questions or strike the bell by hand.',
    bellModeQuiz: 'Mode 1 — Purify the 108 worries: Japanese quiz',
    bellModeHand: 'Mode 2 — Strike by hand: New Year ascetic',
    bellProgress: 'Bell progress',
    bellHandProgress: 'Hand strikes',
    bellQuestion: 'Question {n} of {total}',
    bellCorrect: 'Correct — one strike, one worry gone.',
    bellWrong: 'Not yet: {hint}',
    bellHint: 'Hint',
    bellNext: 'Next question →',
    bellReplay: 'Purify the 108 worries again',
    bellFinalPrompt: 'One hundred and seven worries are cleared. The final stroke is yours.',
    bellFinalButton: 'Ring the 108th New Year bell yourself',
    bellPurified: 'All 108 worries are cleared. A New Year blessing arrives.',
    bellHandHint: 'You can strike at any time; every stroke dissolves one Japanese worry word.',
    bellStrikeButton: 'Strike the bell',
    bellAscetic: 'Hidden title unlocked',
    bellAsceticReward: 'Bonus: 108 travel coins',
    bellClose: 'Leave the bell tower',
    bellSoundHint: 'The bronze bell tone is synthesised in the browser; no audio files are used.',
    bellWordsTitle: 'Worries dissolving',
    close: 'Close',
    coins: 'travel coins',
  },
};

export function templeRitualCopy(locale: ActiveLocale): TempleRitualCopy {
  return TEMPLE_RITUAL_COPY[locale] ?? TEMPLE_RITUAL_COPY['zh-TW'];
}

/** 樣板填空：`{n}`／`{total}`／`{hint}` 由呼叫端帶入。 */
export function templeRitualFill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (
    key in values ? String(values[key]) : match
  ));
}
