import { expandCategorizedVocabRows, type CategorizedVocabRow, type VocabRpgWord } from './types';

/**
 * JLPT N2 模擬試卷核心詞彙庫（CC BY-SA 4.0 衍生教材）。
 *
 * 每列為 `[表記, 讀音, 英文釋義, 繁中釋義, 日文例句, 中文例句, 英文例句, 語意分類]`。
 * 涵蓋同音異義詞對（構成／校正、対象／対照、保障／保証、制定／静定 等）與多詞性詞條，
 * 供 N2「漢字読み」「表記」「文脈規定」動態組卷與干擾項生成。
 */
export const N2_MOCK_ROWS: readonly CategorizedVocabRow[] = [
  ['構成', 'こうせい', 'composition; structure', '構成；組成', 'この小説は三つの章で構成されている。', '這本小說由三個章節構成。', 'This novel is composed of three chapters.', 'other'],
  ['校正', 'こうせい', 'proofreading', '校對；校正', '印刷する前に記事を丁寧に校正する。', '在印刷前仔細校對文章。', 'I proofread the article carefully before printing.', 'activity'],
  ['対象', 'たいしょう', 'target; subject', '對象', 'この割引は学生を対象としている。', '這項折扣以學生為對象。', 'This discount is aimed at students.', 'other'],
  ['対照', 'たいしょう', 'contrast; comparison', '對照；對比', '原文と翻訳を対照して確認する。', '對照原文與譯文進行確認。', 'Check by contrasting the original text with the translation.', 'other'],
  ['維持', 'いじ', 'maintenance', '維持；保持', '健康を維持するために毎日歩く。', '為了維持健康每天走路。', 'I walk every day to maintain my health.', 'action'],
  ['普及', 'ふきゅう', 'diffusion; spread', '普及', 'スマートフォンが急速に普及した。', '智慧型手機迅速普及了。', 'Smartphones spread rapidly.', 'action'],
  ['把握', 'はあく', 'grasp; understanding', '掌握；把握', '現場の状況を正確に把握する。', '準確掌握現場狀況。', 'Grasp the situation on site accurately.', 'action'],
  ['指摘', 'してき', 'pointing out', '指出；指正', '部長が資料の誤りを指摘した。', '部長指出了資料的錯誤。', 'The manager pointed out the error in the document.', 'action'],
  ['検討', 'けんとう', 'examination; discussion', '研討；檢討', '新しい計画について検討する。', '針對新計畫進行研討。', 'Discuss and examine the new plan.', 'activity'],
  ['実施', 'じっし', 'implementation', '實施', '来月から新しい制度を実施する。', '下個月起實施新制度。', 'Implement the new system from next month.', 'activity'],
  ['貢献', 'こうけん', 'contribution', '貢獻', '彼は地域社会の発展に貢献した。', '他對地方社會的發展有所貢獻。', 'He contributed to the development of the local community.', 'action'],
  ['蓄積', 'ちくせき', 'accumulation', '累積；積蓄', '長年の経験が知識として蓄積される。', '多年的經驗累積成為知識。', 'Years of experience accumulate as knowledge.', 'action'],
  ['配慮', 'はいりょ', 'consideration; care', '顧慮；體諒', '高齢者に配慮した設計が求められる。', '需要體諒高齡者的設計。', 'A design considerate of the elderly is required.', 'other'],
  ['傾向', 'けいこう', 'tendency; trend', '傾向；趨勢', '最近は若者の読書離れの傾向がある。', '最近有年輕人遠離閱讀的傾向。', 'Recently there is a trend of young people reading less.', 'other'],
  ['背景', 'はいけい', 'background', '背景', '事件の背景を詳しく調べる。', '詳細調查事件的背景。', 'Investigate the background of the incident in detail.', 'other'],
  ['基準', 'きじゅん', 'standard; criterion', '基準；標準', '安全の基準を厳しく設定する。', '嚴格設定安全標準。', 'Set strict safety standards.', 'other'],
  ['範囲', 'はんい', 'scope; range', '範圍', '試験の範囲は教科書の第5章までだ。', '考試範圍到教科書第 5 章為止。', 'The exam scope is up to chapter 5 of the textbook.', 'other'],
  ['特徴', 'とくちょう', 'characteristic; feature', '特徵；特色', 'この製品には軽くて丈夫という特徴がある。', '這項產品具有輕巧耐用的特徵。', 'This product has the feature of being light and durable.', 'other'],
  ['要素', 'ようそ', 'element; factor', '要素', '成功には努力と運の両方の要素が必要だ。', '成功需要努力與運氣兩種要素。', 'Success requires both elements of effort and luck.', 'other'],
  ['状況', 'じょうきょう', 'situation; state', '狀況；情況', '現在の状況を報告してください。', '請報告目前的狀況。', 'Please report the current situation.', 'other'],
  ['延長', 'えんちょう', 'extension', '延長', '申込期限を一週間延長することになった。', '決定將報名期限延長一週。', 'It was decided to extend the application deadline by one week.', 'time'],
  ['省略', 'しょうりゃく', 'omission; abbreviation', '省略', '時間の都合で詳しい説明は省略します。', '因時間關係省略詳細說明。', 'Due to time constraints, detailed explanations are omitted.', 'action'],
  ['確認', 'かくにん', 'confirmation', '確認', '出発前に持ち物を確認する。', '出發前確認隨身物品。', 'Confirm your belongings before departure.', 'action'],
  ['変更', 'へんこう', 'change; modification', '變更', '会議の日程を変更しなければならない。', '必須變更會議的日程。', 'We have to change the schedule of the meeting.', 'action'],
  ['拡大', 'かくだい', 'expansion; enlargement', '擴大', '海外市場への販売を拡大する。', '擴大向海外市場的銷售。', 'Expand sales to overseas markets.', 'action'],
  ['減少', 'げんしょう', 'decrease; decline', '減少', '人口が年々減少している。', '人口逐年減少。', 'The population is decreasing year by year.', 'action'],
  ['増加', 'ぞうか', 'increase; growth', '增加', '観光客の数が大幅に増加した。', '觀光客數量大幅增加。', 'The number of tourists increased significantly.', 'action'],
  ['充実', 'じゅうじつ', 'enrichment; fulfillment', '充實；完善', '図書館の蔵書をさらに充実させる。', '進一步充實圖書館的藏書。', 'Further enrich the library collection.', 'action'],
  ['豊富', 'ほうふ', 'abundant; rich', '豐富', 'この地域は温泉や自然が豊富だ。', '這個地區溫泉與自然資源豐富。', 'This region is rich in hot springs and nature.', 'adjective'],
  ['明確', 'めいかく', 'clear; precise', '明確', '目標を明確にしてから行動する。', '明確目標後再行動。', 'Act after making your goal clear.', 'adjective'],
  ['深刻', 'しんこく', 'serious; severe', '嚴重；深刻', '環境汚染は深刻な問題になっている。', '環境污染已成為嚴重問題。', 'Environmental pollution has become a serious problem.', 'adjective'],
  ['貴重', 'きちょう', 'precious; valuable', '寶貴；貴重', '貴重なご意見をいただき感謝します。', '感謝您提供寶貴的意見。', 'Thank you for your valuable opinion.', 'adjective'],
  ['適切', 'てきせつ', 'appropriate; suitable', '適當；適切', '状況に応じて適切な判断を下す。', '依狀況做出適當判斷。', 'Make an appropriate judgment according to the situation.', 'adjective'],
  ['正確', 'せいかく', 'accurate; exact', '正確；準確', '正確なデータを入力してください。', '請輸入準確的資料。', 'Please enter accurate data.', 'adjective'],
  ['積極的', 'せっきょくてき', 'active; proactive', '積極', '新しい企画に積極的に参加する。', '積極參與新企劃。', 'Participate actively in the new project.', 'adjective'],
  ['具体的', 'ぐたいてき', 'concrete; specific', '具體', '具体的な例を挙げて説明する。', '舉出具體例子說明。', 'Explain by giving concrete examples.', 'adjective'],
  ['突然', 'とつぜん', 'suddenly', '突然', '空が暗くなり突然雨が降り出した。', '天空變暗，突然下起雨來。', 'The sky darkened and it suddenly started to rain.', 'other'],
  ['次第に', 'しだいに', 'gradually', '逐漸；漸漸地', '春になり次第に暖かくなってきた。', '到了春天逐漸變暖和了。', 'As spring arrived, it gradually became warmer.', 'time'],
  ['直ちに', 'ただちに', 'immediately', '立刻；馬上', '異常が見つかったら直ちに連絡してください。', '若發現異常請立刻聯絡。', 'Please contact us immediately if an abnormality is found.', 'time'],
  ['少なくとも', 'すくなくとも', 'at least', '至少', '完成まで少なくとも三日はかかる。', '完成至少需要三天。', 'It will take at least three days to complete.', 'other'],
  ['激しい', 'はげしい', 'intense; violent', '劇烈；猛烈', '昨夜は激しい雨が降った。', '昨晚下了猛烈的雨。', 'Heavy rain fell last night.', 'adjective'],
  ['著しい', 'いちじるしい', 'remarkable; striking', '顯著；驚人', '近年、科学技術の進歩が著しい。', '近年科學技術的進步相當顯著。', 'In recent years, the progress of science and technology is remarkable.', 'adjective'],
  ['乏しい', 'とぼしい', 'scarce; lacking', '缺乏；貧乏', 'この土地は水資源に乏しい。', '這片土地缺乏水資源。', 'This land is scarce in water resources.', 'adjective'],
  ['怪しい', 'あやしい', 'suspicious; doubtful', '可疑；奇怪', '夜道で怪しい人影を見かけた。', '在夜路上看到可疑的人影。', 'I spotted a suspicious figure on the night road.', 'adjective'],
  ['頼る', 'たよる', 'to rely on', '依賴；依靠', '他人に頼らず自分で解決したい。', '想不依賴他人自己解決。', 'I want to solve it myself without relying on others.', 'action'],
  ['省く', 'はぶく', 'to omit; to save', '省略；節省', '無駄な手間を省いて効率化する。', '省去無謂的功夫以提高效率。', 'Save unnecessary effort and improve efficiency.', 'action'],
  ['防ぐ', 'ふせぐ', 'to prevent; to defend', '防止；防禦', '手洗いで感染症を防ぐことができる。', '洗手可以預防傳染病。', 'Washing hands can prevent infectious diseases.', 'action'],
  ['補う', 'おぎなう', 'to supplement; to make up for', '彌補；補充', '不足している栄養を食事で補う。', '透過飲食補充不足的營養。', 'Supplement lacking nutrition through meals.', 'action'],
];

export const JLPT_MOCK_N2_VOCAB: VocabRpgWord[] = expandCategorizedVocabRows(
  N2_MOCK_ROWS,
  'n2-mock',
  'N2',
);
