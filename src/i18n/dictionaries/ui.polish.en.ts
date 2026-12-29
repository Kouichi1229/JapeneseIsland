import type { TranslationDictionary } from '../types';

/**
 * Reviewed English copy for the shrine/craft English-mode polish pass.
 * Merged before the generated drafts so these human-checked strings win.
 */
export const uiPolishEn: TranslationDictionary = {
  // Verb forms (Verb Dojo plaque, karuta labels).
  '動詞鍛造題目': 'Verb forging question',
  '🔥 火焰紙飛機 · 傷害 -25': '🔥 Flame paper plane · Damage -25',
  'ます形': 'masu-form',
  'て形': 'te-form',
  'た形': 'ta-form',
  'ない形': 'nai-form',
  '可能形': 'potential form',
  '意向形': 'volitional form',
  '命令形': 'imperative form',
  '使役形': 'causative form',

  // Answer stamp (flashcard + grammar card).
  '習得': 'Mastered',
  '已習得': 'Mastered',
  '答對了，{label}': 'Correct! {label}',
  '正解！漂亮的一擊': 'Correct! Nice hit',
  '＋15 金幣已存入錢包，字卡也收入掌握清單。':
    '+15 coins are in your wallet, and this card is now on your mastered list.',
  '這張字卡已收入你的掌握清單。': 'This card is now on your mastered list.',
  '重點句型解析': 'Key sentence pattern',

  // Craft reward toast.
  'craft.slot.headwear': 'Headwear',
  'craft.slot.outfit': 'Outfit',
  'craft.slot.pet': 'Pet',
  '工藝完成': 'Craft complete',
  '已完成過': 'Already completed',
  '尚未完成': 'Not completed yet',
  '獎勵解鎖失敗': 'Reward unlock failed',
  '前往換裝台': 'Go to the dress-up stage',
  '留在工坊': 'Stay in the workshop',
  '重新嘗試': 'Try again',
  '關閉': 'Close',
  '抹茶茶碗小精靈': 'Matcha Bowl Sprite',
  '手作藍染羽織': 'Hand-Dyed Indigo Haori',
  '櫻花練切髮飾': 'Sakura Nerikiri Hairpin',
  '已在衣櫃中，這次不重複發獎。': 'Already in your wardrobe, so no second reward this time.',
  '已免費解鎖到既有換裝台，不需金幣。': 'Unlocked for free on the dress-up stage. No coins needed.',
  '換裝台找不到這個配件，尚未發獎。請回報此問題，或重新整理後再試一次。':
    'The dress-up stage could not find this accessory, so no reward was granted. Please report this or reload and try again.',
  '換裝台拒絕了解鎖（活動限定道具才能免費解鎖），尚未發獎。':
    'The dress-up stage declined the unlock (only event-limited items unlock for free), so no reward was granted.',
  '解鎖沒有寫入衣櫃，尚未發獎，請重試。': 'The unlock did not reach your wardrobe, so no reward was granted. Please try again.',
  '未知的工藝 ID，尚未發獎。': 'Unknown craft, so no reward was granted.',
  '解鎖失敗，請再試一次。': 'Could not unlock the reward. Please try again.',

  // Omikuji booth.
  '籤詩亭・抽一支神籤': 'Omikuji Booth · Draw a Fortune',
  '搖動六角木製籤筒，抽一支日本神籤。抽到「末吉」或「凶」時，可以把籤詩綁到旁邊的白色綁籤架，祈求接下來的學習與好運。':
    'Shake the hexagonal wooden cup to draw a Japanese fortune slip. If you draw Suekichi or Kyo, tie the slip to the white rack beside you and wish for good study luck.',
  '關閉籤詩亭': 'Close the omikuji booth',
  '持有金幣': 'Coins',
  '今日免費抽籤可用': 'Free draw available today',
  '今日再抽需 {cost} 金幣': 'Another draw today costs {cost} coins',
  '已綁籤 {count} 張': 'Tied slips: {count}',
  '搖籤筒抽籤（今日免費）': 'Shake the cup · free today',
  '搖籤筒抽籤（{cost} 金幣）': 'Shake the cup · {cost} coins',
  '籤筒搖動中…': 'Shaking the cup…',
  '籤筒正在搖動，請稍候。': 'The fortune cup is shaking. Please wait a moment.',
  '{label}・神籤運勢': '{label} · Fortune',
  '學習運勢': 'Study luck',
  '抽到{label}也別擔心，把籤詩綁在神社，象徵把不順留在這裡，帶著好運繼續學習。':
    'Drawing {label} is nothing to worry about. Tie the slip at the shrine to leave the rough patch here and keep studying with better luck.',
  '將籤詩綁在神社': 'Tie the fortune slip at the shrine',
  '已綁在神社綁籤架': 'Tied to the shrine rack',
  '綁籤中…': 'Tying the slip…',
  '再抽一支': 'Draw again',
  '白色紙籤已綁上外部 3D 綁籤架，關閉視窗就能看到。':
    'Your white slip is now tied to the 3D rack outside. Close this window to see it.',
  '已綁上的籤詩': 'Tied fortune slips',
  '已綁上的籤詩（{count}）': 'Tied fortune slips ({count})',
  '抽籤結果': 'Fortune result',
  '金幣不足，還差 {missing} 枚。今天再抽一次需要 {cost} 金幣。':
    'Not enough coins: you need {missing} more. Another draw today costs {cost} coins.',
  '綁籤失敗，請確認瀏覽器儲存空間後再試一次。': 'Could not tie the slip. Please check your browser storage and try again.',
  '籤詩與運勢小語為遊戲原創示意，不是任何神社的實際籤文；抽籤與綁籤只保存在這台裝置的遊戲進度中。':
    'These slips and fortunes are original game material, not real fortunes from any shrine. Draws and ties are saved only in this device’s game progress.',

    // Omikuji fortune labels.
  '大吉': 'Great blessing',
  '中吉': 'Good blessing',
  '小吉': 'Small blessing',
  '末吉': 'Future blessing',
  '凶': 'Bad fortune',

  '學業成就御守': 'Study Success Omamori',
  '良緣結緣御守': 'Matchmaking Omamori',
  '交通安全御守': 'Traffic Safety Omamori',
  '合格祈願御守': 'Exam Success Omamori',
  '金運招福御守': 'Good Fortune Omamori',
  '{name}原創錦袋插畫': 'Original omamori pouch illustration: {name}',

  // Omamori counter (shrine office).
  '神社社務所・御守授與處': 'Shrine Office · Omamori counter',
  '關閉御守授與處': 'Close the omamori counter',
  '{npc}：歡迎來到社務所。想為自己或家人請一枚御守嗎？':
    '{npc}: welcome to the shrine office. Would you like an omamori for yourself or your family?',
  '已請領': 'Claimed',
  '已參拜，可領御朱印': 'Worship complete — goshuin available',
  '參拜後可領御朱印': 'Complete worship to get the goshuin',
  '已收藏': 'Collected',
  '{price} 幣': '{price} coins',
  '已收藏於護照': 'Saved in your passport',
  '請領御守（{price} 幣）': 'Claim omamori ({price} coins)',
  '還差 {missing} 幣': '{missing} coins short',
  '我的御守袋': 'My omamori pouch',
  '還沒有御守。請領後會保存在這台裝置的護照進度中。':
    'No omamori yet. Claimed omamori are saved in this device’s passport progress.',
  '「{name}」已經收藏在護照裡了。': '“{name}” is already in your passport.',
  '金幣不足，還差 {missing} 枚。去答題、打卡或玩歌牌賺金幣吧！':
    'Not enough coins: {missing} more needed. Earn coins by answering quizzes, checking in, or playing karuta!',
  '已請領「{name}」，收藏在護照的御守袋中。': 'Claimed “{name}”; it is now in your passport omamori pouch.',
  '請領未完成，請再試一次；不會重複扣金幣。': 'The claim did not complete. Please try again; no coins were deducted twice.',
  '前往御朱印': 'Go to the goshuin',
  '回到參道': 'Back to the approach',

  // Omamori blessings (SVG bag label).
  '學業成就': 'Study success',
  '良緣結緣': 'Good match',
  '交通安全': 'Traffic safety',
  '合格祈願': 'Exam success',
  '金運招福': 'Good fortune',

  // Shrine worship flow (five pale-yellow hint boxes).
  '鳥居': 'Torii',
  '手水': 'Temizu',
  '參拜': 'Worship',
  '彩蛋': 'Easter egg',
  '社務所': 'Shrine office',
  '神職人員': 'Shrine priest',
  '參拜練習': 'Worship practice',
  '參拜流程進度': 'Worship flow progress',
  '鳥居禮儀': 'Torii etiquette',
  '關閉參拜流程': 'Close the worship flow',
  '{npc}：先輕輕一禮，再從參道側邊走進去。':
    '{npc}: bow lightly first, then walk in along the side of the approach path.',
  '一禮，進入參道 →': 'Bow, then enter the approach →',
  '{applies}例外：{note}': 'Exception for {applies}: {note}',
  '手水舍順序練習': 'Temizu purification practice',
  '手水舍：用 3D 竹勺依序潔淨身心': 'Temizu pavilion: purify yourself with the 3D ladle',
  '拖曳水盤上方的竹製柄杓，依序淋左手、淋右手、漱口，最後立起勺柄。水面上的藍色水波光環與步驟標示牌會引導落水位置，也可以直接點擊下方步驟。':
    'Drag the bamboo ladle above the basin to pour over your left hand, right hand and mouth, then stand the ladle upright. The blue rings on the water and the step cards show where to pour; you can also tap the steps below.',
  '✓ 手水完成': '✓ Temizu complete',
  '步驟 {order}／4・': 'Step {order}/4 · ',
  '身心已潔淨，前往拜殿。': 'You are purified. Head to the worship hall.',
  '🖱️ 拖曳或點擊竹勺；手機可直接觸控拖曳。': '🖱️ Drag or tap the ladle; on mobile just touch and drag.',
  '👆 拖曳竹勺': '👆 Drag the ladle',
  '🖱️ 拖曳竹勺': '🖱️ Drag the ladle',
  '✨ 手水完成': '✨ Temizu complete',
  '身心已潔淨，接著沿參道走向拜殿。': 'You are purified. Now walk along the approach to the worship hall.',
  '（途中修正了 {count} 次順序，沒有扣任何進度。）': ' ({count} order corrections along the way, with no progress lost.)',
  '{npc}：別急，現在先「{step}」——{instruction}': '{npc}: take your time. Next is “{step}” — {instruction}',
  '{npc}：現在請「{step}」，水勺會引導你。': '{npc}: please do “{step}” next; the ladle will guide you.',
  '前往拜殿 ➡️': 'Go to the worship hall ➡️',
  '完成 4 步驟後前往拜殿': 'Finish the 4 steps to head to the worship hall',
  '{name}與境內彩蛋都已完成，已記錄為造訪過的神社（不會宣稱你真的到訪）。':
    '{name} and its grounds easter egg are complete, and this shrine is recorded as visited (we never claim you actually went there).',
  '社務所可以蓋章頒發這座神社的遊戲原創御朱印；御朱印不是神社官方授與品。':
    'The shrine office can stamp this shrine’s original game goshuin. It is not an official goshuin issued by the shrine.',
  '前往社務所領御朱印': 'Get the goshuin at the shrine office',
  '結束參拜': 'End the visit',

  '賽錢': 'Offering',
  '許願': 'Wish',
  '1 次鞠躬': '1 bow',
  '2 次鞠躬': '2 bows',
  '1 次拍手': '1 clap',
  '2 次拍手': '2 claps',
  '4 次拍手': '4 claps',
  '二拜之後，雙手合十拍手兩次，聲音清脆即可。':
    'After two bows, bring your palms together and clap twice with a crisp sound.',
  '出雲古禮要拍四次手：二拜之後，穩定地拍手四次，再一次深拜。':
    'The Izumo rite uses four claps: after two bows, clap four times steadily, then bow deeply once more.',
  '一般神社常見流程': 'Common shrine flow',
  '二拜二拍手一拜': 'Two bows, two claps, one bow',
  '二拜四拍手一拜': 'Two bows, four claps, one bow',
  '賽錢與搖鈴依現場狀況增減；五円的「ご縁」只是諧音趣味，不是必要支付，也不保證結緣。':
    'The offering and bell follow each shrine’s own rules; the five-yen “go-en” pun is just wordplay — it is not a required payment and does not guarantee a match.',
  'ドラッグして抹茶粉をふるう': 'Drag to sift the matcha powder',
  '押し続けてお湯を注ぐ': 'Hold to pour the hot water',
  'シャカシャカ！': 'Whisk briskly!',
  'ドラッグで 360° 鑑賞': 'Drag to view it from every angle',
  'お手本：中心から外へスライド': 'Model stroke: slide from the center outward',
  '中心から外へスーッ': 'Slide smoothly from the center outward',
  'お手本：主脈 → 側脈': 'Model stroke: main vein, then side veins',
  '葉脈に沿ってスーッ': 'Slide smoothly along the veins',
  'お手本：背中のカーブ': 'Model stroke: curve along the back',
  '背中に沿ってスーッ': 'Slide smoothly along the back',
  '① 淋左手': '① Left hand',
  '② 淋右手': '② Right hand',
  '③ 漱口': '③ Rinse mouth',
  '④ 立起勺柄': '④ Stand the ladle',
  '清潔左手': 'Rinse your left hand',
  '右手拿勺子，舀水淋在左手上。': 'Hold the ladle in your right hand and pour water over your left hand.',
  '清潔右手': 'Rinse your right hand',
  '把勺子換到左手，舀水淋在右手上。': 'Switch the ladle to your left hand and pour water over your right hand.',
  '漱口': 'Rinse your mouth',
  '將水倒入左手掌心，就著掌心輕輕漱口，不要讓勺子直接碰嘴。':
    'Pour water into your left palm and rinse gently from the palm, without letting the ladle touch your mouth.',
  '立起勺子': 'Stand the ladle upright',
  '再次舀水清潔勺柄，最後把勺子立起、勺口朝下放回原位。':
    'Pour water once more to clean the ladle handle, then stand the ladle upright, bowl facing down, back in place.',

  // Sanpai 3D worship.
  '3D 拜殿參拜': '3D worship hall',
  '參拜完成': 'Worship complete',
  '參拜步驟': 'Worship steps',
  '參拜動作': 'Worship actions',
  '拍手進度 {taps} / {count}': 'Clap progress {taps} / {count}',
  '節拍': 'Beats',
  '投入': 'Offer',
  '投入五円': 'Offer a 5-yen coin',
  '投幣中…': 'Offering…',
  '不投錢，直接繼續': 'Skip the coin and continue',
  '搖鈴': 'Ring the bell',
  '鞠躬': 'Bow',
  '拍手': 'Clap',
  '長按 2 秒集氣許願': 'Hold for 2 seconds to make a wish',
  '放開完成最後一拜': 'Release to finish the final bow',
  '完成參拜 🎉': 'Finish the worship 🎉',
  '再練習一次': 'Practise again',
  '🙏 參拜完成': '🙏 Worship complete',
  '動作非常順暢。': 'Your movements were very smooth.',
  '過程中修正了 {count} 次動作，沒有扣任何進度。': 'You corrected {count} movements along the way, with no progress lost.',
  '社務所已收到你的參拜，接下來可以領取這座神社的遊戲原創御朱印。':
    'The shrine office has recorded your worship. You can now collect this shrine’s original game goshuin.',
  '{shrine}・{summary}。剛剛的賽錢箱投幣、搖鈴、鞠躬與拍手都在同一個 3D 拜殿完成。':
    '{shrine} · {summary}. The offering, bell, bows and claps all happened in the same 3D worship hall.',
  '在同一個 3D 拜殿完成賽錢、搖鈴、鞠躬、拍手與許願；這是一般神社常見流程的練習，實際作法請依現場公告。':
    'Complete the offering, bell, bows, claps and wish in one 3D worship hall. This practises the common shrine flow; follow on-site signs at a real shrine.',
  '{npc}：動作都在同一個 3D 舞台上完成，慢一點也沒關係。':
    '{npc}: every action happens on the same 3D stage, so there is no rush.',
  '惜しい！再瞄準一次（綠色區間已自動放寬）': 'Close! Aim once more (the green zone has widened).',
  '惜しい！再瞄準一次': 'Close! Aim once more.',
  '古禮的四拍手要一拍一拍清楚，再慢一點。': 'The ancient four-clap rite needs one clear clap at a time. Slow down a little.',
  '節奏再慢一點，聽清楚再拍手。': 'Slow the rhythm down and listen before clapping.',
  '集氣還不夠，長按 2 秒把心願好好說完。': 'Not enough charge yet. Hold for 2 seconds to finish your wish.',
  '判定區已自動放寬 {count} 次，祝你投出好緣分。': 'The timing zone widened {count} times. May your coin bring good connections.',
  '出雲古禮': 'Izumo ancient rite',
  '四拍手': 'Four claps',
  '賽錢節奏判定條': 'Offering timing bar',
  '節拍 {taps} / {count}': 'Beats {taps} / {count}',
  '對準綠色區間，點擊右側木框判定條或畫面投入五円。':
    'Line up with the green zone, then tap the wooden timing bar or the stage to offer a 5-yen coin.',
  '抓住畫面中央的鈴緒向下拖曳（或輕點畫面）搖響銅鈴。':
    'Grab the bell rope in the centre and pull it down (or tap the stage) to ring the bell.',
  '點擊畫面或向下滑動，3D 鏡頭會向前傾 90 度深鞠躬。':
    'Tap the stage or swipe down and the 3D camera bows a full 90 degrees.',
  '左右浮現手掌光影，跟著節奏點擊拍手。': 'Palm lights appear left and right. Follow the beat and clap.',
  '長按畫面 2 秒集氣許願，放開後自動完成最後一拜。':
    'Hold the stage for 2 seconds to charge your wish; release to finish the final bow automatically.',
};
