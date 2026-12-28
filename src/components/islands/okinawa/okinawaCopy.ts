import type { ActiveLocale } from '../../../i18n/types';

/**
 * 沖繩旅行島的介面文案。
 *
 * 不經過全站 `t()`：這裡的文案較長、含施工中與跟讀流程，直接依 locale
 * 回傳完整字串，確保英文模式不會殘留中文。範例句、招呼語與紀念品日文名
 * 仍保持日文，這是語言學習內容。
 */
export interface OkinawaCopy {
  backToMap: string;
  backToExploration: string;
  underConstruction: {
    badge: string;
    title: string;
    body: string;
    codeLabel: string;
    placeholder: string;
    submit: string;
    wrong: string;
    hint: string;
    ownerNote: string;
  };
  header: {
    eyebrow: string;
    title: string;
    subtitle: string;
    progress: (done: number, total: number) => string;
    book: string;
    reset: string;
    adminBadge: string;
    expand: string;
    collapse: string;
  };
  levels: {
    title: string;
    hint: string;
    completed: string;
    current: string;
    locked: string;
    comingSoon: string;
    talk: string;
    jump: string;
  };
  radar: {
    button: string;
    title: string;
    subtitle: string;
    maps: string;
    levels: string;
    teleport: string;
    done: string;
    close: string;
    hint: string;
    railTip: string;
  };
  hud: {
    near: string;
    pressTalk: string;
    moveHint: string;
    voiceCredit: string;
    loading: string;
    benchSit: string;
    benchStand: string;
  };
  follow: {
    title: string;
    example: string;
    meaning: string;
    listen: string;
    slowListen: string;
    start: string;
    listening: string;
    micDenied: string;
    micError: string;
    micUnsupported: string;
    micBlockedTitle: string;
    retryMic: string;
    useFallback: string;
    score: string;
    passed: string;
    failed: string;
    tryAgain: string;
    close: string;
    attempt: (count: number) => string;
    fallbackTitle: string;
    fallbackHint: string;
    slowTitle: string;
    slowDesc: string;
    kanaTitle: string;
    kanaDesc: string;
    listenTitle: string;
    listenDesc: string;
    fallbackNote: string;
    fallbackMasked: string;
    fallbackPassed: string;
    choosePrompt: string;
    correct: string;
    wrong: string;
    backToRetry: string;
    nextLevel: (order: number) => string;
    stay: string;
    finishToMap: string;
  };
  reward: {
    title: string;
    subtitle: string;
    equip: string;
    store: string;
    stored: string;
    coins: (amount: number) => string;
    grammar: (pattern: string) => string;
  };
  book: {
    title: string;
    total: (owned: number, total: number) => string;
    okinawaSection: string;
    passportSection: string;
    passportLocked: string;
    comingSoon: string;
    owned: string;
    close: string;
  };
}

const zh: OkinawaCopy = {
  backToMap: '← 回群島地圖',
  backToExploration: '← 回到沖繩探索島',
  underConstruction: {
    badge: '施工中',
    title: '沖繩旅行島・施工中',
    body: '紅瓦老街、石獅子與村民對話正在趕工。一般旅客目前無法登島；站長可輸入檢查碼先進來巡場。',
    codeLabel: '站長檢查碼',
    placeholder: '輸入站長檢查碼',
    submit: '開啟檢查權限',
    wrong: '檢查碼不正確，請再確認一次。',
    hint: '檢查碼由站長保管，請向站長索取。',
    ownerNote: '一般使用者會停留在這個施工中畫面，不會看到關卡與獎勵。',
  },
  header: {
    eyebrow: 'OKINAWA TRAVEL ISLAND · 南國紅瓦老街',
    title: '沖繩旅行島',
    subtitle: '走近村民聽一句沖繩日常日語，開麥跟讀，通過八關把紀念品收進旅行手冊。',
    progress: (done, total) => `通關 ${done} / ${total}`,
    book: '打開伴手禮圖鑑',
    reset: '重置檢查進度',
    adminBadge: '站長檢查模式',
    expand: '展開',
    collapse: '收合',
  },
  levels: {
    title: '旅遊關卡',
    hint: '沿四大分區地圖的石板步道散步，會依序遇見第 1～8 關村民；右上角清單可查看進度或快速前往。',
    completed: '已通關',
    current: '可挑戰',
    locked: '尚未開放',
    comingSoon: '施工中',
    talk: '跟村民對話',
    jump: '前往',
  },
  radar: {
    button: '導覽雷達',
    title: '沖繩觀光導覽雷達',
    subtitle: '四大分區地圖一鍵跨圖傳送，八個主線任務直接走到村民面前。',
    maps: '四大分區地圖（跨圖快速傳送）',
    levels: '八個主線任務',
    teleport: '傳送',
    done: '已完成',
    close: '關閉導覽雷達',
    hint: '傳送點一律避開建築與欄杆，散步探索與一鍵直達兩種玩法都保留。',
    railTip: '想欣賞前面展望風景與日本站員廣播？歡迎前往月台搭乘ゆいレール（僅需 20 金幣，新手不足額免費）！',
  },
  hud: {
    near: '靠近了',
    pressTalk: '按「開始跟讀」和村民練習',
    moveHint: '點擊地面移動，拖曳旋轉視角（WASD／搖桿也可）',
    voiceCredit: 'VOICEVOX:雀松朱司',
    loading: '紅瓦街景載入中…',
    benchSit: '坐下休息',
    benchStand: '起身繼續觀光',
  },
  follow: {
    title: '村民對話跟讀',
    example: '範例句',
    meaning: '中文意思',
    listen: '聽村民唸一次',
    slowListen: '放慢再聽一次',
    start: '開始跟讀',
    listening: '正在聽你說話…',
    micDenied: '瀏覽器沒有取得麥克風權限，請允許麥克風後再試。',
    micError: '語音辨識暫時無法使用，可以再試一次或使用備援。',
    micUnsupported: '此瀏覽器不支援日文語音辨識，請使用下方的三選一備援。',
    micBlockedTitle: '沒有偵測到麥克風',
    retryMic: '允許麥克風再試一次',
    useFallback: '改用三選一聽力備援',
    score: '跟讀分數',
    passed: '通過！',
    failed: '再靠近一點點，再試一次。',
    tryAgain: '再挑戰一次',
    close: '關閉對話',
    attempt: (count) => `第 ${count} 次挑戰`,
    fallbackTitle: '連續兩次沒過，換個方式試試',
    fallbackHint: '三選一備援不會複製另一套語音引擎，只調整練習方式。',
    slowTitle: '① 放慢再聽一次',
    slowDesc: '用較慢速度播放範例句，聽清楚每個音再跟讀。',
    kanaTitle: '② 顯示假名與羅馬拼音',
    kanaDesc: '把讀音提示打開，再挑戰一次。',
    listenTitle: '③ 改用聽力選擇題',
    listenDesc: '從三個句子中選出村民唸的那一句，答對也算通關。',
    fallbackNote: '備援模式通過後，紀念品一樣會解鎖。',
    fallbackMasked: '聽力作答中，範例句先遮住；請用上面的播放鈕作答。',
    fallbackPassed: '聽力備援通過',
    choosePrompt: '哪一句是村民剛剛唸的？',
    correct: '答對了！',
    wrong: '再聽一次，注意句尾。',
    backToRetry: '回到跟讀',
    nextLevel: (order) => `前往第 ${order} 關`,
    stay: '留在島上走走',
    finishToMap: '完成，回到群島地圖',
  },
  reward: {
    title: '獲得沖繩紀念品！',
    subtitle: '第一次通過關卡才會觸發，重複挑戰不會重複發放。',
    equip: '立即拿在手上（装備する）',
    store: '收進背包',
    stored: '已收進旅行手冊！',
    coins: (amount) => `金幣 +${amount}`,
    grammar: (pattern) => `文法圖鑑點亮：${pattern}`,
  },
  book: {
    title: '和風伴手禮圖鑑冊',
    total: (owned, total) => `已收藏 ${owned} / ${total}`,
    okinawaSection: '沖繩紀念館',
    passportSection: '冒險者護照・紀念卡',
    passportLocked: '完成八關收錄',
    comingSoon: '施工中',
    owned: '已收藏',
    close: '關閉圖鑑',
  },
};

const en: OkinawaCopy = {
  backToMap: '← Back to island map',
  backToExploration: '← Back to Okinawa explorer island',
  underConstruction: {
    badge: 'Under construction',
    title: 'Okinawa Travel Island · Under construction',
    body: 'The red-tile street, shisa and villager dialogue are still being built. Travellers cannot enter yet; the site owner can enter the inspection code to look around.',
    codeLabel: 'Owner inspection code',
    placeholder: 'Enter the owner inspection code',
    submit: 'Unlock inspection',
    wrong: 'That code is not correct. Please check it again.',
    hint: 'The site owner keeps this code; please ask them for it.',
    ownerNote: 'Regular visitors stay on this construction screen and never see the levels or rewards.',
  },
  header: {
    eyebrow: 'OKINAWA TRAVEL ISLAND · Red-tile southern street',
    title: 'Okinawa Travel Island',
    subtitle: 'Walk up to a villager, hear one everyday Okinawan phrase, repeat it with your mic, and clear all eight levels to fill your travel handbook.',
    progress: (done, total) => `Cleared ${done} / ${total}`,
    book: 'Open souvenir book',
    reset: 'Reset inspection progress',
    adminBadge: 'Owner inspection mode',
    expand: 'Expand',
    collapse: 'Collapse',
  },
  levels: {
    title: 'Travel levels',
    hint: 'Walk the stone paths of the four scene maps to meet villagers in levels 1–8 in order; the list on the right shows progress and quick jumps.',
    completed: 'Cleared',
    current: 'Ready',
    locked: 'Not open yet',
    comingSoon: 'Under construction',
    talk: 'Talk to villager',
    jump: 'Go',
  },
  radar: {
    button: 'Guide radar',
    title: 'Okinawa sightseeing guide radar',
    subtitle: 'Warp between the four scene maps and walk straight to any of the eight main-quest villagers.',
    maps: 'Four scene maps (cross-map warp)',
    levels: 'Eight main quests',
    teleport: 'Warp',
    done: 'Cleared',
    close: 'Close guide radar',
    hint: 'Every warp point avoids buildings and railings, so strolling and one-tap travel both stay available.',
    railTip: 'Want the front-row observation view and real Japanese station announcements? Ride the Yui Rail from any platform — only 20 coins, and free for beginners who are short on coins!',
  },
  hud: {
    near: 'Nearby',
    pressTalk: 'Press “Start follow-along” to practise with the villager',
    moveHint: 'Click the ground to move, drag to orbit (WASD / joystick also work)',
    voiceCredit: 'VOICEVOX:雀松朱司',
    loading: 'Loading the red-tile street…',
    benchSit: 'Sit and rest',
    benchStand: 'Stand up and keep exploring',
  },
  follow: {
    title: 'Villager dialogue follow-along',
    example: 'Example sentence',
    meaning: 'Meaning',
    listen: 'Hear the villager say it',
    slowListen: 'Listen again slowly',
    start: 'Start follow-along',
    listening: 'Listening to you…',
    micDenied: 'The browser did not get microphone permission. Please allow the mic and try again.',
    micError: 'Speech recognition is unavailable right now. Try again or use a fallback.',
    micUnsupported: 'This browser does not support Japanese speech recognition. Please use one of the three fallbacks below.',
    micBlockedTitle: 'No microphone detected',
    retryMic: 'Allow microphone and try again',
    useFallback: 'Use the listening fallback',
    score: 'Follow-along score',
    passed: 'Passed!',
    failed: 'Almost there — try once more.',
    tryAgain: 'Try again',
    close: 'Close dialogue',
    attempt: (count) => `Attempt ${count}`,
    fallbackTitle: 'Two misses in a row — try another way',
    fallbackHint: 'These fallbacks reuse the same scoring flow and only change how you practise.',
    slowTitle: '① Listen again slowly',
    slowDesc: 'Play the example at a slower speed and listen to each sound.',
    kanaTitle: '② Show kana and romaji',
    kanaDesc: 'Turn on the reading hints, then try again.',
    listenTitle: '③ Switch to a listening quiz',
    listenDesc: 'Choose the sentence the villager said; a correct choice also clears the level.',
    fallbackNote: 'Clearing through a fallback still unlocks the souvenir.',
    fallbackMasked: 'The example is hidden while you answer — use the play buttons above.',
    fallbackPassed: 'Listening fallback cleared',
    choosePrompt: 'Which sentence did the villager just say?',
    correct: 'Correct!',
    wrong: 'Listen again and watch the ending.',
    backToRetry: 'Back to follow-along',
    nextLevel: (order) => `Go to level ${order}`,
    stay: 'Stay on the island',
    finishToMap: 'Finish and back to the island map',
  },
  reward: {
    title: 'Okinawa souvenir unlocked!',
    subtitle: 'This appears only on the first clear; repeat attempts do not grant it again.',
    equip: 'Hold it now (装備する)',
    store: 'Put it in the bag',
    stored: 'Added to your travel handbook!',
    coins: (amount) => `Coins +${amount}`,
    grammar: (pattern) => `Grammar book lit up: ${pattern}`,
  },
  book: {
    title: 'Japanese Souvenir Illustrated Guide',
    total: (owned, total) => `Collected ${owned} / ${total}`,
    okinawaSection: 'Okinawa Souvenir Hall',
    passportSection: 'Adventurer passport · memorial cards',
    passportLocked: 'Clear all 8 levels',
    comingSoon: 'Under construction',
    owned: 'Collected',
    close: 'Close the book',
  },
};

export function getOkinawaCopy(locale: ActiveLocale): OkinawaCopy {
  return locale === 'en' ? en : zh;
}
