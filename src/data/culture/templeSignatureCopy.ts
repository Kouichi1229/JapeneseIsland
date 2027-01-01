/**
 * 四大古剎專屬體驗面板的中英雙語文案（純資料）。
 *
 * `.tsx` 不得留下任何中文常值：面板與圖鑑一律讀這張表。英文為自然翻譯，零中文殘留。
 */
import type { ActiveLocale } from '../../i18n/types';

export interface TempleSignatureCopy {
  /** 右側動線面板的專屬體驗入口。 */
  entryTitle: string;
  entryHint: string;
  entryButton: string;
  /** 面板本體。 */
  panelTitle: string;
  panelBadge: string;
  panelClose: string;
  /** 淺草（沒有額外互動）：提示走基礎五步。 */
  kinryuTitle: string;
  kinryuBody: string;
  kinryuButton: string;
  /** 京都・音羽古寺。 */
  otowaTitle: string;
  otowaBody: string;
  otowaPickHint: string;
  otowaDone: string;
  /** 奈良・大佛古寺。 */
  daibutsuTitle: string;
  daibutsuBody: string;
  daibutsuButton: string;
  daibutsuDone: string;
  /** 鎌倉・長谷古寺。 */
  haseTitle: string;
  haseBody: string;
  haseButton: string;
  haseDone: string;
  /** 完成後的一鍵領印。 */
  claimTitle: string;
  claimHint: string;
  claimButton: string;
  claimOwned: string;
  /** 體驗完成後補滿五步的說明。 */
  stepsFilled: string;
  /** 三道泉水的功德。 */
  springHealth: string;
  springStudy: string;
  springMatch: string;
  springChosen: string;
}

const ZH: TempleSignatureCopy = {
  entryTitle: '專屬文化體驗',
  entryHint: '這座古剎有自己的招牌互動，做完就能直接到納經所領御朱印。',
  entryButton: '開始專屬體驗',
  panelTitle: '古剎專屬體驗',
  panelBadge: '一鍵直達領印',
  panelClose: '先逛逛，稍後再體驗',
  kinryuTitle: '風雷山門與 108 除夜鐘',
  kinryuBody: '淺草・金龍古寺走的是基礎五步：山門一禮、常香爐撥煙、敲響 108 除夜鐘、大本堂合掌，最後到納經所領印。',
  kinryuButton: '前往五步參拜',
  otowaTitle: '音羽三泉祈福',
  otowaBody: '大本堂前懸著木造清水舞台，屋簷下三道泉水各有功德。選一瓢飲水祈福，就算完成這座古剎的參拜。',
  otowaPickHint: '三道泉水選一瓢（選定後不能更改）',
  otowaDone: '你已飲下泉水，心願隨水聲傳到本堂。',
  daibutsuTitle: '大佛鑽柱祈福',
  daibutsuBody: '大本堂前矗立莊嚴的青銅大佛像，佛像旁立著一根木柱，柱上開了一個與大佛鼻孔同樣大的洞。鑽過木柱，據說能平安順遂。',
  daibutsuButton: '鑽過木柱祈福',
  daibutsuDone: '你鑽過木柱，大佛微微低頭，平安已記在心上。',
  haseTitle: '鎌倉大佛參拜',
  haseBody: '參道兩側藍紫色紫陽花盛開，露天青銅大佛坐在花叢盡頭。在花前合掌參拜，就完成這座古剎的參拜。',
  haseButton: '在紫陽花前合掌參拜',
  haseDone: '紫陽花隨風輕晃，露天大佛收下了你的合掌。',
  claimTitle: '到納經所領取御朱印',
  claimHint: '專屬體驗已完成，五步參拜自動補滿，不必重跑同一套流程。',
  claimButton: '一鍵領取御朱印',
  claimOwned: '這座古剎的御朱印已在你的護照裡',
  stepsFilled: '五步參拜已完成',
  springHealth: '健康長壽',
  springStudy: '學業成就',
  springMatch: '良緣成就',
  springChosen: '已選此泉',
};

const EN: TempleSignatureCopy = {
  entryTitle: 'Signature experience',
  entryHint: 'Each temple has its own trademark ritual. Finish it and you can collect the goshuin at the office right away.',
  entryButton: 'Start the signature experience',
  panelTitle: 'Temple signature experience',
  panelBadge: 'Straight to the seal',
  panelClose: 'Look around first',
  kinryuTitle: 'The Furai gate and the 108 New Year bells',
  kinryuBody: 'Asakusa Kinryu Temple keeps the basic five steps: bow at the gate, fan the incense, ring the 108 New Year bells, join your palms in the main hall, then collect the seal at the office.',
  kinryuButton: 'Go to the five steps',
  otowaTitle: 'Praying at the Otowa springs',
  otowaBody: 'A wooden stage hangs in front of the main hall, and three springs flow beneath the eaves, each with its own blessing. Drink from one and the temple visit is complete.',
  otowaPickHint: 'Choose one of the three springs (the choice is final)',
  otowaDone: 'You drank from the spring, and your wish travelled with the water.',
  daibutsuTitle: 'Through the Buddha pillar',
  daibutsuBody: 'A great bronze Buddha stands before the main hall, with a wooden pillar beside it. The hole in the pillar is said to match the Buddha\'s nostril, and passing through it brings safety.',
  daibutsuButton: 'Crawl through the pillar',
  daibutsuDone: 'You slipped through the pillar, and the Buddha bowed its head a little.',
  haseTitle: 'Honouring the Kamakura Buddha',
  haseBody: 'Blue and purple hydrangeas line the path, and the open-air bronze Buddha sits at the end of the flowers. Join your palms before the blossoms to finish the visit.',
  haseButton: 'Join your palms before the hydrangeas',
  haseDone: 'The hydrangeas swayed, and the open-air Buddha accepted your palms.',
  claimTitle: 'Collect the goshuin at the office',
  claimHint: 'The signature experience is done, so the five steps are filled in automatically. No need to repeat the same route.',
  claimButton: 'Collect the goshuin',
  claimOwned: 'This temple\'s goshuin is already in your passport',
  stepsFilled: 'Five steps complete',
  springHealth: 'Health and long life',
  springStudy: 'Success in study',
  springMatch: 'A happy match',
  springChosen: 'Chosen',
};

const TEMPLE_SIGNATURE_COPY: Record<ActiveLocale, TempleSignatureCopy> = {
  'zh-TW': ZH,
  en: EN,
};

export function templeSignatureCopy(locale: ActiveLocale): TempleSignatureCopy {
  return TEMPLE_SIGNATURE_COPY[locale] ?? TEMPLE_SIGNATURE_COPY['zh-TW'];
}
