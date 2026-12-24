/**
 * haru 的 Lv.1／Lv.2 日常閒聊各三組（純資料）。
 * 型別與全島彙整見 `../dailyChats.ts`。
 */
import type { LoveDailyChat } from '../dailyChats';

export const HARU_DAILY_CHATS: LoveDailyChat[] = [
  {
    id: 'haru-daily-l1-1', npcId: 'haru', level: 1,
    topicZh: '花草茶的香氣', topicEn: 'The scent of herbal tea',
    lineJa: '{playerName}、今日は新しいハーブが入ったんだ。この香り、好き？',
    lineZh: '{playerName}，今天進了新的香草。你喜歡這個香味嗎？',
    lineEn: '{playerName}, we got fresh herbs today. Do you like this scent?',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l1-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'すごく好きです。ハルさんの淹れるお茶、香りまで優しいんですね。', labelZh: '很喜歡。Haru 泡的茶連香氣都很溫柔呢。', labelEn: 'I love it. Even the aroma of your tea feels gentle.', replyJa: 'うれしいな。じゃあ、今日はこのハーブで、あなたのためだけに淹れてみるね。', replyZh: '好開心。那今天就用這款香草，只為你一個人泡一杯。', replyEn: 'That makes me happy. Then today I will brew this herb just for you.' },
      { id: 'haru-daily-l1-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いい匂いですね。どんな味がするんですか？', labelZh: '很香呢。喝起來是什麼味道？', labelEn: 'It smells nice. What does it taste like?', replyJa: 'ほんのり甘くて、あとからすっと爽やかになるよ。飲んでみる？', replyZh: '微微甘甜，尾韻會變得清爽喔。要不要喝喝看？', replyEn: 'It is faintly sweet, then turns refreshing. Want to try some?' },
      { id: 'haru-daily-l1-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '草の匂いがして、ちょっと苦手かも。', labelZh: '有一股草味，我有點不習慣。', labelEn: 'It smells grassy; I am not really into it.', replyJa: 'あ…そっか。ごめんね、押しつけてしまって。', replyZh: '啊……這樣啊。抱歉，是我太自顧自推薦了。', replyEn: 'Oh... I see. Sorry, I pushed it on you.', tsukkomiZh: 'ハル苦笑：「草の匂い」って、それ薬草茶の一番いいところなんだけどな…。', tsukkomiEn: 'Haru smiles wryly: "Grassy" is exactly the best part of an herbal tea, though...' },
    ],
  },
  {
    id: 'haru-daily-l1-2', npcId: 'haru', level: 1,
    topicZh: '生活日文：おかわり', topicEn: 'Everyday Japanese: okawari',
    lineJa: 'お茶、もう一杯どう？　「おかわり」って言うんだけど、知ってる？',
    lineZh: '要再來一杯茶嗎？日文叫「おかわり」，你知道嗎？',
    lineEn: 'Would you like another cup? In Japanese we say "okawari" — do you know it?',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l1-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい、おかわりお願いします。覚えました、この言葉。', labelZh: '好，請再給我一杯。我記住這個詞了。', labelEn: 'Yes, one more please. I have memorized that word.', replyJa: 'ふふ、じゃあ特別に、ハートのクッキーもつけちゃおうかな。', replyZh: '呵呵，那我特別附上一塊愛心餅乾好了。', replyEn: 'Hehe, then I will add a heart-shaped cookie as a special treat.' },
      { id: 'haru-daily-l1-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おかわり…ですか？　まだ少し残っています。', labelZh: '「おかわり」……嗎？我還剩一點點。', labelEn: 'Okawari...? I still have a little left.', replyJa: 'ゆっくりでいいよ。空になったら教えてね。', replyZh: '慢慢喝就好，喝完再跟我說。', replyEn: 'Take your time. Tell me when it is empty.' },
      { id: 'haru-daily-l1-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'おかわりって、お菓子のことですよね？', labelZh: '「おかわり」是指點心對吧？', labelEn: '"Okawari" means snacks, right?', replyJa: 'あはは、残念。それは「おやつ」だよ。', replyZh: '啊哈哈，可惜。那叫做「おやつ」喔。', replyEn: 'Ahaha, not quite. That would be "oyatsu".', tsukkomiZh: 'ハル忍不住笑：「おかわり」是續碗，「おやつ」才是點心，你今天只想著吃嗎？', tsukkomiEn: 'Haru cannot help laughing: "okawari" is a refill; "oyatsu" is a snack. Were you only thinking about food today?' },
    ],
  },
  {
    id: 'haru-daily-l1-3', npcId: 'haru', level: 1,
    topicZh: '海邊日曬的關心', topicEn: 'Care for the seaside sun',
    lineJa: '今日は日差しが強いね。{playerName}、顔が少し赤いよ。大丈夫？',
    lineZh: '今天陽光很強呢。{playerName}，你的臉有點紅喔。還好嗎？',
    lineEn: 'The sun is strong today. {playerName}, your face is a little red. Are you all right?',
    emotion: 'surprise',
    options: [
      { id: 'haru-daily-l1-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ハルさんが気づいてくれたから、大丈夫です。少し休みますね。', labelZh: '因為有 Haru 注意到，我沒事。我稍微休息一下。', labelEn: 'Since you noticed, I am fine. I will rest a little.', replyJa: 'じゃあ、日陰の席を用意するね。冷たいレモン水もどうぞ。', replyZh: '那我幫你準備陰影處的座位，也請喝點冰檸檬水。', replyEn: 'Then let me set up a shady seat and bring you cold lemon water.' },
      { id: 'haru-daily-l1-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ちょっと暑いですね。でも平気です。', labelZh: '是有點熱，不過沒關係。', labelEn: 'It is a bit hot, but I am okay.', replyJa: '無理しないでね。帽子、貸そうか？', replyZh: '別勉強喔。要不要借你帽子？', replyEn: 'Do not push yourself. Shall I lend you a hat?' },
      { id: 'haru-daily-l1-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '顔が赤いのは、ハルさんを見てるからです。', labelZh: '我臉紅是因為看著 Haru。', labelEn: 'My face is red because I am looking at you.', replyJa: 'えっ…それは、その…日傘を差すね！', replyZh: '咦……那個、那個……我幫你撐陽傘！', replyEn: 'Huh... th-that is... let me open a parasol for you!', tsukkomiZh: 'ハル慌了手腳，差點把檸檬水打翻：「不、不是說這種話的時候吧！」', tsukkomiEn: 'Haru panics and nearly spills the lemon water: "Th-this is not the time for such lines!"' },
    ],
  },
  {
    id: 'haru-daily-l2-1', npcId: 'haru', level: 2,
    topicZh: '第一次的愛心拉花', topicEn: 'The first heart latte art',
    lineJa: 'ねえ、覚えてる？　初めてハートのラテアートを成功させた日のこと。',
    lineZh: '欸，你還記得嗎？第一次成功拉出愛心拉花的那天。',
    lineEn: 'Hey, do you remember the day I first succeeded at heart latte art?',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l2-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろん。あの日のラテ、一生忘れません。', labelZh: '當然記得。那天的拿鐵，我一輩子都不會忘。', labelEn: 'Of course. I will never forget that latte.', replyJa: 'よかった…実はあれから、毎朝ハートの練習してるんだ。', replyZh: '太好了……其實從那天起，我每天早上都在練愛心。', replyEn: 'I am glad... actually, I have practiced hearts every morning since then.' },
      { id: 'haru-daily-l2-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ハートがきれいに出てましたね。', labelZh: '那個愛心拉得很漂亮呢。', labelEn: 'The heart came out beautifully.', replyJa: 'ありがとう。でも、まだまだだよ。', replyZh: '謝謝。不過還差得遠呢。', replyEn: 'Thank you. But I still have a long way to go.' },
      { id: 'haru-daily-l2-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'あれ、そんな日ありましたっけ？', labelZh: '有過那樣的日子嗎？', labelEn: 'Hmm, was there such a day?', replyJa: 'そ、そうだよね。忘れても仕方ないか…', replyZh: '也、也是啦。忘記也沒辦法……', replyEn: 'R-right. I suppose it cannot be helped if you forgot...', tsukkomiZh: 'ハル小小聲嘀咕：「我那天可是緊張到牛奶都打過頭了耶…」', tsukkomiEn: 'Haru mutters quietly: "I was so nervous that day I over-frothed the milk, too..."' },
    ],
  },
  {
    id: 'haru-daily-l2-2', npcId: 'haru', level: 2,
    topicZh: '生活日文：甘さひかえめ', topicEn: 'Everyday Japanese: ama-sa hikaeme',
    lineJa: '「甘さひかえめ」って言えるようになった？　今日の練習、聞かせて。',
    lineZh: '你會說「甘さひかえめ（甜度少一點）」了嗎？讓我聽聽今天的練習。',
    lineEn: 'Can you say "ama-sa hikaeme" now? Let me hear today\'s practice.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l2-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '甘さひかえめで、お願いします。……どうですか？', labelZh: '甜度請少一點，麻煩你了。……怎麼樣？', labelEn: 'A little less sweet, please... how was that?', replyJa: 'はなまる！　じゃあ今日は、その言葉に合う焼き菓子をサービスしちゃうね。', replyZh: '滿分！那今天送你一份配這句話剛剛好的烘焙點心。', replyEn: 'Perfect score! Then today I will treat you to a baked sweet that suits those words.' },
      { id: 'haru-daily-l2-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'あまさ…ひかえめ…で、お願いします。', labelZh: 'あまさ……ひかえめ……麻煩你了。', labelEn: 'Ama-sa... hikaeme... please.', replyJa: 'うん、伝わったよ。ゆっくりで大丈夫。', replyZh: '嗯，我聽懂了。慢慢說就好。', replyEn: 'Yes, I understood. Take your time.' },
      { id: 'haru-daily-l2-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '甘さは、めっちゃ多めでお願いします！', labelZh: '甜度請給我超級多！', labelEn: 'Please make it super sweet!', replyJa: 'ふふ、元気でいいね。でも虫歯には気をつけてね。', replyZh: '呵呵，很有精神很好。但要小心蛀牙喔。', replyEn: 'Hehe, I like your energy. But watch out for cavities.', tsukkomiZh: 'ハル忍住笑：「你把『ひかえめ』換成『めっちゃ』，這已經不是同一個單字了啦。」', tsukkomiEn: 'Haru holds back a laugh: "You swapped hikaeme for metcha — that is not even the same word."' },
    ],
  },
  {
    id: 'haru-daily-l2-3', npcId: 'haru', level: 2,
    topicZh: '打烊後的散步邀約', topicEn: 'A walk after closing time',
    lineJa: 'そろそろお店を閉めるけど…{playerName}、よかったら海沿いまで一緒に歩かない？',
    lineZh: '店差不多要打烊了……{playerName}，要不要一起走到海邊？',
    lineEn: 'I am about to close up... {playerName}, would you like to walk to the shore with me?',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l2-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ぜひ一緒に歩きたいです。夕日がきれいな時間ですもんね。', labelZh: '很想一起走。現在正是夕陽最美的時間呢。', labelEn: 'I would love to walk with you. The sunset is beautiful right now.', replyJa: 'うれしい…じゃあ、少し遠回りして、花畑のほうまで行こうか。', replyZh: '好開心……那我們稍微繞遠路，走到花田那邊吧。', replyEn: 'I am happy... then let us take a detour toward the flower field.' },
      { id: 'haru-daily-l2-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですね。少しだけなら。', labelZh: '好啊，稍微走一下的話。', labelEn: 'Sounds good. Just for a little while.', replyJa: 'うん、少しだけでも嬉しいよ。', replyZh: '嗯，就算只有一下下我也很開心。', replyEn: 'Yes, even a little while makes me happy.' },
      { id: 'haru-daily-l2-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '閉店作業、一人でやってください。', labelZh: '打烊工作請你自己做吧。', labelEn: 'Please handle the closing work by yourself.', replyJa: 'あ…うん、そうだよね。ごめん、急に。', replyZh: '啊……嗯，也是啦。抱歉，突然約你。', replyEn: 'Oh... right. Sorry for asking so suddenly.', tsukkomiZh: 'ハル默默收起圍裙：「我是想約你散步，不是找免費工讀生啊…」', tsukkomiEn: 'Haru quietly folds his apron: "I was asking you for a walk, not hiring free help..."' },
    ],
  },
];
