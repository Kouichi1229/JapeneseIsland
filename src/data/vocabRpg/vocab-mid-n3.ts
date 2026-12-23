import { expandCategorizedVocabRows, type CategorizedVocabRow, type VocabRpgWord } from './types';

/**
 * 第二章「古都風華」題庫：N3 核心 100 詞（中階冒險戰區）。
 *
 * 每列為 `[表記, 讀音, 英文釋義, 繁中釋義, 日文例句, 中文例句, 英文例句, 語意分類]`。
 * 刻意收錄大量同音異義詞對（早い／速い、聞く／効く、合う／会う、直す／治す…），
 * 讓第 11 關「大天狗首領」的逆向選字戰一定出現同音陷阱；
 * 語意分類則供例句填空排除同類別干擾項，維持提示膠囊的唯一正解。
 */
export const N3_WORDS: readonly CategorizedVocabRow[] = [
  // 第 1 關：時間與計畫
  ['最近', 'さいきん', 'recently', '最近', '最近とても忙しいです。', '最近非常忙。', 'I have been very busy recently.', 'time'],
  ['途中', 'とちゅう', 'on the way', '途中；半路', '帰る途中で友達に会いました。', '我在回家途中遇見朋友。', 'I met a friend on the way home.', 'time'],
  ['以前', 'いぜん', 'previously', '以前', '以前ここに住んでいました。', '我以前住在這裡。', 'I used to live here previously.', 'time'],
  ['将来', 'しょうらい', 'future', '將來', '将来は先生になりたいです。', '我將來想當老師。', 'I want to be a teacher in the future.', 'time'],
  ['期間', 'きかん', 'period', '期間', 'この期間はとても忙しいです。', '這段期間非常忙。', 'This period is very busy.', 'time'],
  ['予定', 'よてい', 'plan; schedule', '預定；計畫', '週末の予定を立てます。', '我安排週末的計畫。', 'I make plans for the weekend.', 'time'],
  ['予約', 'よやく', 'reservation', '預約', 'レストランを予約しました。', '我預約了餐廳。', 'I made a restaurant reservation.', 'activity'],
  ['準備', 'じゅんび', 'preparation', '準備', '旅行の準備をします。', '我準備旅行的事。', 'I prepare for the trip.', 'activity'],
  ['経験', 'けいけん', 'experience', '經驗', '海外で働いた経験があります。', '我有在海外工作的經驗。', 'I have experience working abroad.', 'activity'],
  ['約束', 'やくそく', 'promise; appointment', '約定', '友達と会う約束をしました。', '我和朋友約好見面。', 'I made an appointment to meet a friend.', 'activity'],

  // 第 2 關：溝通與思考
  ['説明', 'せつめい', 'explanation', '說明', '先生が丁寧に説明します。', '老師仔細地說明。', 'The teacher explains carefully.', 'activity'],
  ['相談', 'そうだん', 'consultation', '商量', '母に相談します。', '我和母親商量。', 'I consult my mother.', 'activity'],
  ['連絡', 'れんらく', 'contact', '聯絡', '後で連絡します。', '我之後聯絡你。', 'I will contact you later.', 'activity'],
  ['紹介', 'しょうかい', 'introduction', '介紹', '友達を紹介します。', '我介紹朋友給你。', 'I introduce a friend.', 'activity'],
  ['発表', 'はっぴょう', 'presentation', '發表', '来週クラスで発表があります。', '下週課堂上有發表。', 'There is a presentation in class next week.', 'activity'],
  ['意見', 'いけん', 'opinion', '意見', 'あなたの意見を聞かせてください。', '請讓我聽聽你的意見。', 'Please tell me your opinion.', 'other'],
  ['理由', 'りゆう', 'reason', '理由', '遅れた理由を説明してください。', '請說明遲到的理由。', 'Please explain the reason you were late.', 'other'],
  ['結果', 'けっか', 'result', '結果', '試験の結果が出ました。', '考試結果出來了。', 'The exam results came out.', 'other'],
  ['原因', 'げんいん', 'cause', '原因', '事故の原因を調べます。', '我調查事故的原因。', 'I investigate the cause of the accident.', 'other'],
  ['方法', 'ほうほう', 'method', '方法', 'もっといい方法があります。', '有更好的方法。', 'There is a better method.', 'other'],

  // 第 3 關：社會與文化
  ['文化', 'ぶんか', 'culture', '文化', '日本の文化に興味があります。', '我對日本文化有興趣。', 'I am interested in Japanese culture.', 'other'],
  ['歴史', 'れきし', 'history', '歷史', '京都の歴史を学びます。', '我學習京都的歷史。', 'I study the history of Kyoto.', 'other'],
  ['社会', 'しゃかい', 'society', '社會', '社会の問題を考えます。', '我思考社會的問題。', 'I think about social problems.', 'other'],
  ['経済', 'けいざい', 'economy', '經濟', '経済のニュースを見ます。', '我看經濟新聞。', 'I watch economic news.', 'other'],
  ['政治', 'せいじ', 'politics', '政治', '政治の話は難しいです。', '政治的話題很難。', 'Talking about politics is difficult.', 'other'],
  ['科学', 'かがく', 'science', '科學', '科学の実験をします。', '我做科學實驗。', 'I do a science experiment.', 'other'],
  ['自然', 'しぜん', 'nature', '自然', '自然の中で休みたいです。', '我想在大自然中休息。', 'I want to rest in nature.', 'nature'],
  ['環境', 'かんきょう', 'environment', '環境', '環境を守ることが大切です。', '保護環境很重要。', 'Protecting the environment is important.', 'nature'],
  ['関係', 'かんけい', 'relationship', '關係', '二人の関係はいいです。', '兩人的關係很好。', 'Their relationship is good.', 'other'],
  ['生活', 'せいかつ', 'life; living', '生活', '毎日の生活を楽しみます。', '我享受每天的生活。', 'I enjoy daily life.', 'activity'],

  // 第 4 關：同音詞對（形容詞與動詞）
  ['早い', 'はやい', 'early', '早的', '朝早い電車に乗ります。', '我搭早班電車。', 'I take an early morning train.', 'adjective'],
  ['速い', 'はやい', 'fast', '快的', 'この車はとても速いです。', '這台車非常快。', 'This car is very fast.', 'adjective'],
  ['聞く', 'きく', 'to listen; to ask', '聽；問', '音楽を聞くのが好きです。', '我喜歡聽音樂。', 'I like listening to music.', 'action'],
  ['効く', 'きく', 'to be effective', '有效', 'この薬はよく効く。', '這個藥很有效。', 'This medicine works well.', 'action'],
  ['合う', 'あう', 'to match; to fit', '合適', 'この帽子は私に合う。', '這頂帽子很適合我。', 'This hat fits me well.', 'action'],
  ['会う', 'あう', 'to meet', '見面', '駅で友達に会う。', '我在車站見朋友。', 'I meet a friend at the station.', 'action'],
  ['変える', 'かえる', 'to change', '改變', '部屋の色を変える。', '我改變房間的顏色。', 'I change the color of the room.', 'action'],
  ['帰る', 'かえる', 'to go home', '回家', '六時に家へ帰る。', '我六點回家。', 'I go home at six.', 'action'],
  ['直す', 'なおす', 'to fix; to correct', '修正', '間違いを直す。', '我改正錯誤。', 'I correct the mistakes.', 'action'],
  ['治す', 'なおす', 'to cure; to heal', '治好', '風邪を治すために寝ます。', '為了治好感冒我去睡覺。', 'I sleep to cure my cold.', 'action'],

  // 第 5 關：同音詞對（動作）
  ['開く', 'あく', 'to open (intransitive)', '開', '店は十時に開く。', '店十點開門。', 'The shop opens at ten.', 'action'],
  ['空く', 'あく', 'to be empty', '空；餓', 'お腹が空く。', '肚子餓了。', 'I get hungry.', 'action'],
  ['止める', 'とめる', 'to stop', '停下', '車を止める。', '我把車停下來。', 'I stop the car.', 'action'],
  ['泊める', 'とめる', 'to lodge; to put up', '留宿', '友達を家に泊める。', '我讓朋友住家裡。', 'I put up a friend at my house.', 'action'],
  ['掛ける', 'かける', 'to hang; to call', '掛；打（電話）', '壁に絵を掛ける。', '我把畫掛在牆上。', 'I hang a picture on the wall.', 'action'],
  ['欠ける', 'かける', 'to be lacking; to chip', '缺；破損', 'この茶碗は縁が欠ける。', '這個碗的邊緣缺了一角。', 'The rim of this bowl is chipped.', 'action'],
  ['越える', 'こえる', 'to cross over', '越過', '山を越える。', '我翻越山嶺。', 'I cross over the mountain.', 'action'],
  ['超える', 'こえる', 'to exceed', '超過', '気温が三十度を超える。', '氣溫超過三十度。', 'The temperature exceeds thirty degrees.', 'action'],
  ['熱い', 'あつい', 'hot (to the touch)', '燙的', 'このお茶は熱いです。', '這杯茶很燙。', 'This tea is hot.', 'adjective'],
  ['厚い', 'あつい', 'thick', '厚的', '厚い本を読みます。', '我讀厚厚的書。', 'I read a thick book.', 'adjective'],

  // 第 6 關：同音名詞（相似漢字辨析）
  ['像', 'ぞう', 'statue; image', '像；雕像', '動物の像を作ります。', '我做動物的雕像。', 'I make a statue of an animal.', 'object'],
  ['象', 'ぞう', 'elephant', '大象', '象は大きい動物です。', '大象是很大的動物。', 'An elephant is a large animal.', 'nature'],
  ['機械', 'きかい', 'machine', '機械', 'この機械は使いやすいです。', '這台機械很好用。', 'This machine is easy to use.', 'object'],
  ['機会', 'きかい', 'opportunity', '機會', 'いい機会があれば挑戦します。', '有好機會就挑戰。', 'If there is a good opportunity, I will try.', 'other'],
  ['関心', 'かんしん', 'interest; concern', '關心；興趣', '日本の文学に関心があります。', '我對日本文學有興趣。', 'I have an interest in Japanese literature.', 'other'],
  ['感心', 'かんしん', 'admiration', '欽佩', '彼の努力に感心しました。', '我很欽佩他的努力。', 'I admired his effort.', 'other'],
  ['対象', 'たいしょう', 'target; subject', '對象', 'この本は子供が対象です。', '這本書的對象是小孩。', 'This book is aimed at children.', 'other'],
  ['対照', 'たいしょう', 'contrast', '對照', '二つの色は対照的です。', '兩種顏色形成對照。', 'The two colors are in contrast.', 'other'],
  ['意外', 'いがい', 'unexpected', '意外', '意外な結果になりました。', '結果出乎意料。', 'The result was unexpected.', 'adjective'],
  ['以外', 'いがい', 'except; other than', '以外', '私以外はみんな行きます。', '除了我大家都去。', 'Everyone except me is going.', 'other'],

  // 第 7 關：同音詞與行動
  ['意志', 'いし', 'will', '意志', '強い意志を持ちます。', '我擁有堅強的意志。', 'I have a strong will.', 'other'],
  ['意思', 'いし', 'intention', '意思', '相手の意思を確認します。', '我確認對方的意思。', 'I confirm the other person\u2019s intention.', 'other'],
  ['期待', 'きたい', 'expectation', '期待', 'みんなの期待に応えたいです。', '我想回應大家的期待。', 'I want to meet everyone\u2019s expectations.', 'other'],
  ['気体', 'きたい', 'gas', '氣體', 'この気体は軽いです。', '這種氣體很輕。', 'This gas is light.', 'nature'],
  ['河', 'かわ', 'river', '河', '河の水はきれいです。', '河水很乾淨。', 'The river water is clean.', 'nature'],
  ['川', 'かわ', 'river', '河川', '川で泳ぎます。', '我在河裡游泳。', 'I swim in the river.', 'nature'],
  ['決める', 'きめる', 'to decide', '決定', '行く日を決める。', '我決定去的日子。', 'I decide the day to go.', 'action'],
  ['選ぶ', 'えらぶ', 'to choose', '選擇', '好きな色を選ぶ。', '我選擇喜歡的顏色。', 'I choose my favorite color.', 'action'],
  ['調べる', 'しらべる', 'to investigate; to look up', '調查', '言葉の意味を調べる。', '我查單字的意思。', 'I look up the meaning of the word.', 'action'],
  ['伝える', 'つたえる', 'to convey', '傳達', '先生に伝える。', '我傳達給老師。', 'I convey it to the teacher.', 'action'],

  // 第 8 關：日常動詞
  ['続ける', 'つづける', 'to continue', '繼續', '毎日勉強を続ける。', '我每天繼續讀書。', 'I continue studying every day.', 'action'],
  ['始める', 'はじめる', 'to begin', '開始', '新しい生活を始める。', '我開始新生活。', 'I begin a new life.', 'action'],
  ['終わる', 'おわる', 'to end', '結束', '授業は三時に終わる。', '課程三點結束。', 'The class ends at three.', 'action'],
  ['集める', 'あつめる', 'to collect', '收集', '切手を集める。', '我收集郵票。', 'I collect stamps.', 'action'],
  ['捨てる', 'すてる', 'to throw away', '丟棄', 'ゴミを捨てる。', '我丟垃圾。', 'I throw away the trash.', 'action'],
  ['拾う', 'ひろう', 'to pick up', '撿起', '道で財布を拾う。', '我在路上撿到錢包。', 'I pick up a wallet on the street.', 'action'],
  ['借りる', 'かりる', 'to borrow', '借入', '図書館で本を借りる。', '我在圖書館借書。', 'I borrow a book from the library.', 'action'],
  ['貸す', 'かす', 'to lend', '借出', '友達に傘を貸す。', '我把傘借給朋友。', 'I lend an umbrella to a friend.', 'action'],
  ['返す', 'かえす', 'to return', '歸還', '借りた本を返す。', '我歸還借來的書。', 'I return the book I borrowed.', 'action'],
  ['送る', 'おくる', 'to send', '寄送', '友達に手紙を送る。', '我寄信給朋友。', 'I send a letter to a friend.', 'action'],

  // 第 9 關：變化與移動
  ['届く', 'とどく', 'to arrive; to be delivered', '送達', '荷物が届く。', '包裹送到了。', 'The package arrives.', 'action'],
  ['増える', 'ふえる', 'to increase', '增加', '留学生が増える。', '留學生增加。', 'The number of exchange students increases.', 'action'],
  ['減る', 'へる', 'to decrease', '減少', '人口が減る。', '人口減少。', 'The population decreases.', 'action'],
  ['上がる', 'あがる', 'to rise', '上升', '給料が上がる。', '薪水上升。', 'The salary rises.', 'action'],
  ['下がる', 'さがる', 'to fall; to go down', '下降', '気温が下がる。', '氣溫下降。', 'The temperature goes down.', 'action'],
  ['進む', 'すすむ', 'to advance', '前進', '工事が進む。', '工程有進展。', 'The construction advances.', 'action'],
  ['止まる', 'とまる', 'to stop (intransitive)', '停止', 'バスが止まる。', '公車停下來。', 'The bus stops.', 'action'],
  ['動く', 'うごく', 'to move', '動', 'この時計は動く。', '這隻錶會動。', 'This watch moves.', 'action'],
  ['閉まる', 'しまる', 'to close (intransitive)', '關閉', '店が閉まる。', '店關門了。', 'The shop closes.', 'action'],
  ['込む', 'こむ', 'to be crowded', '擁擠', '電車が込む。', '電車很擠。', 'The train is crowded.', 'action'],

  // 第 10 關：評價與心情
  ['必要', 'ひつよう', 'necessary', '必要', '水は体に必要です。', '水對身體是必要的。', 'Water is necessary for the body.', 'adjective'],
  ['大切', 'たいせつ', 'important; precious', '重要', '家族は大切です。', '家人很重要。', 'Family is precious.', 'adjective'],
  ['便利', 'べんり', 'convenient', '方便', 'この店は便利です。', '這家店很方便。', 'This shop is convenient.', 'adjective'],
  ['特別', 'とくべつ', 'special', '特別', '今日は特別な日です。', '今天是特別的日子。', 'Today is a special day.', 'adjective'],
  ['普通', 'ふつう', 'ordinary', '普通', '普通の生活が好きです。', '我喜歡普通的生活。', 'I like an ordinary life.', 'adjective'],
  ['心配', 'しんぱい', 'worry', '擔心', '母が心配しています。', '母親很擔心。', 'My mother is worried.', 'activity'],
  ['安心', 'あんしん', 'relief; peace of mind', '安心', '連絡をもらって安心しました。', '收到聯絡後我安心了。', 'I was relieved to get a message.', 'activity'],
  ['残念', 'ざんねん', 'regrettable', '可惜', '行けなくて残念です。', '不能去很可惜。', 'It is a pity I cannot go.', 'adjective'],
  ['急ぐ', 'いそぐ', 'to hurry', '趕快', '時間がないので急ぐ。', '沒時間所以趕快。', 'I hurry because there is no time.', 'action'],
  ['確か', 'たしか', 'certain; sure', '確實', '明日は確か休みです。', '明天確實放假。', 'Tomorrow is surely a day off.', 'adjective'],
];

/** 同音異義讀音：Boss 逆向選字必定從這些讀音抽出陷阱選項。 */
export const N3_HOMOPHONE_READINGS: readonly string[] = [
  'はやい', 'きく', 'あう', 'かえる', 'なおす', 'あく',
  'とめる', 'かける', 'こえる', 'あつい', 'ぞう', 'きかい',
  'かんしん', 'たいしょう', 'いがい', 'いし', 'きたい', 'かわ',
];

/** 第二章完整題庫（100 詞）。 */
export const VOCAB_MID_N3: VocabRpgWord[] = expandCategorizedVocabRows(N3_WORDS, 'n3', 'N3');
