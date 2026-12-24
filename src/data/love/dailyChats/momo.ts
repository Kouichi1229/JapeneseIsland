/**
 * momo 的 Lv.1／Lv.2 日常閒聊各三組（純資料）。
 * 型別與全島彙整見 `../dailyChats.ts`。
 */
import type { LoveDailyChat } from '../dailyChats';

export const MOMO_DAILY_CHATS: LoveDailyChat[] = [
  {
    id: 'momo-daily-l1-1', npcId: 'momo', level: 1,
    topicZh: '心動廣場推薦路線', topicEn: 'The plaza recommendation route',
    lineJa: 'ねえねえ{playerName}！　心動広場でおすすめの順番、知りたい？',
    lineZh: '欸欸 {playerName}！想知道心動廣場的推薦逛法嗎？',
    lineEn: 'Hey hey {playerName}! Want to know the best order to explore the plaza?',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l1-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモさんの案内なら、どこでも行きます！', labelZh: '只要是 Momo 帶路，哪裡我都去！', labelEn: 'If you are guiding me, I will go anywhere!', replyJa: 'やったー！　じゃあ手をつないで、まず噴水池から出発だよっ！', replyZh: '太好了！那牽著手，先從噴水池出發囉！', replyEn: 'Yay! Then hold my hand — we start at the fountain!' },
      { id: 'momo-daily-l1-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'まず噴水池を見てみたいです。', labelZh: '我想先看看噴水池。', labelEn: 'I would like to see the fountain first.', replyJa: 'いいね！　噴水池はね、夜になるとライトがハートに見えるんだよ。', replyZh: '不錯喔！噴水池到了晚上，燈光會看起來像愛心喔。', replyEn: 'Good pick! At night the lights at the fountain look like a heart.' },
      { id: 'momo-daily-l1-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '案内はいらないから、地図だけください。', labelZh: '不用帶路了，給我地圖就好。', labelEn: 'No need to guide me, just give me a map.', replyJa: 'えーっ、地図よりモモのほうが楽しいのに！', replyZh: '咦——地圖哪有 Momo 好玩！', replyEn: 'What — I am way more fun than a map!', tsukkomiZh: 'モモ嘟嘴：「太過分了！那一頁地圖還是手繪的耶，至少看一下下嘛！」', tsukkomiEn: 'Momo pouts: "So mean! That map page is hand-drawn, at least take one look!"' },
    ],
  },
  {
    id: 'momo-daily-l1-2', npcId: 'momo', level: 1,
    topicZh: '生活日文：まっすぐ', topicEn: 'Everyday Japanese: massugu',
    lineJa: '「まっすぐ行ってください」って、わかる？　島の案内でよく使うんだよ。',
    lineZh: '你知道「まっすぐ行ってください（請直走）」嗎？島上帶路常常用到喔。',
    lineEn: 'Do you know "massugu itte kudasai"? We use it a lot when guiding people here.',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l1-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'まっすぐ行って、右ですね。モモ先生、教え方うまい！', labelZh: '直走然後右轉，對吧？Momo 老師教得真好！', labelEn: 'Go straight, then right. You teach so well, Momo-sensei!', replyJa: 'えへへ、先生って呼ばれちゃった！　じゃあ次の授業は島の秘密にしよっか。', replyZh: '嘿嘿，被叫老師了！那下一堂課就來教島上的秘密吧。', replyEn: 'Hehe, you called me teacher! Then the next lesson will be the island secrets.' },
      { id: 'momo-daily-l1-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'まっすぐ、ですね。覚えました。', labelZh: '直走，對吧。我記住了。', labelEn: 'Go straight, right. I have memorized it.', replyJa: 'その調子！　あとは曲がり角だけ気をつけてね。', replyZh: '就是這樣！接下來只要注意轉角就好。', replyEn: 'That is the spirit! Just watch out at the corners.' },
      { id: 'momo-daily-l1-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'まっすぐ…って、まっくらになること？', labelZh: '「まっすぐ」……是變得一片漆黑的意思嗎？', labelEn: 'Massugu... does it mean pitch black?', replyJa: 'ぶーっ、それは「まっくら」！　似てるけど全然ちがうよー！', replyZh: '噗——那是「まっくら（一片漆黑）」！很像但完全不一樣啦！', replyEn: 'Bzzt — that is "makkura"! Similar sound, completely different meaning!', tsukkomiZh: 'モモ笑得彎腰：「你直走走到天黑，我可不管你喔！」', tsukkomiEn: 'Momo doubles over laughing: "If you walk straight until it gets dark, I am not responsible!"' },
    ],
  },
  {
    id: 'momo-daily-l1-3', npcId: 'momo', level: 1,
    topicZh: '口袋裡的糖果', topicEn: 'Candy in the pocket',
    lineJa: 'はい、あめ玉あげる！　{playerName}、疲れてる顔してるよ？',
    lineZh: '來，給你一顆糖！{playerName}，你看起來有點累喔？',
    lineEn: 'Here, have a candy! {playerName}, you look tired.',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l1-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ありがとう。モモのあめ玉、すごく元気が出ます。', labelZh: '謝謝。Momo 的糖果讓我整個人都精神起來了。', labelEn: 'Thank you. Your candy really cheers me up.', replyJa: 'ほんと？　じゃあ、いつでもポケットに補充しておくねっ！', replyZh: '真的嗎？那我隨時都會補充口袋裡的糖果喔！', replyEn: 'Really? Then I will keep my pocket stocked at all times!' },
      { id: 'momo-daily-l1-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとう。いただきます。', labelZh: '謝謝，我收下了。', labelEn: 'Thank you. I will take it.', replyJa: 'どういたしまして！　甘いものは正義だよ。', replyZh: '不客氣！甜食就是正義！', replyEn: 'You are welcome! Sweets are justice.' },
      { id: 'momo-daily-l1-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'あめ玉より、現金のほうが助かります。', labelZh: '比起糖果，現金比較實際。', labelEn: 'Cash would be more useful than candy.', replyJa: 'もーっ、現金て！　モモのお小遣い、もうないよ！', replyZh: '吼——現金咧！Momo 的零用錢已經沒了啦！', replyEn: 'Hey — cash?! My allowance is already gone!', tsukkomiZh: 'モモ把糖果收回一半：「那給你半顆，當作手續費！」', tsukkomiEn: 'Momo takes back half the candy: "Then you get half a piece as a service fee!"' },
    ],
  },
  {
    id: 'momo-daily-l2-1', npcId: 'momo', level: 2,
    topicZh: '紅橋上的秘密景點', topicEn: 'The secret spot on the red bridge',
    lineJa: 'ねえ、紅い橋の真ん中から見る夕日、知ってる？　すっごくきれいなの！',
    lineZh: '欸，你知道從紅橋正中央看的夕陽嗎？超級漂亮的！',
    lineEn: 'Hey, do you know the sunset seen from the middle of the red bridge? It is gorgeous!',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l2-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモと一緒に見たいです。今度、連れて行ってください。', labelZh: '我想和 Momo 一起看。下次帶我去好嗎？', labelEn: 'I want to see it with you. Please take me next time.', replyJa: 'もちろん！　じゃあ今日の夕方、橋の真ん中で待ち合わせね！', replyZh: '當然！那今天傍晚，在橋中央碰面喔！', replyEn: 'Of course! Then let us meet in the middle of the bridge this evening!' },
      { id: 'momo-daily-l2-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですね。今度見に行ってみます。', labelZh: '聽起來不錯。下次去看看。', labelEn: 'Sounds nice. I will go see it sometime.', replyJa: 'ひとりで行くの？　……ふーん、まあいいけど。', replyZh: '你要一個人去？……哼嗯，算了也可以啦。', replyEn: 'By yourself? ...Hmm, okay I guess.' },
      { id: 'momo-daily-l2-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '橋の上って、べつに普通じゃないですか？', labelZh: '橋上不是沒什麼特別的嗎？', labelEn: 'A bridge is nothing special, is it?', replyJa: 'もう！　モモが教えてあげたのに！', replyZh: '吼！人家特地告訴你的耶！', replyEn: 'Geez! And I was nice enough to tell you!', tsukkomiZh: 'モモ鼓起臉頰：「那你下次自己去看普通的橋啦，哼！」', tsukkomiEn: 'Momo puffs her cheeks: "Then go see a plain bridge by yourself next time, hmph!"' },
    ],
  },
  {
    id: 'momo-daily-l2-2', npcId: 'momo', level: 2,
    topicZh: '生活日文：一緒に行こう', topicEn: 'Everyday Japanese: issho ni ikou',
    lineJa: 'ねっ、「一緒に行こう」って言ってみて！　モモ、その言葉好きなの。',
    lineZh: '來，說說看「一緒に行こう（一起去吧）」！Momo 很喜歡這句話。',
    lineEn: 'Hey, try saying "issho ni ikou"! I love that phrase.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l2-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモ、一緒に行こう。……これからも、ずっと。', labelZh: 'Momo，一起去吧。……今後也一直。', labelEn: 'Momo, let us go together. ...From now on, always.', replyJa: '……うん！　ずっと一緒ね！　約束だよ！', replyZh: '……嗯！一直一起喔！說好了！', replyEn: '...Yes! Together always! Promise!' },
      { id: 'momo-daily-l2-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '一緒に行こう。どこに？', labelZh: '一起去吧。去哪裡？', labelEn: 'Let us go together. Where to?', replyJa: 'えー、どこでもいいよ！　モモはあなたと一緒なら楽しいもん。', replyZh: '咦，哪裡都好啊！Momo 只要跟你一起就很開心。', replyEn: 'Anywhere is fine! I am happy as long as I am with you.' },
      { id: 'momo-daily-l2-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'いっしょに…いかない？　ひとりで行くね。', labelZh: '一起……不去？我自己去好了。', labelEn: 'Together... not going? I will go alone.', replyJa: 'えーん、なんでそうなっちゃうのー！', replyZh: '欸——為什麼會變成這樣啦——！', replyEn: 'Whaaat, why did it turn out like that!', tsukkomiZh: 'モモ抱頭：「我明明是想跟你一起去，怎麼變成自己一個人走了啦！」', tsukkomiEn: 'Momo clutches her head: "I wanted us to go together — how did it turn into you going alone?"' },
    ],
  },
  {
    id: 'momo-daily-l2-3', npcId: 'momo', level: 2,
    topicZh: '走累的腳', topicEn: 'Tired feet',
    lineJa: '{playerName}、足疲れてない？　広場のベンチ、モモの秘密の休憩スポットなんだ。',
    lineZh: '{playerName}，腳痠了嗎？廣場的長椅是 Momo 的秘密休息點喔。',
    lineEn: '{playerName}, are your feet tired? The plaza bench is my secret resting spot.',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l2-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、少し一緒に座ってもいいですか？', labelZh: '那可以一起坐一下嗎？', labelEn: 'Then may I sit with you for a while?', replyJa: 'うん！　はい、ここ。……ちょっと近い？　えへへ。', replyZh: '嗯！來，這裡。……會不會有點近？嘿嘿。', replyEn: 'Yes! Here. ...Is this a bit close? Hehe.' },
      { id: 'momo-daily-l2-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '少し休みましょうか。', labelZh: '稍微休息一下吧。', labelEn: 'Let us rest a little.', replyJa: 'うん、休憩休憩！　モモも隣に座るね。', replyZh: '嗯，休息休息！Momo 也坐你旁邊喔。', replyEn: 'Yes, rest time! I will sit next to you too.' },
      { id: 'momo-daily-l2-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '疲れてないです。まだまだ歩けます。', labelZh: '我不累，還能走很久。', labelEn: 'I am not tired. I can keep walking.', replyJa: 'むー、せっかく秘密の場所教えたのに。', replyZh: '哼——人家特地告訴你秘密地點的說。', replyEn: 'Hmph, and I told you my secret spot.', tsukkomiZh: 'モモ小聲嘀咕：「那張秘密地圖，我要收回來了喔…」', tsukkomiEn: 'Momo mutters: "I am taking that secret map back..."' },
    ],
  },
];
