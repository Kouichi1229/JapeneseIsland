/**
 * 白川鄉・合掌村實境體驗的介面文案（繁中／英文）。
 *
 * 所有玩家可見字串集中在這裡；`.tsx` 不得留中文常值。
 * 玩家可見名稱一律使用「合掌村實境體驗 / Shirakawa-go Winter Immersion」，
 * 嚴禁出現「沙盒 / Sandbox」「幕次 / Act」等開發術語。
 */
import type { ShirakawaZoneId } from './zones';

export interface ShirakawaZoneCopy {
  title: string;
  subtitle: string;
}

export interface ShirakawaCopy {
  loading: string;
  eyebrow: string;
  title: string;
  intro: string;
  backToIsland: string;
  backToMap: string;
  zoneHeading: string;
  zoneProgress: string;
  busButton: string;
  busPanelTitle: string;
  busPanelHint: string;
  busDepart: string;
  busRiding: string;
  busArriving: string;
  busArrived: string;
  busSkip: string;
  close: string;
  enterInterior: string;
  exitInterior: string;
  interiorTitle: string;
  interiorHint: string;
  illuminationOn: string;
  illuminationOff: string;
  illuminationHint: string;
  observatoryUp: string;
  observatoryDown: string;
  photoToast: string;
  emaToast: string;
  pavilionToast: string;
  binocularToast: string;
  interactionHint: string;
  npcHint: string;
  joystickLabel: string;
  climbToast: string;
  npcStationProgress: string;
  npcTargetBadge: string;
  npcNotCurrent: string;
  npcFreeTalk: string;
  npcStationLocked: string;
  npcReplayHint: string;
  /** 點燈印章卡：主畫面左上角的進度膠囊與展開面板。 */
  stampCardLabel: string;
  stampCardProgress: string;
  stampCardTitle: string;
  stampCardHint: string;
  stampLocked: string;
  stampEarned: string;
  stampAllEarned: string;
  goldStampTitle: string;
  goldStampEarned: string;
  /** 假設句型對話浮層。 */
  replayVoice: string;
  continueLabel: string;
  correctAdvance: string;
  knowledgeLabel: string;
  nearMissTitle: string;
  jokeTitle: string;
  contextPartnerLabel: string;
  contextGoalLabel: string;
  formulaEyebrow: string;
  formulaLabel: string;
  questionProgress: string;
  playerNameFallback: string;
  stationEyebrow: string;
  challengeEyebrow: string;
  stationCompleteTitle: string;
  nextStationHint: string;
  allStationsDone: string;
  challengeCompleteTitle: string;
  challengeCompleteBody: string;
  finishStation: string;
  /** 分區 B 村長挑戰入口。 */
  chiefChallengeOpen: string;
  chiefChallengeHint: string;
  stationIndoorHint: string;
  freeReviewHint: string;
  /** 點燈大結局與和紙紀念證書。 */
  illuminationLocked: string;
  finaleToast: string;
  certificateClaim: string;
  certificateOwned: string;
  certificateReplayVoice: string;
  certificateHint: string;
  interiorExitHint: string;
  menuLabel: string;
  menuTitle: string;
  menuBackToIsland: string;
  menuBackToMap: string;
  menuCreditLabel: string;
  creditNote: string;
  menuConfirmHint: string;
  menuConfirmYes: string;
  menuConfirmNo: string;
  /** 村長語序重組拼圖。 */
  scramblePrompt: string;
  scrambleAnswerLabel: string;
  scramblePoolLabel: string;
  scrambleAnswerEmpty: string;
  scrambleTranslationLabel: string;
  scrambleClear: string;
  scrambleSubmit: string;
  scrambleWrongTitle: string;
  scrambleCorrectTitle: string;
  scrambleUsageTitle: string;
  scrambleChiefNod: string;
  scrambleClaimSeal: string;
  /** 金色合掌印章頒獎橫幅。 */
  goldSealBannerTitle: string;
  goldSealCoins: string;
  goldSealAlreadyOwned: string;
  portalHint: string;
  entryEyebrow: string;
  entryTitle: string;
  entryBody: string;
  entryButton: string;
  entryBadge: string;
  zones: Record<ShirakawaZoneId, ShirakawaZoneCopy>;
}

export const SHIRAKAWA_COPY: { zh: ShirakawaCopy; en: ShirakawaCopy } = {
  zh: {
    loading: '正在準備白川鄉雪夜…',
    eyebrow: '岐阜縣・白川鄉 荻町',
    title: '白川鄉・合掌村實境體驗',
    intro: '深藍夜空下走進覆雪的合掌村：巴士總站、和田家圍爐裏、八幡神社三小屋與相逢橋河岸，四個分區搭接駁巴士就能慢慢逛完。',
    backToIsland: '返回假設與條件島',
    backToMap: '返回群島地圖',
    zoneHeading: '目前分區',
    zoneProgress: '分區 {current} / {total}',
    busButton: '搭乘白川鄉接駁巴士',
    busPanelTitle: '接駁巴士・選擇下車分區',
    busPanelHint: '雪夜車程約 3.4 秒，沿途會經過覆雪的合掌屋與莊川。',
    busDepart: '發車',
    busRiding: '雪夜巴士行駛中',
    busArriving: '即將到站',
    busArrived: '已抵達',
    busSkip: '直接抵達',
    close: '關閉',
    enterInterior: '進入和田家',
    exitInterior: '走出和田家',
    interiorTitle: '和田家・圍爐裏座敷',
    interiorHint: '下沉式方形圍爐裏燃著橘紅炭火，鐵鍋掛在自在鉤上，榻榻米坐墊圍成一圈。',
    illuminationOn: '全村點燈',
    illuminationOff: '關閉點燈',
    illuminationHint: '雪夜點燈：兩岸合掌屋的暖金窗光會由近到遠依序亮起。',
    observatoryUp: '走上城跡展望台',
    observatoryDown: '回到巴士站',
    photoToast: '按下快門：三小屋與雪田的經典構圖已收進相簿。',
    emaToast: '在繪馬牆掛上一枚五角木繪馬，寫下今年想實現的心願。',
    pavilionToast: '木造小亭空著，據說村長之後會在這裡擺挑戰攤位。',
    binocularToast: '投入硬幣，望遠鏡裡的山谷聚落與莊川一覽無遺。',
    interactionHint: '點擊雪地或發光提示走過去，WASD／方向鍵也能移動',
    npcHint: '走到 NPC 面前或點擊對方／金色箭頭即可寒暄',
    joystickLabel: '虛擬搖桿：拖曳移動角色',
    climbToast: '沿木棧雪階走上城跡展望台，整座合掌聚落與莊川就在腳下。',
    npcStationProgress: '旅途站點 {current} / {total}',
    npcTargetBadge: '目前目標',
    npcNotCurrent: '目前旅途站點是 {name}，先去找他吧。',
    npcFreeTalk: '這位不是主線站點，可以自由打招呼。',
    npcStationLocked: '先完成前面的站點，再回來找這位村民。',
    npcReplayHint: '六站已完成，可以隨時重溫本站的假設句型。',
    stampCardLabel: '點燈印章',
    stampCardProgress: '點燈印章 {current} / {total}',
    stampCardTitle: '白川鄉點燈印章卡',
    stampCardHint: '每站對話完成會蓋下一枚印章，集滿六枚就能看見全村亮燈。',
    stampLocked: '尚未蓋章',
    stampEarned: '蓋下第 {current} 枚點燈印章！下一站：{next}',
    stampAllEarned: '第六枚點燈印章蓋下，全村燈火正在亮起。',
    goldStampTitle: '金色合掌達人印章',
    goldStampEarned: '九題全數通過，村長把金色合掌達人印章放到你手上。',
    replayVoice: '重聽語音',
    continueLabel: '繼續',
    correctAdvance: '正確，假設句型的接續成立。',
    knowledgeLabel: '知識點',
    nearMissTitle: '差一點點・再看一次接續',
    jokeTitle: '這樣說，對方愣住了',
    contextPartnerLabel: '對象',
    contextGoalLabel: '立場',
    formulaEyebrow: '假設句型接續',
    formulaLabel: '公式',
    questionProgress: '第 {current} 題 / 共 {total} 題',
    playerNameFallback: '旅人',
    stationEyebrow: '白川鄉冬夜旅程 · 第 {current} 站 / 共 {total} 站',
    challengeEyebrow: '分區 B・村長假設達人挑戰',
    stationCompleteTitle: '本站完成・點燈印章 +1',
    nextStationHint: '印章蓋好了，請前往下一站：{name}',
    allStationsDone: '六枚點燈印章全部集滿，請到相逢橋看全村亮燈。',
    challengeCompleteTitle: '村長挑戰通過・金色合掌達人印章',
    challengeCompleteBody: '九題 N2–N1 進階假設句型全數通過，村長笑著把金色印章交給你。',
    finishStation: '完成本站',
    chiefChallengeOpen: '挑戰假設達人',
    chiefChallengeHint: '走進分區 B 木亭找村長，隨時可以開始九題進階假設挑戰。',
    stationIndoorHint: '這一站的村民在和田家屋內，走到大門進屋就能開始對話。',
    freeReviewHint: '六站都完成了，可以隨時找任一站的村民重溫該站假設句型。',
    illuminationLocked: '全村點燈會在集滿六枚點燈印章後自動演出，也可以手動開關。',
    finaleToast: '點燈印章集滿！鏡頭拉遠，全村合掌屋正由近到遠亮起。',
    certificateClaim: '收下紀念證書',
    certificateOwned: '已收進冒險者護照',
    certificateReplayVoice: '重聽朋友結尾語音',
    certificateHint: '證書已寫入冒險者護照，全村自由複習同時解鎖。',
    interiorExitHint: '踩進門口光圈或點擊金色箭頭，也能走出和田家。',
    menuLabel: '≡ 選單',
    menuTitle: '雪夜合掌村選單',
    menuBackToIsland: '返回假設島',
    menuBackToMap: '返回群島地圖',
    menuCreditLabel: '語音 credit',
    creditNote: 'NPC 配音由下列 AI 聲優演出，玩家句只顯示文字。',
    menuConfirmHint: '離開雪夜合掌村，回到白川鄉假設島？',
    menuConfirmYes: '確定離開',
    menuConfirmNo: '繼續探索',
    scramblePrompt: '點擊下方和風語塊，依正確日文語序排成完整句子。',
    scrambleAnswerLabel: '作答拼句',
    scramblePoolLabel: '待選積木',
    scrambleAnswerEmpty: '點擊下方積木開始拼句',
    scrambleTranslationLabel: '句意對照',
    scrambleClear: '↺ 清空重排',
    scrambleSubmit: '確認語序',
    scrambleWrongTitle: '語序還要再調整',
    scrambleCorrectTitle: '語序正確・完整文法詳解',
    scrambleUsageTitle: '語氣與使用情境',
    scrambleChiefNod: '村長大笑點頭',
    scrambleClaimSeal: '領取達人印章',
    goldSealBannerTitle: '獲得「金色合掌達人印章」',
    goldSealCoins: '+200 金幣！',
    goldSealAlreadyOwned: '金色合掌印章已在冒險者護照裡（重複挑戰不再發放金幣）',
    portalHint: '走進光圈或點擊站牌，就能進入冬夜合掌村。',
    entryEyebrow: '岐阜縣・白川鄉 荻町',
    entryTitle: '合掌村實境體驗',
    entryBody: '穿過雪夜巴士站的木造候車亭，走進四大雪夜分區：城跡展望台、和田家圍爐裏、八幡神社三小屋與相逢橋河岸。',
    entryButton: '進入雪夜合掌村',
    entryBadge: '四大分區・接駁巴士',
    zones: {
      bus_observatory: {
        title: '北端巴士總站 ＆ 荻町城跡展望台',
        subtitle: '雪夜巴士站、木造候車亭與俯瞰山谷的城跡平台',
      },
      wada_village: {
        title: '和田家聚落 ＆ 室內圍爐裏',
        subtitle: '五棟合掌屋、雪道與可進屋的圍爐裏座敷',
      },
      shrine_three_houses: {
        title: '白川八幡神社 ＆ 忠兵衛三小屋',
        subtitle: '覆雪鳥居、石燈籠參道與經典三小屋拍照構圖',
      },
      deai_bridge: {
        title: '相逢橋河岸夜景',
        subtitle: '橫跨莊川的木造吊橋與對岸整片合掌村燈火',
      },
    },
  },
  en: {
    loading: 'Preparing the Shirakawa-go winter night…',
    eyebrow: 'GIFU · SHIRAKAWA-GO OGIMACHI',
    title: 'Shirakawa-go Winter Immersion',
    intro: 'Step into a snow-covered gassho village under a deep blue sky: the bus terminal, the Wada House irori, the Hachiman shrine and three houses, and the riverside Deai Bridge. Four districts, all connected by the shuttle bus.',
    backToIsland: 'Back to Condition Island',
    backToMap: 'Back to archipelago map',
    zoneHeading: 'Current district',
    zoneProgress: 'District {current} / {total}',
    busButton: 'Board the Shirakawa-go shuttle',
    busPanelTitle: 'Shuttle bus · choose your stop',
    busPanelHint: 'The snowy ride takes about 3.4 seconds past snow-laden gassho roofs and the Shokawa river.',
    busDepart: 'Depart',
    busRiding: 'Riding through the snowy night',
    busArriving: 'Arriving soon',
    busArrived: 'Arrived',
    busSkip: 'Skip to arrival',
    close: 'Close',
    enterInterior: 'Enter the Wada House',
    exitInterior: 'Leave the Wada House',
    interiorTitle: 'Wada House · Irori Room',
    interiorHint: 'A sunken square irori glows with orange coals, an iron pot hangs from the adjustable hook, and tatami cushions ring the hearth.',
    illuminationOn: 'Illuminate the village',
    illuminationOff: 'Turn off illumination',
    illuminationHint: 'Winter illumination: warm golden windows light up house by house, from nearest to farthest.',
    observatoryUp: 'Climb to the observatory',
    observatoryDown: 'Back to the bus stop',
    photoToast: 'Click! The classic three houses and snow field are saved to your album.',
    emaToast: 'You hang a pentagon ema plaque on the wall and write down a wish for the year.',
    pavilionToast: 'The timber pavilion stands empty; the village chief will set up a challenge stall here soon.',
    binocularToast: 'You drop in a coin and the whole valley village and the Shokawa river fill the lenses.',
    interactionHint: 'Tap the snow or a glowing marker to walk over, or use WASD / arrow keys',
    npcHint: 'Walk up to a villager, or tap them or the golden arrow, to say hello',
    joystickLabel: 'Virtual joystick: drag to move',
    climbToast: 'You climb the snow-covered timber steps; the whole gassho village and the Shokawa lie below.',
    npcStationProgress: 'Route stop {current} / {total}',
    npcTargetBadge: 'Current stop',
    npcNotCurrent: 'The current stop is {name}. Go and find them first.',
    npcFreeTalk: 'This villager is not on the main route, but you can still say hello.',
    npcStationLocked: 'Finish the earlier stops first, then come back to this villager.',
    npcReplayHint: 'All six stops are done, so you can revisit this stop’s patterns any time.',
    stampCardLabel: 'Light-up seals',
    stampCardProgress: 'Light-up seals {current} / {total}',
    stampCardTitle: 'Shirakawa-go light-up seal card',
    stampCardHint: 'Each finished conversation stamps one seal. Six seals light up the whole village.',
    stampLocked: 'Not stamped yet',
    stampEarned: 'Seal {current} stamped! Next stop: {next}',
    stampAllEarned: 'The sixth seal is stamped, and the village lights are coming on.',
    goldStampTitle: 'Golden Gassho Master Seal',
    goldStampEarned: 'All nine questions passed. The village chief hands you the golden gassho master seal.',
    replayVoice: 'Replay voice',
    continueLabel: 'Continue',
    correctAdvance: 'Correct. The hypothetical pattern fits and the story moves on.',
    knowledgeLabel: 'Key point',
    nearMissTitle: 'So close · check the connection again',
    jokeTitle: 'That one made them stare',
    contextPartnerLabel: 'Partner',
    contextGoalLabel: 'Stance',
    formulaEyebrow: 'Hypothetical pattern',
    formulaLabel: 'Formula',
    questionProgress: 'Question {current} / {total}',
    playerNameFallback: 'Traveller',
    stationEyebrow: 'SHIRAKAWA WINTER ROUTE · STOP {current} / {total}',
    challengeEyebrow: 'DISTRICT B · VILLAGE CHIEF CHALLENGE',
    stationCompleteTitle: 'Stop complete · Light-up seal +1',
    nextStationHint: 'Seal stamped. Please head to the next stop: {name}',
    allStationsDone: 'All six light-up seals are collected. Go to Deai Bridge to see the village light up.',
    challengeCompleteTitle: 'Challenge cleared · Golden Gassho Master Seal',
    challengeCompleteBody: 'All nine N2–N1 hypothetical questions are correct, and the chief hands you the golden seal with a grin.',
    finishStation: 'Finish this stop',
    chiefChallengeOpen: 'Take the hypothetical challenge',
    chiefChallengeHint: 'Walk into the District B timber stall to start the nine-question advanced hypothetical challenge any time.',
    stationIndoorHint: 'This stop’s villager is inside the Wada House. Step through the door to start the conversation.',
    freeReviewHint: 'All six stops are done, so you can revisit any stop and replay its patterns.',
    illuminationLocked: 'The full illumination plays automatically after six seals, and you can also switch it by hand.',
    finaleToast: 'All seals collected! The camera pulls back as the gassho houses light up from near to far.',
    certificateClaim: 'Keep this certificate',
    certificateOwned: 'Kept in your Adventurer Passport',
    certificateReplayVoice: 'Replay the friend’s closing voice',
    certificateHint: 'The certificate is saved in your Adventurer Passport, and free review is unlocked.',
    interiorExitHint: 'Step into the doorway ring or tap the golden arrow to leave the Wada House.',
    menuLabel: '≡ Menu',
    menuTitle: 'Snowy Gassho Village menu',
    menuBackToIsland: 'Back to the Shirakawa island',
    menuBackToMap: 'Back to archipelago map',
    menuCreditLabel: 'Voice credits',
    creditNote: 'NPC lines are voiced by the AI actors below; player lines stay text-only.',
    menuConfirmHint: 'Leave the snowy village and return to the Shirakawa island?',
    menuConfirmYes: 'Leave',
    menuConfirmNo: 'Keep exploring',
    scramblePrompt: 'Tap the Japanese word tiles below and arrange them in the correct order.',
    scrambleAnswerLabel: 'Your sentence',
    scramblePoolLabel: 'Word tiles',
    scrambleAnswerEmpty: 'Tap a tile below to start building',
    scrambleTranslationLabel: 'Meaning',
    scrambleClear: '↺ Clear and reshuffle',
    scrambleSubmit: 'Check the order',
    scrambleWrongTitle: 'The order needs another look',
    scrambleCorrectTitle: 'Order correct · Full grammar breakdown',
    scrambleUsageTitle: 'Tone and when to use it',
    scrambleChiefNod: 'The chief laughs and nods',
    scrambleClaimSeal: 'Claim the master seal',
    goldSealBannerTitle: '“Golden Gassho Master Seal” acquired',
    goldSealCoins: '+200 coins!',
    goldSealAlreadyOwned: 'The golden gassho seal is already in your Adventurer Passport (no extra coins on replays)',
    portalHint: 'Step into the ring or tap the signpost to enter the snowy village.',
    entryEyebrow: 'GIFU · SHIRAKAWA-GO OGIMACHI',
    entryTitle: 'Shirakawa-go Winter Immersion',
    entryBody: 'Walk past the timber bus shelter into four snowy districts: the castle-ruins observatory, the Wada House irori, the Hachiman shrine and three houses, and the riverside Deai Bridge.',
    entryButton: 'Enter the snowy gassho village',
    entryBadge: 'Four districts · shuttle bus',
    zones: {
      bus_observatory: {
        title: 'North Bus Terminal & Ogimachi Castle Ruins Observatory',
        subtitle: 'Snowy bus stop, timber shelter and a hilltop view over the valley',
      },
      wada_village: {
        title: 'Wada House Village & Indoor Irori',
        subtitle: 'Five gassho houses, a snow lane and an irori hearth you can step into',
      },
      shrine_three_houses: {
        title: 'Shirakawa Hachiman Shrine & Chubei Three Houses',
        subtitle: 'Snow-capped torii, lantern path and the classic three-house photo spot',
      },
      deai_bridge: {
        title: 'Deai Bridge Riverside Night View',
        subtitle: 'A timber suspension bridge over the Shokawa and the whole village lit beyond',
      },
    },
  },
};

export function getShirakawaCopy(locale: string): ShirakawaCopy {
  return locale === 'en' ? SHIRAKAWA_COPY.en : SHIRAKAWA_COPY.zh;
}
