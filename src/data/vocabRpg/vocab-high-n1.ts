import { expandCategorizedVocabRows, type CategorizedVocabRow, type VocabRpgWord } from './types';

/**
 * 第三章「神域試煉」題庫：N1 核心 100 詞（高階冒險戰區）。
 *
 * 每列為 `[表記, 讀音, 英文釋義, 繁中釋義, 日文例句, 中文例句, 英文例句, 語意分類]`。
 * 收錄抽象漢字詞（概念／本質／根拠）、成語慣用詞（一石二鳥／以心伝心）與
 * 高難度同音異義詞對（異議／意義、干渉／緩衝／感傷、撤回／撤廃…），
 * 讓第 11 關「雷鳴大鬼神」的神域盲測逆向選字戰一定有同音陷阱。
 */
export const N1_WORDS: readonly CategorizedVocabRow[] = [
  // 第 1 關：抽象概念
  ['異議', 'いぎ', 'objection', '異議', '会議で強い異議を唱えた。', '我在會議上提出強烈異議。', 'I raised a strong objection at the meeting.', 'other'],
  ['意義', 'いぎ', 'significance', '意義', 'この研究には大きな意義がある。', '這項研究有重大的意義。', 'This research has great significance.', 'other'],
  ['概念', 'がいねん', 'concept', '概念', 'その概念を理解するのは難しい。', '要理解那個概念很難。', 'That concept is hard to grasp.', 'other'],
  ['本質', 'ほんしつ', 'essence', '本質', '問題の本質を見極める。', '看清問題的本質。', 'I discern the essence of the problem.', 'other'],
  ['要旨', 'ようし', 'summary; gist', '要旨', '論文の要旨を三行でまとめた。', '我用三行總結論文的要旨。', 'I summarized the gist of the paper in three lines.', 'other'],
  ['趣旨', 'しゅし', 'purpose; point', '主旨', '企画の趣旨を説明してください。', '請說明企劃的主旨。', 'Please explain the purpose of the project.', 'other'],
  ['意図', 'いと', 'intention', '意圖', '彼の発言の意図が読めない。', '我讀不出他發言的意圖。', 'I cannot read the intention behind his remark.', 'other'],
  ['動機', 'どうき', 'motive', '動機', '犯行の動機はまだ不明だ。', '犯案的動機仍不明。', 'The motive for the crime is still unknown.', 'other'],
  ['根拠', 'こんきょ', 'basis; grounds', '根據', 'その結論には根拠がない。', '那個結論沒有根據。', 'That conclusion has no basis.', 'other'],
  ['論理', 'ろんり', 'logic', '邏輯', '彼の論理は一貫している。', '他的邏輯前後一貫。', 'His logic is consistent.', 'other'],

  // 第 2 關：社會與制度（同音詞密集）
  ['干渉', 'かんしょう', 'interference', '干涉', '他国の内政に干渉してはならない。', '不應干涉他國內政。', 'One must not interfere in another nation\u2019s affairs.', 'other'],
  ['緩衝', 'かんしょう', 'buffer', '緩衝', 'この材料は衝撃の緩衝に役立つ。', '這種材料有助於緩衝撞擊。', 'This material helps buffer impacts.', 'other'],
  ['感傷', 'かんしょう', 'sentimentality', '感傷', '昔の写真を見ると感傷に浸る。', '看到舊照片就沉浸在感傷中。', 'Old photos make me sink into sentimentality.', 'other'],
  ['規制', 'きせい', 'regulation', '規制', '政府は排出量を規制している。', '政府正在規制排放量。', 'The government regulates emissions.', 'other'],
  ['規正', 'きせい', 'correction', '導正', '党の規正を目的とする法案だ。', '這是為了導正政黨的法案。', 'This bill aims at correcting the party.', 'other'],
  ['保障', 'ほしょう', 'security; guarantee', '保障', '年金は生活の保障となる。', '年金成為生活的保障。', 'The pension provides security for daily life.', 'other'],
  ['補償', 'ほしょう', 'compensation', '補償', '事故の被害に補償を求めた。', '我為事故損害要求補償。', 'We sought compensation for the damage.', 'other'],
  ['保証', 'ほしょう', 'warranty', '保證', 'この商品には三年間の保証が付く。', '這項商品附有三年保證。', 'This product comes with a three-year warranty.', 'other'],
  ['撤回', 'てっかい', 'withdrawal', '撤回', '誤った発言を撤回した。', '我撤回了錯誤的發言。', 'I withdrew my mistaken remark.', 'action'],
  ['撤廃', 'てっかい', 'abolition', '廢除', '古い制度の撤廃を求める。', '我們要求廢除舊制度。', 'We demand the abolition of the old system.', 'action'],

  // 第 3 關：判斷與評價
  ['覆す', 'くつがえす', 'to overturn', '推翻', '彼は判決を覆す証拠を出した。', '他提出推翻判決的證據。', 'He presented evidence to overturn the ruling.', 'action'],
  ['免れる', 'まぬがれる', 'to escape; to avoid', '免於', '辛うじて事故を免れることができた。', '我僥倖得以免於事故。', 'I was barely able to escape the accident.', 'action'],
  ['余儀ない', 'よぎない', 'unavoidable', '不得已', '事情があって余儀ない選択をした。', '因為情況而做了不得已的選擇。', 'I made an unavoidable choice due to circumstances.', 'adjective'],
  ['紛らわしい', 'まぎらわしい', 'confusing', '容易混淆', '似た漢字は紛らわしい。', '相似的漢字容易混淆。', 'Similar kanji are confusing.', 'adjective'],
  ['甚だしい', 'はなはだしい', 'extreme; severe', '極其嚴重', 'それは甚だしい誤りだ。', '那是極其嚴重的錯誤。', 'That is an extreme mistake.', 'adjective'],
  ['露骨', 'ろこつ', 'blatant; frank', '露骨', '彼は露骨に嫌な顔をした。', '他露骨地露出嫌惡的表情。', 'He made a blatantly disgusted face.', 'adjective'],
  ['曖昧', 'あいまい', 'ambiguous', '曖昧', '返事が曖昧で困る。', '回答曖昧讓我困擾。', 'His ambiguous answer troubles me.', 'adjective'],
  ['巧妙', 'こうみょう', 'clever; ingenious', '巧妙', '巧妙な手口で金を盗んだ。', '用巧妙的手法偷了錢。', 'The thief stole the money with a clever trick.', 'adjective'],
  ['頑固', 'がんこ', 'stubborn', '頑固', '祖父はとても頑固な人だ。', '祖父是非常頑固的人。', 'My grandfather is a very stubborn man.', 'adjective'],
  ['疎か', 'おろそか', 'neglectful', '疏忽', '練習を疎かにしてはいけない。', '不可以疏忽練習。', 'You must not neglect practice.', 'adjective'],

  // 第 4 關：實行與變化
  ['施行', 'しこう', 'enforcement', '施行', '新法は来月施行される。', '新法下個月施行。', 'The new law will be enforced next month.', 'action'],
  ['試行', 'しこう', 'trial', '試行', '新しい制度を試行している。', '我們正在試行新制度。', 'We are running a trial of the new system.', 'action'],
  ['思考', 'しこう', 'thinking', '思考', '論理的な思考を鍛える。', '鍛鍊邏輯思考。', 'I train logical thinking.', 'activity'],
  ['遂行', 'すいこう', 'execution; completion', '遂行', '任務を最後まで遂行した。', '我把任務遂行到最後。', 'I carried out the mission to the end.', 'action'],
  ['推移', 'すいい', 'trend; transition', '推移', '物価の推移を記録する。', '我記錄物價的推移。', 'I record the trend of prices.', 'other'],
  ['変遷', 'へんせん', 'change; vicissitude', '變遷', '町の変遷を写真で辿る。', '用照片追溯城鎮的變遷。', 'I trace the town\u2019s changes through photographs.', 'other'],
  ['緩和', 'かんわ', 'easing; relaxation', '緩和', '規制の緩和が進んでいる。', '規制正在逐步緩和。', 'The relaxation of regulations is progressing.', 'action'],
  ['悪化', 'あっか', 'deterioration', '惡化', '病状が急に悪化した。', '病情突然惡化。', 'His condition suddenly worsened.', 'action'],
  ['崩壊', 'ほうかい', 'collapse', '崩壞', '建物が地震で崩壊した。', '建築物因地震崩壞。', 'The building collapsed in the earthquake.', 'action'],
  ['復興', 'ふっこう', 'reconstruction', '復興', '被災地の復興を支援する。', '支援受災地的復興。', 'We support reconstruction of the disaster area.', 'activity'],

  // 第 5 關：心理與人際
  ['葛藤', 'かっとう', 'inner conflict', '糾葛', '理想と現実の間で葛藤する。', '在理想與現實之間糾葛。', 'I struggle with the conflict between ideals and reality.', 'other'],
  ['嫉妬', 'しっと', 'jealousy', '嫉妒', '友人の成功に嫉妬した。', '我嫉妒朋友的成功。', 'I felt jealous of my friend\u2019s success.', 'other'],
  ['憧れ', 'あこがれ', 'yearning', '憧憬', '都会での生活に憧れを抱く。', '我對都市生活懷有憧憬。', 'I hold a yearning for city life.', 'other'],
  ['疎遠', 'そえん', 'estranged', '疏遠', '昔の友人と疎遠になった。', '我和舊友變得疏遠。', 'I grew distant from an old friend.', 'adjective'],
  ['融和', 'ゆうわ', 'harmony', '融和', '両国の融和を願っている。', '我祈願兩國融和。', 'I hope for harmony between the two countries.', 'other'],
  ['忖度', 'そんたく', 'surmising; consideration', '揣度', '上司の意向を忖度して動く。', '揣度上司的意向行事。', 'I act while surmising my boss\u2019s wishes.', 'action'],
  ['遠慮', 'えんりょ', 'reserve; restraint', '客套；顧慮', '遠慮せずに食べてください。', '請別客氣，儘管吃。', 'Please eat without reserve.', 'other'],
  ['頷く', 'うなずく', 'to nod', '點頭', '彼は静かに頷く。', '他靜靜地點頭。', 'He nods quietly.', 'action'],
  ['囁く', 'ささやく', 'to whisper', '低語', '耳元で名前を囁く。', '在耳邊低語名字。', 'She whispers a name by my ear.', 'action'],
  ['呟く', 'つぶやく', 'to mutter', '喃喃自語', '彼は一人で呟く癖がある。', '他有獨自喃喃自語的習慣。', 'He has a habit of muttering to himself.', 'action'],

  // 第 6 關：組織與工作
  ['収拾', 'しゅうしゅう', 'cleanup; control', '收拾', '混乱の収拾に追われた。', '我忙於收拾混亂。', 'I was busy bringing the chaos under control.', 'action'],
  ['収集', 'しゅうしゅう', 'collection', '收集', '資料の収集に時間がかかる。', '收集資料很花時間。', 'Collecting materials takes time.', 'activity'],
  ['制作', 'せいさく', 'creative production', '創作', '映画の制作に参加した。', '我參與了電影的創作。', 'I took part in the production of a film.', 'activity'],
  ['製作', 'せいさく', 'manufacture', '製造', '工場で部品を製作する。', '在工廠製造零件。', 'We manufacture parts at the factory.', 'activity'],
  ['調整', 'ちょうせい', 'adjustment', '調整', '予定を調整して会議を開く。', '調整行程後開會。', 'We adjust the schedule and hold a meeting.', 'action'],
  ['統括', 'とうかつ', 'supervision', '統籌', '彼が企画全体を統括する。', '他統籌整個企劃。', 'He supervises the whole project.', 'action'],
  ['委託', 'いたく', 'outsourcing; consignment', '委託', '業務を外部に委託した。', '我把業務委託給外部。', 'We outsourced the work to an outside firm.', 'action'],
  ['融資', 'ゆうし', 'financing; loan', '融資', '銀行から融資を受けた。', '我向銀行取得融資。', 'We obtained financing from a bank.', 'activity'],
  ['破綻', 'はたん', 'breakdown', '破綻', '交渉は破綻した。', '談判破綻了。', 'The negotiations broke down.', 'action'],
  ['収益', 'しゅうえき', 'profit', '收益', '今年の収益は過去最高だ。', '今年的收益是歷年最高。', 'This year\u2019s profit is the highest ever.', 'other'],

  // 第 7 關：學術與自然
  ['観測', 'かんそく', 'observation', '觀測', '気象を観測する装置を設置した。', '我們設置了觀測氣象的裝置。', 'We installed a device to observe the weather.', 'activity'],
  ['仮説', 'かせつ', 'hypothesis', '假說', '実験で仮説を確かめる。', '用實驗確認假說。', 'We verify the hypothesis through experiments.', 'other'],
  ['検証', 'けんしょう', 'verification', '驗證', 'データを検証する必要がある。', '必須驗證資料。', 'We need to verify the data.', 'activity'],
  ['普遍', 'ふへん', 'universal', '普遍', 'それは普遍の真理だ。', '那是普遍的真理。', 'That is a universal truth.', 'adjective'],
  ['抽象', 'ちゅうしょう', 'abstract', '抽象', '抽象的な話は苦手だ。', '我不擅長抽象的話題。', 'I am not good at abstract discussions.', 'adjective'],
  ['具体', 'ぐたい', 'concrete', '具體', '具体的な例を挙げてください。', '請舉出具體的例子。', 'Please give a concrete example.', 'adjective'],
  ['矛盾', 'むじゅん', 'contradiction', '矛盾', '彼の説明は矛盾している。', '他的說明充滿矛盾。', 'His explanation is contradictory.', 'other'],
  ['均衡', 'きんこう', 'balance; equilibrium', '均衡', '二つの力が均衡を保つ。', '兩股力量保持均衡。', 'The two forces keep a balance.', 'other'],
  ['偏差', 'へんさ', 'deviation', '偏差', '測定値の偏差を調べる。', '調查測量值的偏差。', 'We examine the deviation of the readings.', 'other'],
  ['誤差', 'ごさ', 'error; margin', '誤差', 'この計算には誤差がある。', '這個計算有誤差。', 'There is an error in this calculation.', 'other'],

  // 第 8 關：成語與慣用詞
  ['一石二鳥', 'いっせきにちょう', 'two birds with one stone', '一石二鳥', '歩いて通えば一石二鳥だ。', '走路通勤就能一石二鳥。', 'Walking to work kills two birds with one stone.', 'other'],
  ['自業自得', 'じごうじとく', 'reaping what one sows', '自業自得', '練習を怠けたのは自業自得だ。', '怠於練習是自業自得。', 'Skipping practice is reaping what one sows.', 'other'],
  ['試行錯誤', 'しこうさくご', 'trial and error', '試行錯誤', '試行錯誤を重ねて完成させた。', '經過反覆試行錯誤才完成。', 'We completed it through trial and error.', 'activity'],
  ['臨機応変', 'りんきおうへん', 'adapting to circumstances', '臨機應變', '状況に応じて臨機応変に動く。', '依情況臨機應變行動。', 'We act flexibly, adapting to circumstances.', 'other'],
  ['以心伝心', 'いしんでんしん', 'understanding without words', '以心傳心', '長年の友人とは以心伝心で分かる。', '和多年好友以心傳心就能明白。', 'With an old friend we understand without words.', 'other'],
  ['異口同音', 'いくどうおん', 'in unison', '異口同聲', '全員が異口同音に賛成した。', '全員異口同聲贊成。', 'Everyone agreed in unison.', 'other'],
  ['起死回生', 'きしかいせい', 'comeback from ruin', '起死回生', '土壇場で起死回生の一打を放った。', '他在最後關頭打出起死回生的一擊。', 'He delivered a comeback hit at the last moment.', 'other'],
  ['順風満帆', 'じゅんぷうまんぱん', 'smooth sailing', '一帆風順', '事業は順風満帆に進んだ。', '事業一帆風順地推展。', 'The business went smoothly.', 'adjective'],
  ['大器晩成', 'たいきばんせい', 'late bloomer', '大器晚成', '彼は大器晩成の典型だ。', '他是大器晚成的典型。', 'He is a classic late bloomer.', 'other'],
  ['本末転倒', 'ほんまつてんとう', 'putting the cart before the horse', '本末倒置', '目的と手段が本末転倒している。', '目的與手段本末倒置。', 'The means and the goal are inverted.', 'other'],

  // 第 9 關：高難度動詞
  ['培う', 'つちかう', 'to cultivate', '培養', '長年の経験で力を培う。', '以長年經驗培養實力。', 'I cultivate strength through years of experience.', 'action'],
  ['賄う', 'まかなう', 'to cover; to finance', '支應', '貯金で生活費を賄う。', '用存款支應生活費。', 'I cover living costs with savings.', 'action'],
  ['滞る', 'とどこおる', 'to fall behind', '停滯', '家賃の支払いが滞る。', '房租的支付停滯了。', 'The rent payments fall behind.', 'action'],
  ['繕う', 'つくろう', 'to mend', '修補', '破れた服を繕う。', '我修補破掉的衣服。', 'I mend torn clothes.', 'action'],
  ['免じる', 'めんじる', 'to exempt', '免除', '事情があれば料金を免じる。', '若有情況可免除費用。', 'We exempt the fee under special circumstances.', 'action'],
  ['廃れる', 'すたれる', 'to fall out of use', '沒落', '古い習慣は次第に廃れる。', '舊習慣逐漸沒落。', 'Old customs gradually fall out of use.', 'action'],
  ['遮る', 'さえぎる', 'to block; to intercept', '遮蔽', '木が視界を遮る。', '樹木遮蔽視線。', 'The trees block the view.', 'action'],
  ['凌ぐ', 'しのぐ', 'to surpass', '凌駕', '競争相手を凌ぐ品質だ。', '品質凌駕競爭對手。', 'The quality surpasses our competitors.', 'action'],
  ['顧みる', 'かえりみる', 'to look back on', '回顧', '過去を顧みる余裕がない。', '沒有回顧過去的餘裕。', 'I have no time to look back on the past.', 'action'],
  ['携わる', 'たずさわる', 'to engage in', '從事', '長年教育に携わる仕事をしてきた。', '我長年從事教育的工作。', 'I have worked in education for many years.', 'action'],

  // 第 10 關：副詞與程度
  ['極めて', 'きわめて', 'extremely', '極其', 'これは極めて重要な問題だ。', '這是極其重要的問題。', 'This is an extremely important issue.', 'other'],
  ['極端', 'きょくたん', 'extreme', '極端', '極端な例ばかり挙げないでほしい。', '希望不要只舉極端的例子。', 'Please do not cite only extreme examples.', 'adjective'],
  ['甚だ', 'はなはだ', 'greatly', '甚為', 'その態度は甚だ遺憾だ。', '那種態度甚為遺憾。', 'That attitude is greatly regrettable.', 'other'],
  ['予め', 'あらかじめ', 'in advance', '預先', '予め予約しておいた。', '我預先預約了。', 'I made a reservation in advance.', 'other'],
  ['直ちに', 'ただちに', 'immediately', '立刻', '直ちに作業を始めてください。', '請立刻開始作業。', 'Please start the work immediately.', 'other'],
  ['徐々に', 'じょじょに', 'gradually', '逐漸', '痛みは徐々に消えていった。', '疼痛逐漸消失了。', 'The pain gradually faded.', 'other'],
  ['一層', 'いっそう', 'all the more', '更加', '努力すれば一層成長できる。', '努力的話能更加成長。', 'With effort you can grow all the more.', 'other'],
  ['却って', 'かえって', 'on the contrary', '反而', '急いだら却って遅れた。', '著急反而遲到了。', 'I hurried and on the contrary was late.', 'other'],
  ['敢えて', 'あえて', 'dare to', '敢於', '敢えて厳しい道を選んだ。', '我敢於選擇嚴峻的道路。', 'I dared to choose the harder path.', 'other'],
  ['恐らく', 'おそらく', 'probably', '恐怕', '恐らく明日は雨だろう。', '明天恐怕會下雨。', 'It will probably rain tomorrow.', 'other'],
];

/** 同音異義讀音：神域首領戰必定從這些讀音抽出同音陷阱。 */
export const N1_HOMOPHONE_READINGS: readonly string[] = [
  'いぎ', 'かんしょう', 'きせい', 'ほしょう', 'てっかい',
  'しこう', 'しゅうしゅう', 'せいさく',
];

/** 第三章完整題庫（100 詞）。 */
export const VOCAB_HIGH_N1: VocabRpgWord[] = expandCategorizedVocabRows(N1_WORDS, 'n1', 'N1');
