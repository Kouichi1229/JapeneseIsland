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
  npcDialogEyebrow: string;
  npcDialogHint: string;
  npcDialogGreet: string;
  npcDialogClose: string;
  npcGreeted: string;
  npcFinalGreeted: string;
  npcNotCurrent: string;
  npcFreeTalk: string;
  interiorExitHint: string;
  menuLabel: string;
  menuTitle: string;
  menuBackToIsland: string;
  menuBackToMap: string;
  menuConfirmHint: string;
  menuConfirmYes: string;
  menuConfirmNo: string;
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
    npcStationProgress: '主線 {current} / {total}',
    npcTargetBadge: '目前目標',
    npcDialogEyebrow: '寒暄問候',
    npcDialogHint: '先和對方打聲招呼，完整的假設句型對話準備中。',
    npcDialogGreet: '寒暄確認',
    npcDialogClose: '先不打擾',
    npcGreeted: '與 {name} 寒暄完成，下一站：{next}',
    npcFinalGreeted: '與 {name} 寒暄完成，六站主線全部走完！',
    npcNotCurrent: '目前主線目標是 {name}，先去找他吧。',
    npcFreeTalk: '這位不是主線站點，可以自由打招呼。',
    interiorExitHint: '踩進門口光圈或點擊金色箭頭，也能走出和田家。',
    menuLabel: '≡ 選單',
    menuTitle: '雪夜合掌村選單',
    menuBackToIsland: '返回假設島',
    menuBackToMap: '返回群島地圖',
    menuConfirmHint: '離開雪夜合掌村，回到白川鄉假設島？',
    menuConfirmYes: '確定離開',
    menuConfirmNo: '繼續探索',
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
    npcStationProgress: 'Main route {current} / {total}',
    npcTargetBadge: 'Current stop',
    npcDialogEyebrow: 'A winter greeting',
    npcDialogHint: 'Say hello first. The full hypothetical-expression conversation is on its way.',
    npcDialogGreet: 'Greet and continue',
    npcDialogClose: 'Not now',
    npcGreeted: 'You greeted {name}. Next stop: {next}',
    npcFinalGreeted: 'You greeted {name}. All six stops on the main route are complete!',
    npcNotCurrent: 'The current stop is {name}. Go and greet them first.',
    npcFreeTalk: 'This villager is not on the main route, but you can still say hello.',
    interiorExitHint: 'Step into the doorway ring or tap the golden arrow to leave the Wada House.',
    menuLabel: '≡ Menu',
    menuTitle: 'Snowy Gassho Village menu',
    menuBackToIsland: 'Back to the Shirakawa island',
    menuBackToMap: 'Back to archipelago map',
    menuConfirmHint: 'Leave the snowy village and return to the Shirakawa island?',
    menuConfirmYes: 'Leave',
    menuConfirmNo: 'Keep exploring',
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
