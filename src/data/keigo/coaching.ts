/**
 * 金澤茶街敬語 11 題的學習輔助資料（純資料）。
 *
 * 每題帶三樣東西：對誰說／想達成什麼的情境標籤、一句話白話公式（例句以【】標出
 * 關鍵敬語詞彙），以及端菓子、接茶碗、蓋印貼公告的實境動作徽章。
 * 只描述教材內容，不引入 React、瀏覽器 API 或 Three.js。
 */
import type { KeigoCoaching } from './types';

export const KEIGO_COACHING: KeigoCoaching[] = [
  {
    questionId: 'keigo-1-1',
    context: {
      partnerZh: '店主（長輩・受招待方）',
      partnerEn: 'The owner (senior, your host)',
      goalZh: '抬高對方的動作，表達敬意',
      goalEn: 'Raise the other person’s action and show respect',
    },
    formula: {
      exampleJa: '店主は毎朝お菓子をお作り【になります】ね。',
      exampleZh: '店主每天早晨都親手做和菓子呢。',
      exampleEn: 'The owner makes the sweets every morning, doesn’t he?',
      patternZh: '公式：お ＋ 動詞連用形 ＋ になる ＝ 尊敬語（抬高對方的動作）',
      patternEn: 'Formula: お + verb stem + になる = sonkeigo (raises the other person’s action)',
    },
  },
  {
    questionId: 'keigo-1-2',
    context: {
      partnerZh: '客人（受服務的一方）',
      partnerEn: 'The customer (the one you serve)',
      goalZh: '放低自己、主動把東西送到對方手上',
      goalEn: 'Lower yourself and hand the item over yourself',
    },
    formula: {
      exampleJa: 'どうぞ、【お持ちします】。',
      exampleZh: '請用，我來端。',
      exampleEn: 'Please, I will bring it for you.',
      patternZh: '公式：お ＋ 動詞連用形 ＋ する ＝ 謙譲語（放低自己的動作）',
      patternEn: 'Formula: お + verb stem + する = kenjōgo (lowers your own action)',
    },
    action: {
      emoji: '🍡',
      labelZh: '雙手捧上試吃托盤',
      labelEn: 'Tasting tray offered with both hands',
    },
  },
  {
    questionId: 'keigo-2-1',
    context: {
      partnerZh: '茶屋主人（長輩・受招待方）',
      partnerEn: 'The tea house owner (senior, your host)',
      goalZh: '放低自己、表達感謝',
      goalEn: 'Lower yourself and say thank you',
    },
    formula: {
      exampleJa: 'お茶を【いただき】、ありがとうございます。',
      exampleZh: '謝謝您讓我喝茶。',
      exampleEn: 'Thank you for letting me have the tea.',
      patternZh: '公式：いただく ＝ 「もらう」的謙譲語（我領受對方的恩惠）',
      patternEn: 'Formula: いただく = the humble form of もらう (I receive the favour)',
    },
    action: {
      emoji: '🍵',
      labelZh: '雙手接過黑樂燒抹茶碗',
      labelEn: 'Raku matcha bowl received with both hands',
    },
  },
  {
    questionId: 'keigo-2-2',
    context: {
      partnerZh: '店長（回報對象・長輩）',
      partnerEn: 'The shop manager (senior, the one you report to)',
      goalZh: '報告對方為我做的事',
      goalEn: 'Report what the other person did for you',
    },
    formula: {
      exampleJa: 'ご主人が点て方を【教えてくださいました】。',
      exampleZh: '主人親自教了我點茶的方法。',
      exampleEn: 'The owner kindly taught me how to whisk the tea.',
      patternZh: '公式：〜てくださる ＝ 對方為我做（主詞是對方）',
      patternEn: 'Formula: 〜てくださる = they did it for me (the other person is the subject)',
    },
  },
  {
    questionId: 'keigo-3-1',
    context: {
      partnerZh: '旅館女將（長輩・接待方）',
      partnerEn: 'The inn hostess (senior, your host)',
      goalZh: '放低自己、鄭重自我介紹',
      goalEn: 'Lower yourself and introduce yourself formally',
    },
    formula: {
      exampleJa: '海外から【参りました】、{name}と【申します】。',
      exampleZh: '我從海外來的，名叫{name}。',
      exampleEn: 'I came from overseas. My name is {name}.',
      patternZh: '公式：参る（行く・来る）＋ 申す（言う）＝ 丁重語（放低自己又鄭重）',
      patternEn: 'Formula: 参る (go/come) + 申す (say) = teichōgo (humble yet dignified)',
    },
  },
  {
    questionId: 'keigo-3-2',
    context: {
      partnerZh: '旅館女將（長輩・受託方）',
      partnerEn: 'The inn hostess (senior, the one you ask)',
      goalZh: '柔軟請求、把決定權留給對方',
      goalEn: 'Ask softly and leave the decision to them',
    },
    formula: {
      exampleJa: '明日、早めに【起こしていただけますと幸いです】。',
      exampleZh: '明天若能早點叫我起床，就太感謝了。',
      exampleEn: 'I would be grateful if you could wake me early tomorrow.',
      patternZh: '公式：〜ていただけますと幸いです ＝ 最柔軟的請求（不強迫對方）',
      patternEn: 'Formula: 〜ていただけますと幸いです = the softest request (no pressure)',
    },
  },
  {
    questionId: 'keigo-4-1',
    context: {
      partnerZh: '老舖主人（長輩・合作對象）',
      partnerEn: 'The shop owner (senior, your business partner)',
      goalZh: '正式表達自己的判斷',
      goalEn: 'State your own judgment formally',
    },
    formula: {
      exampleJa: '海外のお客様にも喜ばれると【存じます】。',
      exampleZh: '我認為這些和菓子也會受海外客人喜愛。',
      exampleEn: 'I believe these sweets will please overseas customers as well.',
      patternZh: '公式：〜と存じます ＝ 「思う」的正式版（談合作時壓住場面）',
      patternEn: 'Formula: 〜と存じます = the formal form of 思う (holds the floor in business talk)',
    },
  },
  {
    questionId: 'keigo-4-2',
    context: {
      partnerZh: '老舖主人（長輩・質疑方）',
      partnerEn: 'The shop owner (senior, questioning you)',
      goalZh: '拿出證據、站穩立場',
      goalEn: 'Stand on evidence and hold your ground',
    },
    formula: {
      exampleJa: '昨年の販売実績を【踏まえて】、ご提案しております。',
      exampleZh: '我是根據去年的銷售實績提出這個提案。',
      exampleEn: 'I am making this proposal based on last year’s sales results.',
      patternZh: '公式：〜を踏まえて ＝ 站在證據上判斷（N1 書面語）',
      patternEn: 'Formula: 〜を踏まえて = judge while standing on the evidence (N1 written style)',
    },
  },
  {
    questionId: 'keigo-5-1',
    context: {
      partnerZh: '公告讀者（客人・街坊）',
      partnerEn: 'The notice readers (customers and neighbours)',
      goalZh: '用書面語把時間範圍講清楚',
      goalEn: 'Mark the time span in written style',
    },
    formula: {
      exampleJa: '開店から今日に【至るまで】、多くのお客様に支えられてまいりました。',
      exampleZh: '從開店到今天，我們一直受到許多客人的支持。',
      exampleEn: 'From our opening up to today, we have been supported by many customers.',
      patternZh: '公式：〜に至るまで ＝ 從…一直直到…（公告書面語）',
      patternEn: 'Formula: 〜に至るまで = from … all the way until … (written notice style)',
    },
    action: {
      emoji: '📜',
      labelZh: '毛筆落款蓋印',
      labelEn: 'Brush signature and seal stamped',
    },
  },
  {
    questionId: 'keigo-5-2',
    context: {
      partnerZh: '公告讀者（客人・街坊）',
      partnerEn: 'The notice readers (customers and neighbours)',
      goalZh: '正式宣告營業結束',
      goalEn: 'Announce the closing formally',
    },
    formula: {
      exampleJa: '本日を【もって】、今年の営業を終了いたします。',
      exampleZh: '以今天為界，今年的營業到此結束。',
      exampleEn: 'We close this year’s business as of today.',
      patternZh: '公式：〜をもって ＝ 以…為界（正式公告的定型句）',
      patternEn: 'Formula: 〜をもって = as of / with … (the set phrase of formal notices)',
    },
    knowledgeFormula: {
      exampleJa: 'ご挨拶では【もちまして】、掲示物では【もって】と書きます。',
      exampleZh: '致詞時常說「をもちまして」，書面公告則寫「をもって」。',
      exampleEn: 'In speeches people say をもちまして; on written notices they write をもって.',
      patternZh: '公式：致詞常用「〜をもちまして」／書面公告常用「〜をもって」',
      patternEn: 'Formula: speeches prefer 〜をもちまして; written notices prefer 〜をもって',
    },
    action: {
      emoji: '📜',
      labelZh: '毛筆落款蓋印',
      labelEn: 'Brush signature and seal stamped',
    },
  },
  {
    questionId: 'keigo-5-3',
    context: {
      partnerZh: '茶屋主人（長輩・致謝對象）',
      partnerEn: 'The tea house owner (senior, the one you thank)',
      goalZh: '道謝兼打招呼，一趟做兩件事',
      goalEn: 'Thank them and greet them in one visit',
    },
    formula: {
      exampleJa: 'お礼【かたがた】、ご挨拶に伺いました。',
      exampleZh: '為了道謝，我來打聲招呼。',
      exampleEn: 'I came to greet you and to thank you at the same time.',
      patternZh: '公式：〜かたがた ＝ 順便兼做（正式書面，替代口語的「ついでに」）',
      patternEn: 'Formula: 〜かたがた = while also doing … (formal written, replaces casual ついでに)',
    },
    action: {
      emoji: '📜',
      labelZh: '毛筆落款蓋印',
      labelEn: 'Brush signature and seal stamped',
    },
  },
];
