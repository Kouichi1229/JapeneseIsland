import type { TranslationDictionary } from '../types';

/**
 * Reviewed English copy for the island sandboxes, minigames and learning cards.
 *
 * Keys are the Traditional Chinese source strings (or `{placeholder}` patterns
 * resolved by the legacy DOM bridge). Added after the reviewed core dictionary
 * but before the generated drafts so these hand-checked strings win.
 */
export const uiAreasEn: TranslationDictionary = {
  // ── 助詞小遊戲 ─────────────────────────────────────────────
  '本輪得分 {score}': 'Round score {score}',
  '金幣 +{amount}': 'Coins +{amount}',
  '答對了！+{score} 分': 'Correct! +{score} points',
  '（{choices} 都成立）': '({choices} all work)',
  '助詞小遊戲': 'Particle Game',
  '本輪結算': 'Round Results',
  '全員謝幕！': 'Curtain call for everyone!',
  '答對題數': 'Correct answers',
  '總分': 'Total score',
  '一次答對': 'First-try correct',
  '本輪點亮文法': 'Grammar discovered this round',
  '新點亮': 'New',
  '已點亮': 'Lit',
  '再玩一輪': 'Play again',
  '重新挑戰解鎖 CG': 'Try again to unlock the CG',
  '3D 和風紙飛機動詞靶場': '3D Japanese Paper-Airplane Verb Range',
  '❓ 玩法說明': '❓ How to play',
  '選出正確的變化字尾，讓摺紙飛機命中道場木偶。連續答對 3 題會點燃火焰紙飛機，傷害提升至 -25 HP。':
    'Choose the correct conjugation ending to send a paper airplane into the dojo dummy. Three correct answers in a row ignite the flaming plane and raise damage to -25 HP.',
  '目前戰況': 'Current status',
  '練習模式': 'Practice mode',
  '① て形／た形音變專練': '① Te-form / ta-form sound changes',
  '② 全活用綜合變形（ない・ます・可能・意向）': '② All conjugations (nai, masu, potential, volitional)',
  '重新開始': 'Restart',
  '道場通關獎勵': 'Dojo completion reward',
  '關閉': 'Close',
  '道場突破': 'Dojo cleared',
  '桜': 'Cherry blossom',
  '梅': 'Plum',
  '茶': 'Tea',
  '櫻花枝': 'Cherry branch',
  '凶': 'Bad fortune',
  '玻璃工坊的年輕職人，把夜海的風聲燒進風鈴裡。':
    'A young glassblower who fires the sound of the night sea into wind chimes.',
  '櫻花神木下的茶席主人，總在夜裡留一盞燈。':
    'The tea host beneath the sacred cherry tree always leaves a light on at night.',
  '夜海舞台的歌姬，把心動寫成一首首安可曲。':
    'The songstress of the night-sea stage turns every heartbeat into an encore.',
  '鈴': 'Bell',
  '鞠躬': 'Bow',
  '一拜': 'One bow',
  '{fold}＋{level}，展開後是旋轉 180° 仍對稱的放射花紋。': '{fold} + {level} opens into a radial pattern that stays symmetrical when rotated 180°.',
  '{fold}＋{level}，展開後是上下鏡射的條紋花紋。': '{fold} + {level} opens into striped bands mirrored top to bottom.',
  '茶面鼓起細緻泡沫，就是「ふわふわ」的完成狀態。喝起來會帶一點「苦い」回甘。':
    'When the surface rises into fine ふわふわ foam, the matcha is ready. It tastes faintly 苦い with a sweet finish.',
  '泡沫 {percent}%': 'Foam {percent}%',
  '{season} 練切完成！「{ja}」（{reading}）就是這款菓子的季節主題。':
    '{season} nerikiri complete! The word 「{ja}」 ({reading}) is this sweet’s seasonal theme.',
  '道': 'strokes',
  '二拜': 'Two bows',
  '社務所尚未蓋章': 'The shrine office has not stamped your book yet',
  'WASD／方向鍵移動 · 點擊石板路或景點光圈自動走過去 · 拖曳滑鼠微調鏡頭 · Esc 返回京都島':
    'WASD / arrow keys to move · click the stone path or a spot ring to walk there · drag to adjust the camera · Esc to return to Kyoto Island',
  '竹林茶室：篩抹茶粉 → 按住注熱水 → 手指快速刷茶（速度＋方向折返）；木造染坊：摺布 → 拖曳綁橡皮筋 → 按住拖入染缸控時浸染；町家菓子屋：選四季 → 畫圈揉捏 → 三角棒壓紋 → 點綴金箔。手機直向觸控可直接操作，互動區不會帶動頁面捲動。':
    'Bamboo Tea Room: sift the matcha → hold to pour hot water → whisk quickly (speed and back-and-forth direction); Wooden Dye Works: fold the cloth → drag to tie rubber bands → hold and drag into the dye vat to time the dip; Machiya Sweets Shop: choose a season → knead in circles → press a pattern with the triangular stick → add gold leaf. Touch controls work in portrait on phones without scrolling the page.',
  '木偶靶 HP 歸零！': 'The dummy’s HP is down to zero!',
  '通關獎勵': 'Clear reward',
  '+15 金幣': '+15 coins',
  '已存入現有存檔。': 'has been saved to your current file.',
  '前往【和風歌牌道場】實戰 →': 'Go to the Japanese Karuta Dojo →',
  '再練一次': 'Practice again',
  '變化字尾選項': 'Conjugation ending options',
  '紙飛機出發中…': 'Paper airplane launching…',
  '選擇正確字尾，讓紙飛機命中木偶靶！': 'Choose the correct ending and hit the dummy target!',
  '💥 命中！連續 {combo} 題，紙飛機進入火焰狀態！ -{damage} HP':
    '💥 Hit! {combo} in a row — the paper airplane catches fire! -{damage} HP',
  '💥 命中！ -{damage} HP': '💥 Hit! -{damage} HP',
  '{number} 尚未解鎖': '{number} — locked',
  '重新挑戰 {title} 解鎖 CG': 'Try {title} again to unlock its CG',
  '看結算': 'See results',
  '下一題': 'Next question',
  '本輪登場角色謝幕': 'Curtain call for this round’s cast',
  '本輪登場動物謝幕': 'Curtain call for this round’s animals',
  '把助詞放進空格，看看舞台怎麼演。': 'Drop the particle into the blank and watch the stage react.',
  '選錯也沒關係，先看搞笑後果，再選一次。': 'No worries if you miss — enjoy the funny result, then try again.',
  '這是選錯的畫面，再選一次看看。': 'That was the wrong pick. Try once more.',
  '重選一次': 'Try again',
  '選一個助詞': 'Choose a particle',
  '第 {n} / {total} 題': 'Question {n} / {total}',
  '公布答案：{answer}': 'Answer: {answer}',
  '這一輪答對的助詞沒有對應文法條目，只拿分數與金幣。':
    'The particles you answered correctly this round have no grammar entries, so you only earn points and coins.',
  '助詞挖空': 'Particle blank',
  '填入 {particle}': 'Fill in {particle}',
  '8 題全部第一次就答對，本輪登場的動物一起上台謝幕。':
    'All eight questions were right on the first try — the animals from this round take the stage for a curtain call.',
  '8 題裡第一次就答對 {count} 題，再玩一輪把助詞看熟。':
    'You got {count} of eight right on the first try. Play again to get more comfortable with particles.',

  // ── 紙飛機靶場 ─────────────────────────────────────────────
  '與島民聊聊': 'Chat with a local',
  '紙飛機靶場': 'Paper-Plane Range',
  '玩法說明': 'How to play',
  '↻ 重新開始': '↻ Restart',
  '推薦先玩紙飛機靶場練變形，再去歌牌道場搶牌。':
    'Try the Paper-Plane Range first to practise conjugations, then race for cards in the Karuta Dojo.',

  // ── 網美運河島：屋台與美食小卡 ──────────────────────────────
  '三色糰子': 'Three-colour dango',
  '三色糰子屋台': 'Three-colour dango stall',
  '蘋果糖': 'Candy apple',
  '蘋果糖屋台': 'Candy apple stall',
  '炒麵': 'Yakisoba',
  '炒麵屋台': 'Yakisoba stall',
  '章魚燒': 'Takoyaki',
  '章魚燒屋台': 'Takoyaki stall',
  '品嚐三色糰子': 'Taste the dango',
  '品嚐蘋果糖': 'Taste the candy apple',
  '品嚐鐵板炒麵': 'Taste the yakisoba',
  '品嚐章魚燒': 'Taste the takoyaki',
  '（免費試吃）': ' (free sample)',
  '{taste}（免費試吃）': '{taste} (free sample)',
  'もちもち！（Q彈！）': 'Mochi mochi! (chewy!)',
  'パリパリ！（脆脆的！）': 'Pari pari! (crisp!)',
  'あつあつ！（熱騰騰！）': 'Atsu atsu! (piping hot!)',
  '糰子原是獻給神明的供品；三色象徵櫻花、白雪與紅葉，是花見祭典的定番甜點。':
    'Dango began as an offering to the gods. Its three colours stand for cherry blossoms, snow and autumn leaves, making it a classic hanami festival treat.',
  '蘋果糖自明治時代的祭典攤位流傳至今，糖衣冷卻後像玻璃一樣脆，咬下會有清脆聲響。':
    'Candy apples have been sold at festival stalls since the Meiji era. The sugar coating cools into a glassy shell that cracks loudly when you bite it.',
  '日式炒麵是戰後鐵板攤販文化的代表，醬汁香氣與紅薑絲是祭典夜晚最熟悉的氣味。':
    'Yakisoba represents postwar teppan stall culture; its sauce aroma and pickled red ginger are the familiar scent of a festival night.',
  '章魚燒發源於大阪，據說最早是兒童零食「收音機燒」，圓滾滾的造型象徵團圓。':
    'Takoyaki was born in Osaka, originally a children’s snack called “radio-yaki”. Its round shape symbolises togetherness.',
  '祭典屋台 4/4 全制霸！': 'All 4 festival stalls completed!',
  '解鎖限定頭飾「祭典亮晶晶蘋果糖髮飾」，已存入衣櫃頭飾分頁，可以立刻佩戴。':
    'Unlocked the limited “Sparkling Candy-Apple Hair Clip” headwear. It is saved in the Wardrobe headwear tab and ready to wear.',
  '發音': 'Listen',
  '首次試吃 +5 金幣': 'First taste +5 coins',
  '關閉美食文化小卡': 'Close the food culture card',
  'WASD／方向鍵移動 · 點擊步道自動走 · 小木橋可跨越兩岸 · E 互動':
    'WASD / arrow keys to move · click the path to walk · the small bridge crosses the canal · E to interact',

  // ── 卡拉 OK 結算 ────────────────────────────────────────────
  'RESULT · 紅白歌合戰舞台': 'RESULT · Red & White Song Stage',
  '獲得 {coins} 金幣（已寫入 localStorage 存檔）': 'Earned {coins} coins (saved to your local progress)',
  '唸對單字 {hit} / {total}': 'Words sung correctly {hit} / {total}',
  '擊中單字卡 {hit} / {total}': 'Word cards hit {hit} / {total}',
  '過關句數 {done} / {total}': 'Lines cleared {done} / {total}',
  '最高 COMBO {combo}': 'Best combo {combo}',
  '發音單字命中率': 'Spoken-word hit rate',
  '下落單字命中率': 'Falling-word hit rate',
  '本場點亮文法': 'Grammar lit this session',
  '這一場還沒有點亮文法，唱對整句就能把文法收進收藏！':
    'No grammar lit this session yet — sing a whole line correctly to collect its grammar!',
  '再唱一次': 'Sing again',
  '無法嵌入播放': 'This video cannot be embedded',
  '載入原曲…': 'Loading the original song…',
  '輕點播放': 'Tap to play',
  '麥克風未開啟': 'Microphone off',
  '⏸ 暫停': '⏸ Pause',
  '▶ 播放': '▶ Play',
  '⏹ 停止': '⏹ Stop',
  '第 {current} / {total} 句': 'Line {current} / {total}',
  '⏳ 正在載入 YouTube 原曲…': '⏳ Loading the original YouTube track…',
  '影片無法播放，已切換內建導唱': 'The video cannot play, so the built-in guide melody is playing',
  '▶ 原曲播放中': '▶ Original track playing',
  '⏸ 已暫停': '⏸ Paused',
  '⏳ 緩衝中…': '⏳ Buffering…',
  '準備播放原曲': 'Ready to play the original track',
  '請輕點一下影片中央的播放按鈕，音樂響起後遊戲與歌詞就會自動同步啟動！':
    'Tap the play button in the centre of the video; once the music starts, the game and lyrics sync automatically.',
  '回到歌單': 'Back to the song list',
  '離開舞台': 'Leave the stage',

  // ── 神社與御朱印 ────────────────────────────────────────────
  '參拜流程：鳥居前一禮 → 手水舍 → 拜殿（賽錢 → 搖鈴 → 二拜 → 拍手 → 許願 → 一拜）→ 境內專屬彩蛋 → 社務所蓋章頒發御朱印。':
    'Worship flow: bow before the torii → temizu pavilion → worship hall (offering → bell → two bows → two claps → prayer → one bow) → the shrine’s own easter egg → goshuin stamp at the shrine office.',
  '出雲大社為「二拜四拍手一拜」，其餘七社為「二拜二拍手一拜」；走入模式可用虛擬搖桿或方向鍵，右側動線可快捷跳轉。':
    'Izumo Taisha uses two bows, four claps and one bow; the other seven shrines use two bows, two claps and one bow. In walk mode use the virtual joystick or arrow keys, and the route list on the right jumps you ahead.',
  '御朱印必須完成參拜與彩蛋後才能收藏。': 'You can only collect the goshuin after finishing the worship and the easter egg.',
  'おもかる石': 'Omokaru Stone',
  '輕重石': 'Omokaru Stone (light-or-heavy stone)',
  '江戸風籤詩': 'Edo-style fortune slip',
  '二拝四拍手': 'two bows, four claps',
  '此神社常見 {count} 次拍手，依現場指引完成。':
    'This shrine traditionally uses {count} claps; follow the on-site guidance.',
  '{count} 次拍手': '{count} claps',
  '{count} 次鞠躬': '{count} bows',
  '{count}拝': '{count} bows',
  '{count}拍手': '{count} claps',
  '手水舍': 'Temizu Pavilion',
  '拜殿': 'Worship Hall',
  '社務所': 'Shrine Office',
  '御神籤': 'Fortune Slip',
  '御朱印': 'Goshuin',
  '繪馬': 'Ema',
  '參拜流程': 'Worship flow',
  '參拜流程進度': 'Worship flow progress',
  '關閉參拜流程': 'Close the worship flow',

  // ── 日本地理觀光島 ──────────────────────────────────────────
  '縣市': 'prefectures',
  '（旅遊願望）想在冬天看流冰、泡溫泉吃螃蟹。決定性線索是「流氷」與「カニ」。':
    '(Travel wish) I want to see drift ice, soak in a hot spring and eat crab in winter. The decisive clues are “流氷” and “カニ”.',
  '（地理線索）日本最大湖泊琵琶湖所在縣。線索是「最も面積が大きい湖」。':
    '(Geography clue) The prefecture that contains Lake Biwa, Japan’s largest lake. The clue is “最も面積が大きい湖”.',
  '（祭典線索）夏天大型燈籠山車的ねぶた祭。線索是祭典名稱「ねぶた」。':
    '(Festival clue) The summer ねぶた festival with huge lantern floats. The clue is the festival name “ねぶた”.',
  '（文化線索）日本三名園之一兼六園所在縣，縣廳所在地是金澤市。':
    '(Culture clue) The prefecture that contains Kenroku-en, one of Japan’s three great gardens; its capital is Kanazawa.',
  '米': 'rice', '湖': 'lake', '雪': 'snow', '梨': 'pear', '桃': 'peach',
  '牛仔褲': 'jeans', '橋': 'bridge', '河豚': 'pufferfish', '芋': 'sweet potato',
  '祭典「{name}」在哪個縣市舉辦？': 'In which prefecture is the festival “{name}” held?',
  '請在地圖上點擊「{name}」的位置。': 'Tap the location of “{name}” on the map.',
  '位於{region}、縣廳為{capital}，與{neighbors}相鄰的縣市是？':
    'Which prefecture is in the {region}, has its capital at {capital}, and borders {neighbors}?',
  '正解是{prefecture}（{nameJa}）。{description}':
    'The answer is {prefecture} ({nameJa}). {description}',
  '正解是{prefecture}（{nameJa}）。縣廳所在地為{capital}（{capitalJa}），屬於{region}。':
    'The answer is {prefecture} ({nameJa}). Its capital is {capital} ({capitalJa}), in {region}.',
  '正解是{prefecture}（{nameJa}・{reading}）。{hint}':
    'The answer is {prefecture} ({nameJa}, {reading}). {hint}',
  '正解是{prefecture}（{nameJa}・{reading}），縣廳位於{capital}，屬於{region}。':
    'The answer is {prefecture} ({nameJa}, {reading}). Its capital is {capital}, in {region}.',
  'とうかさん大祭': 'Tōka-san Grand Festival',
  '/ {total} 縣市': '/ {total} prefectures',
  '已探索 {done} / {total} 縣市': 'Explored {done} / {total} prefectures',
  '問答最佳連續 {count} 題': 'Best Q&A streak: {count}',
  '剪影最佳連續 {count} 題': 'Best silhouette streak: {count}',
  '分數': 'Score',
  '經過時間': 'Elapsed time',
  '問題': 'Question',
  '最佳紀錄': 'Best streak',
  '本局最高連勝': 'Best streak this round',
  '歷史最佳連勝': 'All-time best streak',
  '本局狀態': 'Round status',
  '歷史最佳連續 {count} 題': 'Best streak: {count}',
  '全部混合': 'Mix all',
  '看縣名漢字與平假名找位置': 'Read the kanji and hiragana, then find it on the map',
  '看名物找產地縣市': 'Find the prefecture that produces each signature food',
  '看名勝與祭典找所在縣市': 'Find the prefecture for each landmark and festival',
  '用地方、縣廳與鄰縣推理': 'Use the region, capital and neighbouring prefectures to narrow it down',
  '10 題快速局': '10-question quick round',
  '20 題完整局': '20-question full round',
  '📍 位置與讀音': '📍 Location and reading',
  '🍜 代表美食': '🍜 Signature food',
  '⛩️ 名勝與祭典': '⛩️ Landmarks and festivals',
  '🧭 方位與鄰縣': '🧭 Direction and neighbouring prefectures',
  '學習用示意地圖': 'Illustrative learning map',
  '沖繩・離島': 'Okinawa & islands',
  '縣市輪廓特徵': 'Prefecture outline',
  '{name} 輪廓剪影': '{name} outline',
  '約 {area} km²': 'About {area} km²',
  '基本情報': 'Basics',
  '美食與名勝': 'Food & sights',
  '祭典與文化': 'Festivals & culture',
  '道廳／縣廳所在地': 'Capital',
  '面積': 'Area',
  '人口': 'Population',
  '關鍵字': 'Keywords',
  '代表美食': 'Signature food',
  '名勝': 'Famous sights',
  '代表祭典／活動': 'Signature festivals / events',
  '輪廓小知識': 'Outline trivia',
  '方位線索': 'Location clue',
  '已探索': 'Explored',
  '縣市探索資訊卡': 'Prefecture info card',
  '點擊 3D 地圖上的縣市 marker，或使用上方縣市清單，即可查看讀音、地方、美食與名勝。':
    'Tap a prefecture marker on the 3D map, or use the prefecture list above, to see its reading, region, food and sights.',
  '地圖為學習用示意圖，縣界與位置僅供辨識，不可作為行政或測量依據。':
    'This is an illustrative learning map; borders and positions are for recognition only and are not valid for administrative or surveying use.',
  '關閉縣市資訊卡': 'Close prefecture info card',
  '✓ 已探索，已記錄到地理護照': '✓ Explored — recorded in your geography passport',
  '尚未探索：本次點擊會記錄至地理護照': 'Not explored yet — this tap will record it in your geography passport',
  '北海道地方': 'Hokkaidō region',
  '東北地方': 'Tōhoku region',
  '關東地方': 'Kantō region',
  '中部地方': 'Chūbu region',
  '近畿地方': 'Kinki region',
  '中國地方': 'Chūgoku region',
  '四國地方': 'Shikoku region',
  '九州・沖繩地方': 'Kyūshū and Okinawa region',
  '點擊地圖上的縣市作答（可雙指縮放／拖曳平移）':
    'Tap a prefecture on the map to answer (pinch to zoom, drag to pan)',
  '💡 正確縣市已在地圖上閃爍提示，看看它的位置與鄰縣。':
    '💡 The correct prefecture is flashing on the map — compare its position with its neighbours.',
  '八大地方與縣市選單': 'Regions and prefecture menu',
  '八大地方篩選': 'Filter by region',
  '全部 47': 'All 47',
  '縣市清單': 'Prefecture list',
  '此縣市設有主題學習島': '🏝️ This prefecture has a themed learning island',
  '當地代表美食資料建置中。': 'Signature food data is being prepared.',
  '金幣 +{coins}': 'Coins +{coins}',
  '助詞小遊戲結算': 'Particle mini-game results',
  'RESULT · 助詞小遊戲': 'RESULT · PARTICLE MINI-GAME',
  '{total} 題全部第一次就答對，本輪登場的動物一起上台謝幕。':
    'All {total} questions were right on the first try — the animals take a curtain call.',
  '{total} 題裡第一次就答對 {count} 題，再玩一輪把助詞看熟。':
    'You got {count} of {total} right on the first try. Play again to master the particles.',
  '金幣': 'Coins',
  '：縣界、位置與離島取捨皆經簡化，不可作為行政界線或測量依據。':
    ': borders, positions and island selections are simplified and must not be used as administrative boundaries or survey references.',
  '地理達人御朱印已收藏': 'Geography Master goshuin collected',
  '一般模式／職人困難模式（隨機旋轉）': 'Normal / artisan hard mode (random rotation)',
  '學習用示意地圖｜地圖輪廓資料：Natural Earth・Public Domain｜文化與題庫參考：kijtra/prefectures.json、ひなテックGames 都道府県クイズ及日本政府公開統計資料':
    'Schematic map for study | Map outlines: Natural Earth · Public Domain | Culture and quiz references: kijtra/prefectures.json, Hinata Tech Games prefecture quiz, and Japanese government public statistics',
  '縣市輪廓剪影': 'Prefecture silhouette',
  '所屬{region}，觀察海岸線與邊界形狀以便在剪影猜謎中快速辨識':
    '{region}; study the coastline and border shape so you can recognise it quickly in the silhouette quiz.',
  '觀察海岸線與邊界形狀以便在剪影猜謎中快速辨識':
    'Study the coastline and border shape to recognise it quickly in the silhouette quiz.',
  '輪廓剪影': 'Silhouette',
  '前往{island}（{landmark}）→': 'Visit {island} ({landmark}) →',
  '/ {total} 題': '/ {total}',
  '{count} 題': '{count} questions',
  '{count} 連': '{count} in a row',
  '最佳連續 {count}': 'Best streak: {count}',
  '（單局上限）': ' (round cap)',
  '答對 {correct} 題 × 5 = +{coins}': 'Correct answers {correct} × 5 = +{coins}',
  '最高連勝 {best} 題（達 {target} 題 +10）= +{bonus}':
    'Best streak {best} (reach {target} for +10) = +{bonus}',
  '全對獎勵（{done}/{total} +15）= +{bonus}': 'Perfect bonus ({done}/{total} +15) = +{bonus}',
  '再連續答對 {count} 題，即可解鎖地理達人御朱印':
    'Answer {count} more in a row to unlock the Geography Master goshuin',
  '再連續答對 {count} 題即可解鎖御朱印':
    'Answer {count} more in a row to unlock the goshuin',
  '🏅 再連續答對 {count} 題即可解鎖御朱印':
    '🏅 Answer {count} more in a row to unlock the goshuin',
  '依題目顯示的縣名讀音、代表美食、名勝祭典或方位線索，直接點擊地圖上的縣市。 作答期間不顯示縣名；連續答對 {count} 題可解鎖地理達人御朱印。':
    'Read the reading, signature food, landmark, festival or direction clue, then click the prefecture on the map. Prefecture names are hidden while you answer; {count} correct answers in a row unlock the Geography Master goshuin.',
  '🍜 代表美食／名勝：': '🍜 Signature food / landmark: ',
  '查看結算 →': 'View results →',
  '下一題 →': 'Next question →',
  '{hits} / {total} 題': '{hits} / {total}',

  // ── 職人島：抹茶／藍染／和菓子 ──────────────────────────────
  '① 摺布': '① Fold the cloth',
  '② 綁橡皮筋': '② Tie the rubber bands',
  '③ 浸染': '③ Dye',
  '④ 展開': '④ Unfold',
  '① 篩抹茶粉': '① Sift the matcha',
  '② 注熱水': '② Add hot water',
  '③ 刷茶': '③ Whisk',
  '④ 完成': '④ Done',
  '① 選季節': '① Choose a season',
  '② 揉捏塑形': '② Knead and shape',
  '③ 三角棒壓紋': '③ Press with the triangle stick',
  '④ 點綴金箔': '④ Add gold leaf',
  '⑤ 完成': '⑤ Done',
  '3D 染坊準備中…': 'Preparing the 3D dye workshop…',
  '3D 料理台準備中…': 'Preparing the 3D tea counter…',
  '3D 和菓子台準備中…': 'Preparing the 3D wagashi counter…',
  'WebGL 無法初始化，已切換為 2D 染坊；完成流程與獎勵不受影響。':
    'WebGL could not start, so the 2D dye workshop is shown. The steps and rewards are unchanged.',
  'WebGL 無法初始化，已切換為 2D 料理台；完成流程與獎勵不受影響。':
    'WebGL could not start, so the 2D tea counter is shown. The steps and rewards are unchanged.',
  'WebGL 無法初始化，已切換為 2D 和菓子台；完成流程與獎勵不受影響。':
    'WebGL could not start, so the 2D wagashi counter is shown. The steps and rewards are unchanged.',
  '按住布塊往下拖進染缸，或按住布塊不放讓它慢慢沉入；維持按壓，顏色會從水色漸變成濃紺。放開即決定深淺（最長 {seconds} 秒）。':
    'Drag the cloth down into the dye vat, or hold it still to let it sink. Keep pressing and the colour deepens from watery blue to indigo; release to fix the shade (up to {seconds} seconds).',
  '按住布塊往下拖進染缸，或長按布塊壓入': 'Drag the cloth down into the vat, or long-press to push it in',
  '浸染 {seconds} 秒': 'Dyeing {seconds}s',
  '注水量 {percent}%': 'Water {percent}%',
  '揉捏 {percent}%（目標繞行 {turns} 圈）': 'Kneading {percent}% (target {turns} turns)',
  '{count} 條': '{count} bands',
  '維持按壓中…放開即取出': 'Holding… release to lift out',
  '滑過摺法卡片，3D 白布會同步切換三角柱或蛇腹褶皺；點選後進入綁橡皮筋。':
    'Swipe through the folding cards — the 3D white cloth switches between a triangle fold and an accordion fold. Tap one to start tying rubber bands.',
  '在碗內來回輕點或拖曳，把抹茶粉篩進碗裡（{done} / {target}）。粉越細，之後的泡沫越綿密。':
    'Tap or drag back and forth inside the bowl to sift matcha into it ({done} / {target}). Finer powder gives a denser foam later.',
  '用竹鑷子夾起金箔，點擊或拖曳放到喜歡的位置（{done} / {target} 片）。':
    'Pick up gold leaf with the bamboo tweezers, then tap or drag it into place ({done} / {target} pieces).',
  '沿著 5 道發光虛線從和菓子中心往外滑動，壓出五瓣分隔線。':
    'Slide outward from the centre along the five glowing dashed lines to press the five petal separators.',
  '沿著 7 道星芒從中心往外滑動，壓出細長放射紋與金線花火。':
    'Slide outward from the centre along the seven star rays to press long radial lines and gold firework streaks.',
  '先壓出斜向主葉脈，再沿兩側 4 條側脈壓出人字形葉脈。':
    'Press the diagonal main vein first, then the four side veins on both sides to form a herringbone leaf pattern.',
  '沿著背部兩道對稱弧線，壓出圓潤的背脊紋路。':
    'Press along the two symmetrical arcs on the back to create a rounded spine pattern.',
  '花瓣壓好了，點金箔 →': 'Petals pressed — add gold leaf →',
  '重壓花紋': 'Re-press the pattern',
  '綁好了，下一步（染缸へ）': 'Tied — next: the dye vat',
  '全部拆掉重綁': 'Untie all and redo',
  '完成並領取獎勵': 'Finish and claim reward',
  '轉動木盤': 'Rotate the wooden tray',

  // ── 五十音沙盒與學習卡 ──────────────────────────────────────
  '登島觀光漫遊': 'Sightseeing walk',
  '觀光漫遊': 'Sightseeing walk',
  'WASD／方向鍵移動': 'WASD / arrow keys to move',
  '點擊草地、石板路或景點光圈自動走過去': 'Click the grass, stone path or a spot ring to walk there',
  '拖曳滑鼠微調鏡頭': 'Drag the mouse to adjust the camera',
  '觀光漫遊虛擬搖桿：拖曳移動角色': 'Sightseeing joystick: drag to move',
  '關閉操作提示': 'Close the controls hint',
  '五十音總表': 'Kana Chart',
  '字帖練習': 'Writing Practice',
  '拗音由「{first}」與小字「{second}」合讀一拍。':
    'A contracted sound reads {first} plus the small {second} as one beat.',
  '再記一次，下次就會了。': 'Review it once more — you will get it next time.',
  '查看本局成績': 'View this round’s results',
  '再記一次': 'Review again',

  // ── 文法字卡 ────────────────────────────────────────────────
  '助詞聚光燈': 'Particle spotlight',
  '切換助詞視角': 'Switch particle view',
  '主題廣角光': 'Topic wide-angle light',
  '焦點聚光燈': 'Focus spotlight',
  '廣角光・照亮整個話題': 'Wide-angle light · lights up the whole topic',
  '聚光燈・鎖定新資訊焦點': 'Spotlight · locks onto the new information',
  '「は」像廣角光，把雙方已知的話題整片照亮：田中さん是我們正在聊的人，重點在後面的「先生です」。':
    '「は」 works like a wide-angle light that illuminates the topic both sides already know: Tanaka-san is the person we are talking about, and the focus falls on 「先生です」 at the end.',
  '「が」像聚光燈，把新資訊打亮：當老師的人是田中さん，焦點落在「が」前面的名詞，語氣帶有發現或對比感。':
    '「が」 works like a spotlight on new information: Tanaka-san is the one who is the teacher, and the focus falls on the noun before 「が」, with a sense of discovery or contrast.',
  '例句填空：「{sentence}」空格中應填入哪個句型？':
    'Example cloze: “{sentence}” — which pattern fills the blank?',
  '「{pattern}」的核心用法或差異重點是？': 'What is the core usage or key difference of “{pattern}”?',
  '例句中譯：{meaning}': 'Example translation: {meaning}',
  '接續方式：{connection}': 'Formation: {connection}',
  '點擊關鍵詞揭曉': 'Tap a keyword to reveal',
  '二選一': 'two choices',
  'QUICK CHECK · 二選一': 'QUICK CHECK · Pick one',
  '句型 {index} / {total}': 'Pattern {index} / {total}',

  // ── 戀愛心動島 ──────────────────────────────────────────────
  '中央起點': 'Central start',
  '左翼海岸': 'West coast',
  '中央北側高地': 'North highland',
  '右翼市集': 'East market',
  '東南角海灣': 'South-east bay',
  '心動廣場噴水池': 'Heart Plaza Fountain',
  '木棧道碼頭末端': 'End of the boardwalk pier',
  '海風露天咖啡廳': 'Sea-breeze terrace café',
  '結緣神社本殿': 'Matchmaking Shrine Main Hall',
  '星光舞台': 'Starlight Stage',
  '尚未解鎖': 'Locked',
  '海風咖啡廳的溫柔店長，總記得你喜歡的甜度。':
    'The gentle owner of the sea-breeze café who always remembers how sweet you like your drink.',
  '心動廣場的元氣案內員，口袋裡永遠有地圖與糖果。':
    'The energetic guide at Heart Plaza, with a map and candy always in her pocket.',
  '結緣神社的巫女，說話輕柔，會替旅人寫下心願。':
    'A shrine maiden at the matchmaking shrine who speaks softly and writes down travellers’ wishes.',
  '風鈴工坊職人': 'Wind-chime artisan',
  '櫻花茶席主人': 'Sakura tea host',
  '星光舞台歌姬': 'Starlight stage singer',
  '咖啡餐車店長': 'Coffee truck owner',
  '觀光案內所接待': 'Tourist information guide',
  '結緣神社巫女': 'Matchmaking shrine maiden',
  '戀愛公告欄・NPC 位置雷達': 'Love Bulletin · NPC Radar',
  '五大區塊快速瞬移': 'Quick travel: five areas',
  '戀愛心動島 大型環狀箱庭沙盒': 'Love Island — grand ring-shaped diorama',
  '目前可賞圖 {count} 張': '{count} images viewable now',
  '🌸 選最心動的回應即可收藏該階段 CG':
    '🌸 Pick the reply that moves you most to collect this stage’s CG',
  '與 {name} 的心動回憶': 'Heart memories with {name}',

  // ── 神社：繪馬、御守、御神籤、彩蛋 ──────────────────────────
  '2. 寫下願望（{max} 字以內）': '2. Write your wish (up to {max} characters)',
  '我的繪馬（{done} / {total}）': 'My ema ({done} / {total})',
  '繪馬架已掛滿 {max} 塊。': 'The ema rack already holds {max} plaques.',
  '選一塊繪馬圖案，寫下日語或中文願望。掛上後，3D 繪馬架會多出屬於你的那一塊；架上展示最近 {max} 塊，全部願望都保存在護照進度中。':
    'Pick an ema design and write a wish in Japanese or Chinese. Once hung, your plaque appears on the 3D ema rack; the rack shows the latest {max}, and every wish is saved in your passport progress.',
  '收藏日期：': 'Collected on: ',
  '（本站原創向量）': ' (original vector art)',
  '還差 {price} 幣': '{price} coins short',
  '{price} 幣': '{price} coins',
  '{name}：歡迎來到社務所。想為自己或家人請一枚御守嗎？':
    '{name}: Welcome to the shrine office. Would you like an omamori for yourself or your family?',
  '「{name}」已經收藏在護照裡了。': '“{name}” is already in your passport.',
  '請領御守（{price} 幣）': 'Get omamori ({price} coins)',
  '搖籤筒抽籤（今日免費）': 'Shake the fortune box (free today)',
  '搖籤筒抽籤（{price} 金幣）': 'Shake the fortune box ({price} coins)',
  '已綁上的籤詩（{count}）': 'Tied fortune slips ({count})',
  '（點擊重溫）': ' (tap to revisit)',
  '切換神社（{done}/{total}）': 'Switch shrine ({done}/{total})',
  '已收藏（{count}）': 'Collected ({count})',
  '靠近：{name}': 'Near: {name}',
  '{name}例外：{detail}': '{name} exception: {detail}',
  '{name}與境內彩蛋都已完成，已記錄為造訪過的神社（不會宣稱你真的到訪）。':
    '{name} worship and its easter egg are complete, so it is recorded as a visited shrine (this does not claim you physically visited).',
  '💬 {name}：先輕輕一禮，再從參道側邊走進去。':
    '💬 {name}: Bow lightly first, then walk in along the side of the approach.',
  '{count} 張海上大鳥居紀念照已收藏，可再換個角度重拍':
    '{count} commemorative photos of the torii gate are saved — try another angle for a retake.',
  '比想像中輕！おもかる石已舉起': 'Lighter than expected! You lifted the Omokaru Stone.',
  '舉起おもかる石寶珠': 'Lift the Omokaru Stone orb',
  '舉起中…': 'Lifting…',
  '二拝四拍手一拝': 'Two bows, four claps, one bow',
  '參拜流程：鳥居前一禮 → 手水舍 → 拜殿（賽錢 → 搖鈴 → 二拜 → 拍手 → 許願 → 一拜）→ 境內專屬彩蛋 → 社務所蓋章頒發御朱印。 出雲大社為「二拜四拍手一拜」，其餘七社為「二拜二拍手一拜」；走入模式可用虛擬搖桿或方向鍵，右側動線可快捷跳轉。 御朱印必須完成參拜與彩蛋後才能收藏。':
    'Worship flow: bow before the torii → temizu pavilion → worship hall (offering → bell → two bows → two claps → prayer → one bow) → the shrine’s own easter egg → get your goshuin stamped at the shrine office. Izumo Taisha uses two bows, four claps and one bow; the other seven shrines use two bows, two claps and one bow. In walk mode use the virtual joystick or arrow keys, and the route list on the right jumps you ahead. You can only collect the goshuin after finishing the worship and the easter egg.',

  // ── 戀愛島補充 ──────────────────────────────────────────────
  '運河祭典街': 'Canal Festival Street',

  // ── 職人島：單字表與完成步驟 ────────────────────────────────
  '茶筅': 'tea whisk',
  '刷茶／點茶': 'whisk the tea',
  '蓬鬆綿密': 'fluffy and smooth',
  '苦的': 'bitter',
  '折疊': 'fold',
  '綁緊': 'tie tight',
  '浸泡': 'soak',
  '深／濃': 'deep / strong',
  '練切': 'nerikiri',
  '搓圓': 'roll into a ball',
  '按壓': 'press',
  '季節感': 'sense of the season',
  '抹茶點茶步驟': 'Matcha whisking steps',
  '藍染步驟': 'Indigo dyeing steps',
  '和菓子步驟': 'Wagashi steps',
  '🍵 完成並領取獎勵': '🍵 Finish and claim reward',
  '🌀 完成並領取獎勵': '🌀 Finish and claim reward',
  '🌸 完成並領取獎勵': '🌸 Finish and claim reward',
  '茶面鼓起細緻泡沫，就是「': 'The tea surface puffs into fine foam — the “',
  '」的完成狀態。喝起來會帶一點「': '” finished state. It tastes faintly “',
  '」回甘。': '” with a sweet finish.',
  '{season}練切完成！「': '{season} nerikiri complete! The “',
  '」就是這款菓子的季節主題。': '” is this sweet’s seasonal theme.',
  '折法': 'Fold',
  '染色': 'Dye',
  '橡皮筋': 'Rubber bands',
  '花紋種子': 'Pattern seed',
  '按壓布塊': 'Press the cloth',
  '綁橡皮筋畫布：從布的一側拖曳到另一側': 'Rubber-band canvas: drag from one side of the cloth to the other',
  '藍染缸：按住布塊往下拖並維持按壓': 'Indigo vat: drag the cloth down and keep pressing',
  '抹茶碗：在碗內點擊或拖曳撒抹茶粉': 'Matcha bowl: tap or drag inside to sift matcha',
  '抹茶碗：按住注水': 'Matcha bowl: hold to pour water',
  '抹茶碗：按住並快速來回刷動茶筅': 'Matcha bowl: hold and whisk quickly back and forth',
  '完成的一碗抹茶': 'A finished bowl of matcha',
  '轉動木盤 72 度': 'Rotate the wooden tray 72 degrees',
  '選一個季節主題。和菓子最重視「季節感」，顏色與紋樣都跟著季節走。':
    'Choose a seasonal theme. Wagashi values a sense of the season, so colours and patterns follow it.',
  '按住麵團繞著中心畫圈揉捏：累計繞行角度，不規則的麵團就會漸漸收斂成飽滿的圓球。':
    'Press the dough and knead in circles around the centre. As the total angle builds, the uneven dough gradually becomes a plump ball.',
  '用手指或滑鼠從布的一側往任意方向拉出綁線：橫向、縱向或斜角交叉都可以，最多綁 {max} 條。拖曳時布面會亮起預覽綁線，拉得越長越緊越亮。放開就「ギュッ！」箍住布。':
    'Drag from one side of the cloth in any direction to pull a tie: horizontal, vertical or diagonal. You can tie up to {max}. While dragging, a preview line glows on the cloth — longer pulls are tighter and brighter. Release and it snaps tight with a “gyu!”.',
  '已綁 {done} / {total} 條・每條的角度、位置與緊度都會改變展開後的防染白紋（交叉綁會多出星芒）':
    'Tied {done} / {total}. Each band’s angle, position and tightness change the resist pattern when unfolded (crossed bands add starbursts).',
  '先選一種摺法。摺法決定花紋的對稱方式，之後展開就會看到結果。':
    'Choose a fold first. The fold decides the symmetry of the pattern, which you will see when you unfold.',
  '按住碗口注入約 80°C 的熱水，水量蓋過茶粉即可。按住不放會持續注水。':
    'Hold over the bowl to pour hot water at about 80°C, just enough to cover the matcha. Keep holding to keep pouring.',
  '按住碗內快速來回刷動茶筅：偵測「移動速度」與「X／Y 方向折返次數」，像寫 M、W 一樣的節奏最有效。':
    'Hold inside the bowl and whisk quickly back and forth. The game tracks movement speed and X/Y reversals; an M–W rhythm works best.',
  '有效方向折返 {count} / {target}・泡沫 {percent}%': 'Valid reversals {count} / {target} · foam {percent}%',
  '速度太慢、只往同一方向推、或只是按住不動都不算有效刷動。':
    'Too slow, pushing only one way, or just holding still does not count as a valid whisk.',
  '金箔越靠近菓子中心越亮；拖曳可連續撒上多片。':
    'Gold leaf shines brightest near the centre of the sweet; dragging lets you place several pieces in a row.',
  '沿著引導線壓出這款和菓子的紋路。': 'Press along the guide lines to make this wagashi’s pattern.',
  '需要檢查側面凹痕時，點右下角「🔄 轉動木盤」。':
    'To check the side indentations, tap “🔄 Rotate the wooden tray” at the lower right.',
  '{instruction}（{done} / {target} 道）。需要檢查側面凹痕時，點右下角「🔄 轉動木盤」。':
    '{instruction} ({done} / {target} strokes). To check the side indentations, tap “🔄 Rotate the wooden tray” at the lower right.',
  '拖曳可 360° 旋轉、滾輪或雙指縮放，從斜角欣賞花瓣的立體陰影與金箔光澤。':
    'Drag to rotate 360°, scroll or pinch to zoom, and admire the petals’ shadows and gold sheen from an angle.',

  // ── 沖繩民宿學習卡 ──────────────────────────────────────────
  '旅遊小知識': 'Travel note',
  '選一句話回應老闆娘': 'Choose how to reply to the innkeeper',
  '老闆娘的回應': 'The innkeeper replies',
  '紀念獎勵': 'Keepsake',
  '走出民宿': 'Leave the inn',

  // ── 神社常用詞（覆寫機器草稿）─────────────────────────────
  '已收藏御朱印': 'Goshuin collected',
  '已參拜神社': 'Shrines visited',
  '已完成境內彩蛋': 'Shrine easter eggs completed',
  '已請領御守': 'Omamori received',
  '已掛繪馬': 'Ema wishes hung',
  '地理達人御朱印請到地理島挑戰': 'Earn the Geography Master goshuin on Geography Island',
  '社務所・御守授與處': 'Shrine Office · Omamori counter',
  '繪馬掛所許願': 'Hang an ema wish',
  '境內彩蛋': 'Shrine easter egg',
  '社務所蓋章': 'Shrine office stamp',
  '繪馬掛所': 'Ema rack',
  '御守授與處': 'Omamori counter',
  '一般神社常見流程・例外神社另標示': 'Standard shrine steps · exceptions are marked',
  '前往鳥居參拜': 'Go to the torii to worship',
  '查看御朱印': 'View goshuin',
  '🔍 預覽御朱印': '🔍 Preview goshuin',
  '前往社務所領御朱印': 'Go to the shrine office for your goshuin',


  // ── 神社／地理／運河的動態資料文案（以 DOM bridge 翻譯）────────
  '請先完成參拜祈願（手水 → 賽錢 → 搖鈴 → 二拜二拍手一拜），社務所才會蓋章頒發御朱印。':
    'Complete the worship ritual first (temizu → offering → bell → two bows, two claps, one bow), and the shrine office will stamp your goshuin.',
  '參拜已完成，社務所可以蓋章頒發這座神社的御朱印。':
    'Worship is complete; the shrine office can now stamp this shrine’s goshuin.',
  '這枚御朱印已收藏在護照中。': 'This goshuin is already in your passport.',
  '請先完成參拜禮儀（鳥居一禮 → 手水舍 → 拜殿），社務所才會受理御朱印。':
    'Complete the worship steps first (bow at the torii → temizu → worship hall), and the shrine office will process your goshuin.',
  '參拜已完成，再到境內完成這座神社的專屬彩蛋，社務所就會蓋章頒發御朱印。':
    'Worship is complete. Finish this shrine’s own easter egg, and the shrine office will stamp your goshuin.',
  '參拜與境內彩蛋都完成了，社務所可以蓋章頒發這座神社的御朱印。':
    'Worship and the shrine easter egg are both complete; the shrine office can stamp this shrine’s goshuin.',
  '這枚御朱印已收藏在《御朱印收藏冊》中。': 'This goshuin is already in your Goshuin Collection.',
  '縣廳：{capital}。{hint}': 'Capital: {capital}. {hint}',
  '鄰縣：{neighbors}。{hint}': 'Neighbouring prefectures: {neighbors}. {hint}',
  '答對 5 題測驗': 'Answer 5 quiz questions correctly',
  '或完成 1 次每日漂流瓶': 'or complete 1 daily drift bottle',
  '打卡 3 個縣市景點': 'Check in at 3 prefecture spots',
  '登島漫遊靠近景點光圈即可': 'Walk near a spot ring while roaming',
  '購買 1 件特產': 'Buy 1 local speciality',
  '名產圖鑑或限定裝扮皆可': 'A souvenir or a limited outfit counts',
  '前往最近的景點：{name}': 'Head to the nearest spot: {name}',

  // ── 神社彩蛋動態文案 ────────────────────────────────────────
  '{egg}・已完成': '{egg} · Completed',
  '3D 互動・{ja}・{zh}': '3D interaction · {ja}',
  '江戶風籤詩：人の和を大切にすれば道は開く':
    'An Edo-style fortune poem: If you value harmony with others, the way will open.',
  '水面浮現「大吉・縁結び」': 'The water reveals “Great blessing · a good match”.',
};
