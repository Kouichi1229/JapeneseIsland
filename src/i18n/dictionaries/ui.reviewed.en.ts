import type { TranslationDictionary } from '../types';

/**
 * Reviewed English copy for strings the generated drafts missed.
 *
 * Keys that contain `{name}` style placeholders are also used as runtime
 * patterns by the legacy DOM bridge, so interpolated toast messages and
 * accessibility labels switch language without a codemod in every component.
 */
export const uiReviewedEn: TranslationDictionary = {
  // Dictionary corrections
  '關閉': 'Close',
  '關閉背景音樂': 'Turn off background music',
  '開啟背景音樂': 'Turn on background music',
  '關閉互動音效': 'Turn off interaction sounds',
  '開啟互動音效': 'Turn on interaction sounds',
  '背景音樂與音效控制': 'Background music and sound effects',
  '下一站：': 'Next stop: ',
  '小跟班': 'Companion',
  '服裝': 'Outfits',
  '頭飾': 'Headwear',
  '五官臉型': 'Face & features',
  '衣櫃與配件': 'Wardrobe & accessories',
  'language.zhTW': 'ZH',
  '授与済': 'Granted',
  '絵馬': 'Ema (votive plaque)',
  '武士絵馬': 'Samurai ema (votive plaque)',

  // Home / world chrome
  '選單': 'Menu',
  '收起': 'Close',
  '漫遊中': 'On tour',
  '· 漫遊中': '· On tour',
  '連續 {count} 天': '{count}-day streak',
  '制霸 {done} / {total}': 'Cleared {done} / {total}',
  '冒險者護照 Lv.{level} · {title}': 'Adventurer Passport Lv.{level} · {title}',
  'Lv.{level} · {title}': 'Lv.{level} · {title}',
  '{count} 金幣': '{count} coins',
  'N1 制霸者': 'N1 Champion',
  '語感冒險家': 'Nuance Adventurer',
  '句型探索者': 'Pattern Explorer',
  '觀光客': 'Sightseer',
  '你正在 {browser} 內建瀏覽器開啟。建議改用 Safari／Chrome，3D 島嶼更順暢、聲音也更穩定。':
    'You are using {browser}’s built-in browser. For smoother 3D islands and steadier sound, open this page in Safari or Chrome.',
  '打卡成功！{name} · 獲得 +10 金幣！': 'Checked in at {name} · +10 coins!',
  '金光寶箱：獲得 {amount} 金幣！': 'Golden chest: +{amount} coins!',
  '發現地方名產：{name}！已收入伴手禮圖鑑': 'Found a local specialty: {name}! Added to your souvenir guide.',
  '寶箱開出換裝飾品：{name}！': 'The chest unlocked an outfit accessory: {name}!',
  '旅遊幸運籤：小吉・旅途平安！+25 金幣': 'Travel fortune: small luck · safe travels! +25 coins',
  '飾品已全數收藏，寶箱化作 +80 金幣！': 'You already own every accessory, so the chest turned into +80 coins!',
  '再想一想喔。提示：{hint}': 'Think again. Hint: {hint}',
  '今天想帶點什麼伴手禮呢？': 'What souvenir would you like today?',
  '陪你日語旅行成長': 'Learn Japanese through travel',
  '群島虛擬搖桿：拖曳移動冒險者': 'Island joystick: drag to move the adventurer',

  // Daily drifting bottle
  '今日漂流瓶': 'Today’s drifting bottle',
  '每日限定': 'Daily only',
  '名產 {state}': 'Souvenir: {state}',
  '{percent}% 完成': '{percent}% complete',
  '答對了！{explanation} 獲得 50 EXP、50 金幣與今日紀念章{extra}':
    'Correct! {explanation} You earned 50 EXP, 50 coins and today’s stamp{extra}',
  '，並解鎖新配件「{name}」！': ', and unlocked a new accessory: “{name}”!',
  '今天的漂流瓶已經開過了，明天再來看看吧！': 'Today’s drifting bottle is already open. Come back tomorrow!',
  '已領取': 'Claimed',
  '尚未領取': 'Not claimed yet',

  // Shop / purchase flow
  '限定頭飾': 'Limited headwear',
  '限定服裝': 'Limited outfit',
  '已穿戴': 'Equipped',
  '立即穿戴': 'Equip now',
  '已解鎖': 'Unlocked',
  '購買並穿戴（{price} 幣）': 'Buy & equip ({price} coins)',
  '地方名產': 'Local specialty',
  '已收入和風伴手禮圖鑑冊': 'Added to the souvenir guide',
  '收藏名產（{price} 幣）': 'Collect souvenir ({price} coins)',
  '未收藏': 'Not collected',
  '名產': 'Souvenir',
  '金幣': 'coins',
  '{price} 幣': '{price} coins',
  '還差 {amount} 幣': '{amount} coins short',
  '{count} 枚': '{count} goshuin',
  '枚': 'goshuin',
  '已穿戴「{name}」，回到 3D 地圖就能看見！': 'Wearing “{name}”. Return to the 3D map to see it!',
  '金幣不足，還差 {amount} 枚。去答題、打卡或玩歌牌賺金幣吧！':
    'Not enough coins — you need {amount} more. Earn coins by answering questions, checking in at spots, or playing karuta.',
  '購買成功！已自動解鎖並穿戴「{name}」。': 'Purchase complete! “{name}” is unlocked and equipped.',
  '購買未完成，請再試一次。': 'The purchase did not go through. Please try again.',
  '這件名產已經收藏在和風伴手禮圖鑑冊中囉！': 'This specialty is already in your Japanese souvenir guide!',
  '金幣不足，還差 {amount} 枚。': 'Not enough coins — you need {amount} more.',
  '已收藏「{name}」！可至「裝扮小人與收藏櫃 → 和風伴手禮圖鑑冊」查看例句卡。':
    'Collected “{name}”! Open Dress-up & Collection → Japanese Souvenir Guide to see the example card.',
  '金幣可透過答題（每題 +15）、景點打卡（+10）、每日漂流瓶（+50）與歌牌道場獲得。':
    'Earn coins by answering questions (+15 each), checking in at spots (+10), opening the daily drifting bottle (+50), and playing karuta.',
  '和風伴手禮圖鑑冊（{owned} / {total}）': 'Japanese Souvenir Guide ({owned} / {total})',

  // Souvenir collection
  '和風伴手禮插畫圖鑑冊': 'Japanese Souvenir Illustrated Guide',
  '走訪各座島嶼的特產店，收集地方名產；沖繩旅行島的 4 件跟讀獎勵與「瀨長島・海風白階梯」護照紀念卡也會收進同一本圖鑑。未收藏時只看得見剪影與縣市提示；收藏後會點亮彩色插畫，蓋上紅色「御買上済」紀念章，點擊卡片即可展開日文單字、假名讀音與旅遊例句。':
    'Visit the souvenir shops on each island and collect local specialties. The four read-along rewards from Okinawa Travel Island and the Senaga Island Sea-Breeze White Stairs passport card join the same guide. Locked items show only a silhouette and a prefecture hint; collected items light up in colour, receive a red “purchased” stamp, and open to show the Japanese word, kana reading, and a travel example sentence.',
  '已收藏 {owned} / {total}': 'Collected {owned} / {total}',
  '已收藏 · 點擊看單字與例句': 'Collected · tap to see the word and example',
  '尚未收藏 · {price} 幣': 'Not collected · {price} coins',
  '沖繩旅行島 · 跟讀獎勵': 'Okinawa Travel Island · Read-along reward',
  '通過沖繩旅行島關卡即可收藏': 'Clear an Okinawa Travel Island level to collect it',
  '這件紀念品還在沖繩等你': 'This souvenir is still waiting for you in Okinawa',
  '前往沖繩旅行島的「{name}」，跟村民開口跟讀通過後就能收藏。':
    'Go to “{name}” on Okinawa Travel Island and pass the read-along with a villager to collect it.',
  '沖繩旅行島 · 護照紀念卡': 'Okinawa Travel Island · Passport memorial card',
  '已收錄 · 點擊看旅遊介紹': 'Recorded · tap to read the travel guide',
  '完成沖繩 {count} 關後收錄': 'Recorded after clearing {count} Okinawa levels',
  '沖繩旅行島 · 冒險者護照紀念卡': 'Okinawa Travel Island · Adventurer Passport memorial card',
  '完成沖繩八關後自動收錄': 'Recorded automatically after clearing all eight Okinawa levels',
  '通過海關、搭車、民宿、餐廳、購物、問路、觀光與返程八關，這張瀨長島海風白階梯紀念卡就會蓋進冒險者護照。':
    'Clear all eight levels — customs, train, guesthouse, restaurant, shopping, directions, sightseeing and the trip home — and this Senaga Island Sea-Breeze White Stairs card is stamped into your Adventurer Passport.',
  '這件名產還藏在 {name}': 'This specialty is still hidden in {name}',
  '前往島上的「{name}」，以 {price} 金幣收藏後，就能點亮彩色插畫，並蓋上「御買上済」旅遊紀念章。':
    'Visit “{name}” on the island and collect it for {price} coins to light up the colour artwork and add the “purchased” travel stamp.',

  // Wardrobe / save data
  '裝扮小人與收藏櫃': 'Dress-up & Collection',
  '換裝分類': 'Outfit categories',
  '360 度角色換裝預覽台': '360° character dress-up preview stage',
  '展示台背景色調': 'Stage background colours',
  '{name}背景': '{name} background',
  '眼型選擇': 'Eye shape options',
  '嘴型選擇': 'Mouth shape options',
  '髮色': 'Hair colour',
  '膚色': 'Skin tone',
  '眼型（4 款鏡像動漫眼）': 'Eye shape (4 mirrored anime eyes)',
  '嘴型（4 款簡潔日系線條）': 'Mouth shape (4 clean Japanese-style lines)',
  '隨機搭配（已解鎖）': 'Random outfit (unlocked)',
  '已複製存檔代碼到剪貼簿！': 'Save code copied to the clipboard!',
  '已將存檔代碼顯示在下方欄位，請手動全選複製。': 'The save code is shown below. Select it all and copy it manually.',
  '此裝置未啟用站長密技。': 'Developer codes are not enabled on this device.',
  '站長測試模式：全道具已解鎖（42 件外觀、圖鑑、御朱印、99999 金幣）。':
    'Developer test mode: everything is unlocked (42 cosmetics, guides, goshuin and 99,999 coins).',
  '存檔代碼匯入成功！進度、名產與裝扮已還原。': 'Save code imported! Progress, souvenirs and outfits are restored.',
  '存檔代碼格式無效，請確認完整貼上。': 'That save code is invalid. Paste the complete code and try again.',
  '站長密技：輸入 POKA-DEV-ALL 或 SUNNY2026 後按匯入，即可全解鎖測試。':
    'Developer code: enter POKA-DEV-ALL or SUNNY2026 and press Import to unlock everything for testing.',
  '一鍵恢復一般存檔': 'Restore the normal save',
  '存檔代碼 / 匯入': 'Save code / Import',
  '複製存檔代碼': 'Copy save code',
  '貼上 JLI1-... 存檔代碼還原進度': 'Paste a JLI1-... save code to restore progress',
  '存檔代碼': 'Save code',
  '匯入': 'Import',

  // Progress page
  '已匯入 {file}，進度已完整還原。': 'Imported {file}. Your progress has been fully restored.',
  '全島制霸進度 {percent}%': 'Archipelago completion {percent}%',
  '放大檢視 {title} 御朱印': 'Enlarge the {title} goshuin',
  '禦朱印已收集': 'Goshuin collected',
  '御朱印已收集': 'Goshuin collected',
  '還沒有文化御朱印。前往 ': 'No culture goshuin yet. Visit ',
  ' 完成參拜，或到 ': ' to complete a visit, or go to ',
  ' 連續答對 3 題。': ' and answer 3 questions correctly in a row.',

  // 3D accessibility labels and walk HUD
  '運河島時段氛圍控制列': 'Canal island time-of-day mood controls',
  '時段氛圍切換': 'Switch time-of-day mood',
  '施放和風煙火': 'Launch Japanese fireworks',
  '網美拍照模式': 'Photo mode',
  '進入網美拍照模式': 'Enter photo mode',
  '拍照姿勢選擇': 'Choose a photo pose',
  '關閉美食文化小卡': 'Close the food and culture card',
  '關閉操作提示': 'Close the controls hint',
  '撿取金色寶物': 'Pick up the golden treasure',
  '互動或前往最近的景點': 'Interact or head to the nearest spot',
  '互動：開始卡拉 OK': 'Interact: start karaoke',
  '京都 二年坂・三年坂 沙盒場景': 'Kyoto Ninenzaka and Sannenzaka sandbox scene',
  '{name} 運河觀光漫遊': '{name} canal sightseeing walk',
  '{name} 室內 Disco 舞廳漫遊': 'Indoor Disco lounge walk on {name}',
  '景點打卡 {visited} / {total}': 'Spot check-ins {visited} / {total}',
  '祭典屋台試吃 {tasted} / {total}': 'Festival stall tastings {tasted} / {total}',
  '切換{name}氛圍': 'Switch to {name} mood',
  '祭典屋台試吃 0 / 4': 'Festival stall tastings 0 / 4',
  '{name} 打卡': 'Check in at {name}',
  '前往 {name}': 'Go to {name}',
  '{name}拿到手上了！': 'You picked up {name}!',
  '首次試吃 {name} +5 金幣！': 'First taste of {name}: +5 coins!',
  '{name}季': '{name} season',
  '春': 'Spring',
  '夏': 'Summer',
  '秋': 'Autumn',
  '冬': 'Winter',

  // Geography island
  '美食與名勝': 'Food & landmarks',
  '祭典與文化': 'Festivals & culture',
  '基本情報': 'Basic info',
  '縣市輪廓特徵': 'Prefecture silhouette',
  '所屬{name}，觀察海岸線與邊界形狀以便在剪影猜謎中快速辨識':
    'Located in {name}. Watch the coastline and border shapes to recognise it quickly in the silhouette quiz.',
  '{name} 輪廓剪影': '{name} silhouette',
  '關閉縣市資訊卡': 'Close the prefecture info card',
  '縣市資訊分類': 'Prefecture info categories',
  '八大地方與縣市選單': 'Eight regions and prefecture menu',
  '八大地方篩選': 'Filter by eight regions',
  '縣市清單': 'Prefecture list',
  '已探索': 'Explored',
  '地理挑戰模式切換': 'Geography challenge mode',
  '關閉資料來源說明': 'Close the data source notes',
  '再連續答對 {count} 題，即可解鎖地理達人御朱印':
    'Answer {count} more questions correctly in a row to unlock the Geography Master goshuin',
  '就是這裡！{name}（{ja}）': 'That’s it! {name} ({ja})',
  '這是{name}（{ja}），再試一次！': 'That is {name} ({ja}). Try again!',
  '指北針，北方相對剪影旋轉 {angle} 度': 'Compass: north is rotated {angle}° relative to the silhouette',

  // Craft island
  '三棟職人工坊': 'Three artisan workshops',
  '目前選擇的工坊': 'Selected workshop',
  '本次工藝的日語詞彙': 'Japanese vocabulary for this craft',
  '關閉工坊': 'Close the workshop',
  '{name}日語詞彙': 'Japanese vocabulary for {name}',
  '這項工藝已完成過，配件已在衣櫃；重玩只會練習，不會重複發獎。':
    'You have already completed this craft and own the accessory. Replaying is practice only and will not award it again.',
  '前往換裝台': 'Go to the dress-up stage',

  // Particle game
  '助詞挖空': 'Particle blank',
  '填入 {particle}': 'Fill in {particle}',
  '第 {n} 題，共 {total} 題': 'Question {n} of {total}',
  '選一個助詞': 'Choose a particle',
  '公布答案：{answer}': 'Answer: {answer}',
  '答對了！+{score} 分{extra}': 'Correct! +{score} points{extra}',
  '8 題裡第一次就答對 {count} 題，再玩一輪把助詞看熟。':
    'You got {count} of 8 questions right on the first try. Play another round to master the particles.',
  '助詞小遊戲結算': 'Particle game results',
  '本輪點亮文法': 'Grammar lit up this round',
  '本輪登場角色謝幕': 'Curtain call for this round’s characters',

  // Verb dojo / karuta
  '3D 和風紙飛機動詞靶場': '3D Japanese paper-plane verb range',
  '新手變形記憶秘笈': 'Beginner conjugation memory guide',
  '五段動詞變化地圖': 'Godan verb conjugation map',
  'て形音便口訣': 'Te-form sound change mnemonic',
  '目前戰況': 'Current status',
  '練習模式': 'Practice mode',
  '道場通關獎勵': 'Dojo clear reward',
  '變化字尾選項': 'Conjugation ending options',
  '💥 命中！連續 {combo} 題，紙飛機進入火焰狀態！ -{damage} HP':
    '💥 Hit! {combo} in a row — the paper plane is on fire! -{damage} HP',
  '💥 命中！ -{damage} HP': '💥 Hit! -{damage} HP',
  '{tip}　正確：{answer}': '{tip} Correct: {answer}',
  '花札：{label}': 'Hanafuda: {label}',
  '搶到了！ {combo} COMBO': 'Got it! {combo} COMBO',
  '鍛造秘訣：{tip}': 'Forging tip: {tip}',
  '被{name}搶走了！': '{name} took it!',
  '正解：{answer}': 'Correct answer: {answer}',
  '{speed}s 搶牌': 'Card grab in {speed}s',
  '剩餘 {time} 秒': '{time}s left',

  // Grammar card / kana practice / quiz
  '例句填空：「{sentence}」空格中應填入哪個句型？':
    'Fill the example: which pattern belongs in the blank in “{sentence}”?',
  '中譯：{text}': 'Chinese meaning: {text}',
  '「{pattern}」的核心用法或差異重點是？': 'What is the core usage or key difference of “{pattern}”?',
  '例句中譯：{text}': 'Example meaning: {text}',
  '接續方式：{text}': 'Formation: {text}',
  '{pattern} 已習得': '{pattern} learned',
  '句型字卡 {n} / {total}': 'Pattern card {n} / {total}',
  '播放例句 {n} 的日語發音': 'Play the Japanese audio for example {n}',
  '點擊感受「{pattern}」的語感': 'Tap to feel the nuance of “{pattern}”',
  '已感受 {n} 次': 'Felt {n} times',
  '{title}互動元件': '{title} interactive widget',
  '{kana} 描紅練習畫布': '{kana} tracing practice canvas',
  '{kana} {romaji} 已完成': '{kana} {romaji} completed',
  '字卡 {n} / {total}': 'Flashcard {n} / {total}',
  '答對了，{label}': 'Correct — {label}',
  '字卡 {n} 複習面': 'Flashcard {n} review side',
  '下一站：{name} · {subtitle}': 'Next stop: {name} · {subtitle}',

  // Shrine / omamori / omikuji / ema
  '八座名社圖鑑': 'Guide to eight famous shrines',
  '關閉圖鑑': 'Close the guide',
  '神社島快速操作': 'Shrine island quick controls',
  '參道進度': 'Approach path progress',
  '目前選擇的神社': 'Selected shrine',
  '參道動線': 'Approach route',
  '關閉彩蛋': 'Close the Easter egg',
  '收起小知識卡': 'Collapse the trivia card',
  '關閉社務所': 'Close the shrine office',
  '關閉御朱印預覽': 'Close the goshuin preview',
  '關閉參拜流程': 'Close the worship flow',
  '參拜流程進度': 'Worship flow progress',
  '鳥居禮儀': 'Torii etiquette',
  '參拜完成': 'Worship complete',
  '關閉御守授與處': 'Close the omamori counter',
  '關閉繪馬掛所': 'Close the ema rack',
  '查看已掛上的繪馬': 'View a hanging ema',
  '繪馬許願表單': 'Ema wish form',
  '我的繪馬': 'My ema',
  '關閉籤詩亭': 'Close the fortune booth',
  '抽籤結果': 'Fortune result',
  '已綁上的籤詩': 'Tied fortunes',
  '海上大鳥居紀念照預覽': 'Preview of the sea torii memorial photo',
  '花帶顏色': 'Ribbon colour',
  '花帶顏色 {name}': 'Ribbon colour {name}',
  '{motif}圖案的繪馬': 'Ema with a {motif} design',
  '繪馬架已掛滿 {count} 塊，先保留最想實現的願望吧。':
    'The ema rack is full with {count} plaques. Keep only the wish you most want to come true.',
  '「{name}」已經收藏在護照裡了。': '“{name}” is already in your passport.',

  '已請領「{name}」，收藏在護照的御守袋中。': 'You received “{name}”. It is stored in the omamori pouch in your passport.',
  '金幣不足，還差 {amount} 枚。今天再抽一次需要 {cost} 金幣。':
    'Not enough coins — you need {amount} more. Another draw today costs {cost} coins.',
  '搖籤筒抽籤（{cost} 金幣）': 'Shake the fortune cylinder ({cost} coins)',
  '{name}原創錦袋插畫': 'Original brocade pouch illustration for {name}',
  '第 {count} 張海上大鳥居紀念照已收藏，可再換個角度重拍':
    'Sea torii memorial photo #{count} saved. Try another angle for a new shot.',
  '拍手進度 {claps} / {total}': 'Clap progress {claps} / {total}',
  '拍手進度 {claps} / {total}，已完成一鞠躬': 'Clap progress {claps} / {total} — one bow completed',

  // Shrine mini-games
  '過程中修正了 {count} 次動作，沒有扣任何進度。':
    'You corrected your movements {count} times, with no progress lost.',
  '判定區已自動放寬 {count} 次，祝你投出好緣分。':
    'The timing window was widened {count} times automatically. May your offering bring good fortune.',
  '（途中修正了 {count} 次順序，沒有扣任何進度。）':
    '(You corrected the order {count} times along the way, with no progress lost.)',
  '{npc}：別急，現在先「{step}」——{instruction}':
    '{npc}: Take your time. First, “{step}” — {instruction}',

  // Karaoke
  '重新示範「{jp}」': 'Show the “{jp}” demonstration again',
  '⏪ 重播「{jp}」': '⏪ Replay “{jp}”',
  '整句全數擊中！「{jp}」發光獎勵': 'Every note hit! “{jp}” glow bonus',
  '第 {n} 句句首微調': 'Fine-tune the start of line {n}',
  '未校準 · 推估 {value}': 'Uncalibrated · estimated {value}',
  '±{seconds} 秒': '±{seconds}s',
  '第 {lane} 軌，按鍵 {key}': 'Lane {lane}, key {key}',
  '第 {n} 句，點擊重聽：{jp}': 'Line {n} — tap to hear it again: {jp}',
  '下一句：{jp}': 'Next line: {jp}',
  '{value}型': 'Type {value}',
  '辨識到：{text}': 'Recognised: {text}',
  '剩餘 {seconds} 秒': '{seconds}s left',

  // Crafts mini-games
  '藍染花紋：{fold}、{dye}': 'Indigo pattern: {fold}, {dye}',
  '只浸了 {seconds} 秒，布還沒吃色（至少要 {minimum} 秒）。再拉進染缸一次。':
    'Only dipped for {seconds}s — the cloth has not taken the dye yet (at least {minimum}s). Dip it in the vat once more.',
  '最多綁 {count} 條橡皮筋，這樣就夠了。': 'You can tie at most {count} rubber bands — that is enough.',
  '{season}練切{step}畫布': '{season} nerikiri canvas ({step})',
  '塑形': 'shaping',
  '壓紋': 'pressing',
  '點金箔': 'gold-leaf',
  '完成': 'Complete',

  // Culture reward toast
  '解鎖失敗（{reason}）。': 'Unlock failed ({reason}).',
  '解鎖沒有寫入衣櫃，尚未發獎，請重試。': 'The unlock was not saved to the wardrobe and no reward was granted. Please try again.',
  '已在衣櫃中，這次不重複發獎。': 'Already in your wardrobe, so no reward was granted again.',
  '已免費解鎖到既有換裝台，不需金幣。': 'Unlocked for free on the existing dress-up stage — no coins needed.',
  '解鎖限定頭飾「祭典亮晶晶蘋果糖髮飾」，已存入衣櫃頭飾分頁，可以立刻佩戴。':
    'Unlocked the limited “Festival Sparkling Candy Apple Hairpin” headwear. It is saved in the headwear tab and ready to wear.',

  // Music controls
  '開': 'On',
  '關': 'Off',
  'BGM 開': 'BGM On',
  'BGM 關': 'BGM Off',
  '音效 開': 'SFX On',
  '音效 關': 'SFX Off',

  // Okinawa souvenirs, passport cards and follow-along phrases
  '沖繩入境記念章': 'Okinawa entry memorial stamp',
  '沖繩雙球冰淇淋': 'Okinawa double-scoop ice cream',
  '紅型染布書籤': 'Bingata-dyed cloth bookmark',
  'Q版石獅子公仔': 'Chibi shisa figurine',
  '竹富島星砂玻璃瓶': 'Taketomi Island star-sand glass bottle',
  '第 1 關海關通關獎勵。朱紅圓章上有波浪、棕櫚樹與「沖縄到着」字樣。':
    'Customs level 1 reward. A vermilion round stamp with waves, palm trees and the words “Okinawa arrival”.',
  '第 2 關搭車通關獎勵。白色車廂、紅橘腰線與深灰軌道底座，可拿在右手。':
    'Train level 2 reward. A white carriage with a red-orange stripe on a dark grey track base, held in the right hand.',
  '第 3 關民宿通關獎勵。黑琴身、白色琴面與金色琴軸的沖繩傳統樂器模型。':
    'Guesthouse level 3 reward. A model of a traditional Okinawan instrument with a black body, white soundboard and gold tuning pegs.',
  '第 4 關餐廳通關獎勵。鹽味蘇打與紅芋雙球，插著一片餅乾。':
    'Restaurant level 4 reward. Salt-soda and purple sweet potato scoops with a cookie on top.',
  '第 5 關購物通關獎勵。鮮黃底、朱紅扶桑花與群青海浪的傳統紅型書籤。':
    'Shopping level 5 reward. A traditional bingata bookmark with a bright yellow base, vermilion hibiscus and deep-blue waves.',
  '第 6 關問路通關獎勵。赤陶色大頭石獅子，張嘴露出紅舌與金色捲毛。':
    'Directions level 6 reward. A terracotta shisa with a big head, open mouth, red tongue and golden curls.',
  '第 7 關觀光通關獎勵。軟木塞玻璃瓶裝著淺藍細沙與金色五角星砂。':
    'Sightseeing level 7 reward. A corked glass bottle filled with pale-blue sand and golden star-shaped grains.',
  '第 8 關返程通關獎勵。漸層藍海、白沙灘與鯨鯊剪影的通關紀念明信片。':
    'Return trip level 8 reward. A commemorative postcard with a gradient blue sea, white beach and whale-shark silhouette.',
  '完成沖繩八關後收錄的護照紀念卡。藍天、漸層碧海、白色階梯露台與夕陽海平線，重現瀨長島 Umikaji Terrace 的海景。':
    'Passport memorial card awarded after clearing all eight Okinawa levels. Blue sky, turquoise sea, white terraced steps and a sunset horizon recreate the view from Senaga Island’s Umikaji Terrace.',
  '我是來觀光的。': 'I’m here sightseeing.',
  '我想去那霸機場。': 'I’d like to go to Naha Airport.',
  '我要辦理入住。': 'I’d like to check in.',
  '請給我一份沖繩麵。': 'One Okinawan soba, please.',
  '請給我兩個這個。': 'Two of these, please.',
  '不好意思，車站在哪裡？': 'Excuse me, where is the station?',
  '可以拍照嗎？': 'May I take a photo?',
  '承蒙您照顧了。': 'Thank you for taking care of me.',

  // Shop data missing from the generated drafts
  '京都府・伏見': 'Kyoto · Fushimi',
  '福井縣・勝山': 'Fukui · Katsuyama',
  '大分縣・別府': 'Oita · Beppu',
  '把湯布院的小木桶斜戴在頭上，泡湯前記得先向同行的人說一聲「お先に」，授受與款待的禮儀就從這裡開始。':
    'Wear the little Yufuin bucket at an angle on your head. Before entering the bath, remember to say “osaki ni” to your companions — the etiquette of giving and hospitality starts here.',
  '靜岡縣・富士山': 'Shizuoka · Mount Fuji',
  '國際通・かりゆし伴手禮': 'Kokusai Street · Kariyushi Souvenirs',
  '紅瓦街角的南國小舖，かりゆし花襯衫與黑糖點心最受歡迎。':
    'A tropical little shop on a red-tile corner, best known for kariyushi shirts and brown-sugar sweets.',
  '沖繩かりゆし花襯衫短褲組': 'Okinawa Kariyushi Shirt and Shorts Set',
  '海藍色扶桑花襯衫搭配深藍休閒短褲，袖口與口袋繡著朱紅扶桑花，是最有南國度假氣氛的かりゆし裝扮。':
    'A sea-blue hibiscus shirt with navy casual shorts, embroidered with vermilion hibiscus at the cuffs and pockets — the most tropical kariyushi outfit.',
  '沖繩砂糖天婦羅': 'Okinawa Sugar Tempura',
  '沖繩傳統炸菓子，外酥內鬆，裹著黑糖與砂糖的香甜滋味，是國際通最常見的散步甜點。':
    'A traditional Okinawan fried sweet with a crisp outside and fluffy inside, coated in brown sugar and white sugar — the most common street snack on Kokusai Street.',
  '我在國際通買了三個砂糖天婦羅。': 'I bought three sugar tempura on Kokusai Street.',
};
