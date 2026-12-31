/**
 * JLPT N3 / N2 / N1 模擬試卷「言い換え類義（近義替換）」題庫（N3 主檔 + 匯出聚合）。
 */
export type JlptMockLevel = 'N3' | 'N2' | 'N1';

export interface JlptMockSynonymItem {
  id: string;
  level: JlptMockLevel;
  wordId: string;
  targetWord: string;
  /** 日文例句（含 targetWord，渲染時自動加底線標記）。 */
  sentence: string;
  answer: string;
  distractors: readonly [string, string, string];
  sentenceZh: string;
  sentenceEn: string;
  optionNotesZh: Record<string, string>;
  optionNotesEn: Record<string, string>;
}

export const JLPT_MOCK_SYNONYMS_N3: readonly JlptMockSynonymItem[] = [
  {
    id: 'n3-syn-01',
    level: 'N3',
    wordId: 'n3-001',
    targetWord: '最近',
    sentence: '<u>最近</u>、仕事がとても忙しくなりました。',
    answer: 'このごろ',
    distractors: ['まもなく', 'さっき', 'やがて'],
    sentenceZh: '最近工作變得非常忙碌。',
    sentenceEn: 'Recently, work has become very busy.',
    optionNotesZh: {
      このごろ: 'このごろ：這陣子、最近，與「最近」語意最接近。',
      まもなく: 'まもなく：不久、很快就要（指未來）。',
      さっき: 'さっき：剛才（指幾分鐘前）。',
      やがて: 'やがて：不久之後、終究。',
    },
    optionNotesEn: {
      このごろ: 'このごろ: these days / recently (matches 最近).',
      まもなく: 'まもなく: soon / shortly (future).',
      さっき: 'さっき: a moment ago (immediate past).',
      やがて: 'やがて: before long / eventually.',
    },
  },
  {
    id: 'n3-syn-02',
    level: 'N3',
    wordId: 'n3-012',
    targetWord: '相談します',
    sentence: '進路について母に<u>相談します</u>。',
    answer: '話し合います',
    distractors: ['約束します', '紹介します', '説明します'],
    sentenceZh: '關於升學就業方向，我和母親商量。',
    sentenceEn: 'I consult with my mother about my future path.',
    optionNotesZh: {
      話し合います: '話し合います：商談、討論，最接近「相談します」。',
      約束します: '約束します：約定、承諾。',
      紹介します: '紹介します：介紹。',
      説明します: '説明します：單方面說明。',
    },
    optionNotesEn: {
      話し合います: '話し合います: talk over / discuss together (matches 相談).',
      約束します: '約束します: promise / make an appointment.',
      紹介します: '紹介します: introduce.',
      説明します: '説明します: explain.',
    },
  },
  {
    id: 'n3-syn-03',
    level: 'N3',
    wordId: 'n3-037',
    targetWord: '直す',
    sentence: 'テストの答えをもう一度見直して、間違いを<u>直す</u>。',
    answer: '訂正する',
    distractors: ['整理する', '確認する', '保存する'],
    sentenceZh: '再看一次考卷答案，修正錯誤。',
    sentenceEn: 'Review the test answers again and correct the mistakes.',
    optionNotesZh: {
      訂正する: '訂正する：訂正錯誤，與「間違いを直す」同義。',
      整理する: '整理する：整理、歸納。',
      確認する: '確認する：確認，不含「修改」之意。',
      保存する: '保存する：保存、儲存。',
    },
    optionNotesEn: {
      訂正する: '訂正する: correct / revise errors (matches 直す).',
      整理する: '整理する: organize / sort.',
      確認する: '確認する: confirm / check.',
      保存する: '保存する: save / preserve.',
    },
  },
  {
    id: 'n3-syn-04',
    level: 'N3',
    wordId: 'n3-016',
    targetWord: '意見',
    sentence: '会議であなたの<u>意見</u>を聞かせてください。',
    answer: '考え',
    distractors: ['計画', '習慣', '経験'],
    sentenceZh: '請在會議上讓我們聽聽你的意見。',
    sentenceEn: 'Please let us hear your opinion at the meeting.',
    optionNotesZh: {
      考え: '考え：想法、見解，與「意見」同義。',
      計画: '計画：計畫。',
      習慣: '習慣：習慣。',
      経験: '経験：經驗。',
    },
    optionNotesEn: {
      考え: '考え: thought / view (matches 意見).',
      計画: '計画: plan.',
      習慣: '習慣: habit.',
      経験: '経験: experience.',
    },
  },
  {
    id: 'n3-syn-05',
    level: 'N3',
    wordId: 'n3-003',
    targetWord: '以前',
    sentence: '<u>以前</u>、この町に住んでいたことがあります。',
    answer: '昔',
    distractors: ['将来', '現在', '突然'],
    sentenceZh: '我以前曾住在這座城鎮。',
    sentenceEn: 'I used to live in this town previously.',
    optionNotesZh: {
      昔: '昔：從前、過去，與「以前」對應。',
      将来: '将来：將來（反義）。',
      現在: '現在：現在。',
      突然: '突然：突然。',
    },
    optionNotesEn: {
      昔: '昔: in the past / long ago (matches 以前).',
      将来: '将来: future.',
      現在: '現在: present.',
      突然: '突然: suddenly.',
    },
  },
  {
    id: 'n3-syn-06',
    level: 'N3',
    wordId: 'n3-047',
    targetWord: '超える',
    sentence: '今年の夏は気温が三十五度を<u>超える</u>日が多い。',
    answer: '上回る',
    distractors: ['下回る', '集まる', '変わる'],
    sentenceZh: '今年夏天氣溫超過三十五度的日子很多。',
    sentenceEn: 'This summer there are many days where the temperature exceeds 35 degrees.',
    optionNotesZh: {
      上回る: '上回る：超過、高於，與「超える」同義。',
      下回る: '下回る：低於（反義）。',
      集まる: '集まる：聚集。',
      変わる: '変わる：改變。',
    },
    optionNotesEn: {
      上回る: '上回る: exceed / surpass (matches 超える).',
      下回る: '下回る: fall below (antonym).',
      集まる: '集まる: gather.',
      変わる: '変わる: change.',
    },
  },
  {
    id: 'n3-syn-07',
    level: 'N3',
    wordId: 'n3-020',
    targetWord: '方法',
    sentence: '問題を解決するもっといい<u>方法</u>があるはずです。',
    answer: 'やり方',
    distractors: ['目的', '理由', '結果'],
    sentenceZh: '應該有更好的方法能解決問題。',
    sentenceEn: 'There must be a better way to solve the problem.',
    optionNotesZh: {
      やり方: 'やり方：做法、方式，與「方法」同義。',
      目的: '目的：目的。',
      理由: '理由：理由。',
      結果: '結果：結果。',
    },
    optionNotesEn: {
      やり方: 'やり方: way of doing (matches 方法).',
      目的: '目的: purpose.',
      理由: '理由: reason.',
      結果: '結果: result.',
    },
  },
  {
    id: 'n3-syn-08',
    level: 'N3',
    wordId: 'n3-013',
    targetWord: '連絡します',
    sentence: '駅に着いたら、すぐ電話で<u>連絡します</u>。',
    answer: '知らせます',
    distractors: ['誘います', '頼みます', '謝ります'],
    sentenceZh: '一到車站我就立刻打電話聯絡你。',
    sentenceEn: 'I will contact you by phone as soon as I arrive at the station.',
    optionNotesZh: {
      知らせます: '知らせます：通知、告知，符合聯絡之意。',
      誘います: '誘います：邀請。',
      頼みます: '頼みます：拜託。',
      謝ります: '謝ります：道歉。',
    },
    optionNotesEn: {
      知らせます: '知らせます: let know / notify (matches 連絡).',
      誘います: '誘います: invite.',
      頼みます: '頼みます: request.',
      謝ります: '謝ります: apologize.',
    },
  },
];
