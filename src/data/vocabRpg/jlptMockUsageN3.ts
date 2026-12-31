/**
 * JLPT N3 模擬試卷「問題 5｜用法（詞語正確用法）」題庫。
 * 給定目標單字，從 4 個完整日文句子中選出用法最自然正確的一句。
 */
export interface JlptMockUsageItem {
  id: string;
  level: 'N3' | 'N2' | 'N1';
  wordId: string;
  targetWord: string;
  reading: string;
  meaningZh: string;
  meaningEn: string;
  correctSentence: string;
  wrongSentences: readonly [string, string, string];
  sentenceZh: string;
  sentenceEn: string;
  optionNotesZh: Record<string, string>;
  optionNotesEn: Record<string, string>;
}

export const JLPT_MOCK_USAGE_N3: readonly JlptMockUsageItem[] = [
  {
    id: 'n3-use-01',
    level: 'N3',
    wordId: 'n3-002',
    targetWord: '途中',
    reading: 'とちゅう',
    meaningZh: '途中；半路',
    meaningEn: 'on the way; midway',
    correctSentence: '学校へ行く途中で、昔の友達にばったり会った。',
    wrongSentences: [
      'この問題はとても途中なので、まだ解けない。',
      '毎日十時に途中して、部屋を掃除します。',
      '机の上に途中を置いておきました。',
    ],
    sentenceZh: '在去學校的途中，偶遇了以前的朋友。',
    sentenceEn: 'On the way to school, I bumped into an old friend.',
    optionNotesZh: {
      '学校へ行く途中で、昔の友達にばったり会った。': '正確：「〜の途中（で）」表示在移動或進行的半途。',
      'この問題はとても途中なので、まだ解けない。': '誤用：「途中」不能當作形容動詞（とても途中）修飾問題難度。',
      '毎日十時に途中して、部屋を掃除します。': '誤用：「途中」不是サ變動詞，不能說「途中する」。',
      '机の上に途中を置いておきました。': '誤用：「途中」是時間／過程概念，不是具體物品。',
    },
    optionNotesEn: {
      '学校へ行く途中で、昔の友達にばったり会った。': 'Correct: 〜途中で naturally expresses "on the way to...".',
      'この問題はとても途中なので、まだ解けない。': 'Incorrect: 途中 is not a na-adjective describing difficulty.',
      '毎日十時に途中して、部屋を掃除します。': 'Incorrect: 途中 cannot be used as a suru-verb.',
      '机の上に途中を置いておきました。': 'Incorrect: 途中 is not a physical object placed on a desk.',
    },
  },
  {
    id: 'n3-use-02',
    level: 'N3',
    wordId: 'n3-008',
    targetWord: '準備',
    reading: 'じゅんび',
    meaningZh: '準備',
    meaningEn: 'preparation',
    correctSentence: '来週の旅行に向けて、そろそろ荷物の準備を始めよう。',
    wrongSentences: [
      'このケーキは甘くてとても準備ですね。',
      '電車が準備したから、急いで乗りましょう。',
      '昨日は一日中頭が準備で寝ていました。',
    ],
    sentenceZh: '為了下週的旅行，差不多該開始準備行李了。',
    sentenceEn: 'Let us start preparing our luggage for next week\u2019s trip soon.',
    optionNotesZh: {
      '来週の旅行に向けて、そろそろ荷物の準備を始めよう。': '正確：「荷物の準備をする／始める」為自然搭配。',
      'このケーキは甘くてとても準備ですね。': '誤用：「準備」不是形容味覺的詞。',
      '電車が準備したから、急いで乗りましょう。': '誤用：電車進站／發車用「到着した／発車する」，不用「準備した」。',
      '昨日は一日中頭が準備で寝ていました。': '誤用：頭痛應說「頭が痛くて」。',
    },
    optionNotesEn: {
      '来週の旅行に向けて、そろそろ荷物の準備を始めよう。': 'Correct: 荷物の準備を始める is a natural collocation.',
      'このケーキは甘くてとても準備ですね。': 'Incorrect: 準備 does not describe taste.',
      '電車が準備したから、急いで乗りましょう。': 'Incorrect: trains arrive (到着する), not 準備する.',
      '昨日は一日中頭が準備で寝ていました。': 'Incorrect: headaches use 痛い, not 準備.',
    },
  },
  {
    id: 'n3-use-03',
    level: 'N3',
    wordId: 'n3-009',
    targetWord: '経験',
    reading: 'けいけん',
    meaningZh: '經驗',
    meaningEn: 'experience',
    correctSentence: '海外で働いた経験が、今の仕事にとても役立っている。',
    wrongSentences: [
      '冷蔵庫の中に経験を入れて冷やしておく。',
      '今日の天気は昨日よりずっと経験だ。',
      '駅まで経験で歩くと十五分かかります。',
    ],
    sentenceZh: '在海外工作的經驗對現在的工作非常有幫助。',
    sentenceEn: 'My experience working abroad is very helpful in my current job.',
    optionNotesZh: {
      '海外で働いた経験が、今の仕事にとても役立っている。': '正確：「〜した経験がある／役立つ」是標準用法。',
      '冷蔵庫の中に経験を入れて冷やしておく。': '誤用：「経験」不是可放入冰箱的實物。',
      '今日の天気は昨日よりずっと経験だ。': '誤用：「経験」不能用來形容天氣。',
      '駅まで経験で歩くと十五分かかります。': '誤用：步行速度應說「普通で／ゆっくり」。',
    },
    optionNotesEn: {
      '海外で働いた経験が、今の仕事にとても役立っている。': 'Correct: 〜た経験が役立つ is standard.',
      '冷蔵庫の中に経験を入れて冷やしておく。': 'Incorrect: experience cannot be put in a fridge.',
      '今日の天気は昨日よりずっと経験だ。': 'Incorrect: 経験 cannot describe weather.',
      '駅まで経験で歩くと十五分かかります。': 'Incorrect: 経験 is not a walking pace.',
    },
  },
  {
    id: 'n3-use-04',
    level: 'N3',
    wordId: 'n3-034',
    targetWord: '効く',
    reading: 'きく',
    meaningZh: '有效；起作用',
    meaningEn: 'to be effective',
    correctSentence: 'この風邪薬はよく効くので、飲んだらすぐ楽になった。',
    wrongSentences: [
      '毎朝ラジオで好きな音楽を効くのが楽しみです。',
      '先生に分からない漢字の意味を効きました。',
      '隣の部屋から犬の鳴き声が効いてきます。',
    ],
    sentenceZh: '這帖感冒藥很有效，吃了之後馬上就舒服多了。',
    sentenceEn: 'This cold medicine works well, so I felt better soon after taking it.',
    optionNotesZh: {
      'この風邪薬はよく効くので、飲んだらすぐ楽になった。': '正確：「薬が効く」表示藥物發揮療效。',
      '毎朝ラジオで好きな音楽を効くのが楽しみです。': '誤用：聽音樂應用「聴く／聞く」，不是「効く」。',
      '先生に分からない漢字の意味を効きました。': '誤用：向老師發問應用「聞く／訊く」。',
      '隣の部屋から犬の鳴き声が効いてきます。': '誤用：聲音傳來應用「聞こえてきます」。',
    },
    optionNotesEn: {
      'この風邪薬はよく効くので、飲んだらすぐ楽になった。': 'Correct: 薬が効く means medicine is effective.',
      '毎朝ラジオで好きな音楽を効くのが楽しみです。': 'Incorrect: listening to music uses 聴く/聞く.',
      '先生に分からない漢字の意味を効きました。': 'Incorrect: asking uses 聞く.',
      '隣の部屋から犬の鳴き声が効いてきます。': 'Incorrect: hearing sounds uses 聞こえる.',
    },
  },
  {
    id: 'n3-use-05',
    level: 'N3',
    wordId: 'n3-038',
    targetWord: '治す',
    reading: 'なおす',
    meaningZh: '治癒；醫好',
    meaningEn: 'to cure; to heal',
    correctSentence: 'しっかり休んで、早く風邪を治したい。',
    wrongSentences: [
      'テストのスペルの間違いを赤ペンで治した。',
      '壊れたパソコンを自分で治してみました。',
      '乱れた服の襟を鏡の前で治した。',
    ],
    sentenceZh: '想好好休息，早點把感冒治好。',
    sentenceEn: 'I want to rest well and cure my cold quickly.',
    optionNotesZh: {
      'しっかり休んで、早く風邪を治したい。': '正確：「治す」用於治療疾病或傷口（風邪・病気・けが）。',
      'テストのスペルの間違いを赤ペンで治した。': '誤用：修正錯誤應用「直す」。',
      '壊れたパソコンを自分で治してみました。': '誤用：修理機器應用「直す」。',
      '乱れた服の襟を鏡の前で治した。': '誤用：整理儀容應用「直す」。',
    },
    optionNotesEn: {
      'しっかり休んで、早く風邪を治したい。': 'Correct: 治す is used for curing illness or injury.',
      'テストのスペルの間違いを赤ペンで治した。': 'Incorrect: fixing mistakes uses 直す.',
      '壊れたパソコンを自分で治してみました。': 'Incorrect: repairing devices uses 直す.',
      '乱れた服の襟を鏡の前で治した。': 'Incorrect: adjusting clothing uses 直す.',
    },
  },
  {
    id: 'n3-use-06',
    level: 'N3',
    wordId: 'n3-055',
    targetWord: '感心',
    reading: 'かんしん',
    meaningZh: '欽佩；佩服',
    meaningEn: 'admiration',
    correctSentence: '毎日欠かさず練習する彼の努力に感心した。',
    wrongSentences: [
      '私は日本の伝統文化にとても感心があります。',
      'この小説の内容はあまり感心が持てなかった。',
      'ニュースを見て、環境問題への感心が高まった。',
    ],
    sentenceZh: '我很佩服他每天不間斷練習的努力。',
    sentenceEn: 'I admired his effort of practicing every day without fail.',
    optionNotesZh: {
      '毎日欠かさず練習する彼の努力に感心した。': '正確：「〜に感心する」表示對他人的努力或表現感到欽佩。',
      '私は日本の伝統文化にとても感心があります。': '誤用：表示「有興趣」應用同音詞「関心がある」。',
      'この小説の内容はあまり感心が持てなかった。': '誤用：「感興／興趣」應用「関心が持てなかった」。',
      'ニュースを見て、環境問題への感心が高まった。': '誤用：對議題的「關注」應用「関心が高まった」。',
    },
    optionNotesEn: {
      '毎日欠かさず練習する彼の努力に感心した。': 'Correct: 〜に感心する means to admire someone\u2019s effort.',
      '私は日本の伝統文化にとても感心があります。': 'Incorrect: having interest uses homophone 関心.',
      'この小説の内容はあまり感心が持てなかった。': 'Incorrect: uses 関心.',
      'ニュースを見て、環境問題への感心が高まった。': 'Incorrect: public concern uses 関心.',
    },
  },
  {
    id: 'n3-use-07',
    level: 'N3',
    wordId: 'n3-018',
    targetWord: '結果',
    reading: 'けっか',
    meaningZh: '結果',
    meaningEn: 'result; outcome',
    correctSentence: '一生懸命練習した結果、大会で優勝することができた。',
    wrongSentences: [
      'この料理はとても結果な味がしますね。',
      '友達と映画を見る結果をした。',
      '机の引き出しに結果をしまっておく。',
    ],
    sentenceZh: '拼命練習的結果，得以在大賽中奪冠。',
    sentenceEn: 'As a result of practicing hard, we were able to win the tournament.',
    optionNotesZh: {
      '一生懸命練習した結果、大会で優勝することができた。': '正確：「〜した結果」表示經過某行為後產生的結果。',
      'この料理はとても結果な味がしますね。': '誤用：味道很棒應用「結構な」或「おいしい」，不是「結果な」。',
      '友達と映画を見る結果をした。': '誤用：約定見面應用「約束をした」。',
      '机の引き出しに結果をしまっておく。': '誤用：「結果」不能當作具體物件收進抽屜。',
    },
    optionNotesEn: {
      '一生懸命練習した結果、大会で優勝することができた。': 'Correct: 〜した結果 means "as a result of...".',
      'この料理はとても結果な味がしますね。': 'Incorrect: 結果 does not describe taste.',
      '友達と映画を見る結果をした。': 'Incorrect: making plans uses 約束.',
      '机の引き出しに結果をしまっておく。': 'Incorrect: a result is not stored physically in a drawer.',
    },
  },
  {
    id: 'n3-use-08',
    level: 'N3',
    wordId: 'n3-052',
    targetWord: '機会',
    reading: 'きかい',
    meaningZh: '機會',
    meaningEn: 'opportunity; chance',
    correctSentence: '今度、機会があればぜひ京都へ行ってみたいです。',
    wrongSentences: [
      '工場で新しい機会を使って製品を作っている。',
      'この機会は電池を入れないと動きません。',
      'ボタンを一つ押すだけで動く便利な機会だ。',
    ],
    sentenceZh: '下次有機會的話，一定要去京都看看。',
    sentenceEn: 'Next time, if there is an opportunity, I would definitely like to visit Kyoto.',
    optionNotesZh: {
      '今度、機会があればぜひ京都へ行ってみたいです。': '正確：「機会があれば」表示「如果有機會」。',
      '工場で新しい機会を使って製品を作っている。': '誤用：工廠設備應用同音詞「機械」。',
      'この機会は電池を入れないと動きません。': '誤用：裝電池的器具應用「機械」。',
      'ボタンを一つ押すだけで動く便利な機会だ。': '誤用：機器裝置應用「機械」。',
    },
    optionNotesEn: {
      '今度、機会があればぜひ京都へ行ってみたいです。': 'Correct: 機会があれば means "if there is an opportunity".',
      '工場で新しい機会を使って製品を作っている。': 'Incorrect: factory equipment uses homophone 機械.',
      'この機会は電池を入れないと動きません。': 'Incorrect: devices use 機械.',
      'ボタンを一つ押すだけで動く便利な機会だ。': 'Incorrect: machines use 機械.',
    },
  },
];
