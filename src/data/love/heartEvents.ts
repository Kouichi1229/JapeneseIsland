/**
 * 戀愛心動島「心動小劇場（Heart Event）」首波 12 場完整劇本（純資料層）。
 *
 * 六位角色各有 Lv.1 初識事件與 Lv.2 背景初心事件；觸發時由
 * `components/world/love/HeartEventCutscene.tsx` 黑幕轉場到專屬約會地點，
 * 自動切換晝夜光影與立繪表情。每場 6 句主線台詞＋3 選 1 回答
 * （大心動 +15／普通 +5／白目踩雷 -10）＋1 句收尾。
 * 本檔只含資料，不碰 React／window／Three.js。
 */
import type { LoveEmotion, LoveNpcId, LoveTimeOfDay } from '../../features/love/types';

export type LoveHeartEventLine = {
  id: string;
  emotion: LoveEmotion;
  ja: string;
  zh: string;
  en: string;
};

export type LoveHeartEventOption = {
  id: string;
  labelJa: string;
  labelZh: string;
  labelEn: string;
  delta: 15 | 5 | -10;
  emotion: LoveEmotion;
  replyJa: string;
  replyZh: string;
  replyEn: string;
  tsukkomiZh?: string;
  tsukkomiEn?: string;
};

export type LoveHeartEventLocation = {
  x: number;
  z: number;
  label: string;
  labelZh: string;
  labelEn: string;
};

export type LoveHeartEvent = {
  id: string;
  npcId: LoveNpcId;
  level: 1 | 2;
  titleZh: string;
  titleEn: string;
  location: LoveHeartEventLocation;
  timeOfDay: LoveTimeOfDay;
  lines: LoveHeartEventLine[];
  options: [LoveHeartEventOption, LoveHeartEventOption, LoveHeartEventOption];
  closing: { ja: string; zh: string; en: string };
};

export const LOVE_HEART_EVENTS: LoveHeartEvent[] = [
  // ── ハル ──────────────────────────────────────────────
  {
    id: 'haru-heart-lv1', npcId: 'haru', level: 1,
    titleZh: '花田涼亭的第一杯茶', titleEn: 'The first tea at the flower gazebo',
    location: { x: -44, z: 24, label: '花田涼亭', labelZh: '花田涼亭', labelEn: 'Flower gazebo' },
    timeOfDay: 'day',
    lines: [
      { id: 'haru-heart-lv1-1', emotion: 'surprise', ja: '{playerName}、来てくれたんだ。ここ、僕のいちばん好きな場所なんだよ。', zh: '{playerName}，你來了。這裡是我最喜歡的地方喔。', en: '{playerName}, you came. This is my favorite place.' },
      { id: 'haru-heart-lv1-2', emotion: 'normal', ja: '花畑の真ん中で飲むお茶は、なぜかいつもより甘く感じるんだ。', zh: '在花田中央喝茶，不知為何總覺得比平常更甜。', en: 'Tea in the middle of the flower field somehow tastes sweeter.' },
      { id: 'haru-heart-lv1-3', emotion: 'blush', ja: '小さい頃、祖母とよくここでお茶をしていたんだ。……ちょっと懐かしいな。', zh: '小時候我常和奶奶在這裡喝茶。……有點懷念呢。', en: 'When I was small, I often had tea here with my grandmother. ...I feel a little nostalgic.' },
      { id: 'haru-heart-lv1-4', emotion: 'normal', ja: 'この島に来る旅人は、みんなすぐに去ってしまう。……君も、そうなのかな。', zh: '來這座島的旅人，大家都很快就離開了。……你也會這樣嗎？', en: 'Travellers who come here all leave soon. ...Will you, too?' },
      { id: 'haru-heart-lv1-5', emotion: 'blush', ja: 'あ、ごめん。変なこと聞いちゃったね。お茶、冷めないうちに飲もうか。', zh: '啊，抱歉。問了奇怪的話。茶要涼了，快喝吧。', en: 'Ah, sorry. That was a strange question. Let us drink before it cools.' },
      { id: 'haru-heart-lv1-6', emotion: 'blush', ja: '……ねえ、{playerName}。また、ここに来てくれる？', zh: '……欸，{playerName}。你還會再來這裡嗎？', en: '...Hey, {playerName}. Will you come here again?' },
    ],
    options: [
      { id: 'haru-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: 'もちろん。ハルさんとお茶ができるなら、毎日でも来ます。', labelZh: '當然。如果能和 Haru 喝茶，我每天都想來。', labelEn: 'Of course. If I can have tea with you, I would come every day.', replyJa: '……毎日でも、か。そんなこと言われたら、本気にしちゃうよ。', replyZh: '……每天都想來啊。被你這樣說，我會當真的喔。', replyEn: '...Every day? If you say that, I will take it seriously.' },
      { id: 'haru-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: '時間があれば、また来ますね。', labelZh: '有時間的話，我會再來的。', labelEn: 'If I have time, I will come again.', replyJa: 'うん、待ってる。お茶を温めておくね。', replyZh: '嗯，我會等你。把茶溫著。', replyEn: 'Yes, I will wait. I will keep the tea warm.' },
      { id: 'haru-heart-lv1-opt-c', delta: -10, emotion: 'surprise', labelJa: '旅人は、いつまでもいられないですからね。', labelZh: '旅人本來就不能一直待著吧。', labelEn: 'A traveller cannot stay forever, after all.', replyJa: '……そうだよね。うん、わかってる。', replyZh: '……也是啦。嗯，我明白的。', replyEn: '...Right. Yes, I understand.', tsukkomiZh: 'ハルはカップを両手で包んで、少しだけうつむいた。', tsukkomiEn: 'Haru wrapped both hands around his cup and lowered his eyes a little.' },
    ],
    closing: { ja: '今日のお茶、ちょっとだけ特別だったよ。……またね、{playerName}。', zh: '今天的茶，稍微特別了一點。……再見，{playerName}。', en: "Today's tea was a little special. ...See you, {playerName}." },
  },
  {
    id: 'haru-heart-lv2', npcId: 'haru', level: 2,
    titleZh: '為你調配的奶茶米', titleEn: 'The milk-tea blend made for you',
    location: { x: -44, z: 24, label: '花田涼亭', labelZh: '花田涼亭', labelEn: 'Flower gazebo' },
    timeOfDay: 'day',
    lines: [
      { id: 'haru-heart-lv2-1', emotion: 'normal', ja: '今日はね、君のためだけにブレンドを組んでみたんだ。', zh: '今天啊，我只為你調配了一款混合茶喔。', en: 'Today I made a blend just for you.' },
      { id: 'haru-heart-lv2-2', emotion: 'blush', ja: 'ミルクティーみたいな色だけど、ノンカフェイン。夜でも眠れなくならないよ。', zh: '顏色像奶茶，但沒有咖啡因。晚上喝也不會睡不著。', en: 'It looks like milk tea but is caffeine-free. You can drink it at night.' },
      { id: 'haru-heart-lv2-3', emotion: 'normal', ja: '君がこの島に来てから、僕の作るお茶、少し変わった気がするんだ。', zh: '你來這座島之後，我覺得自己泡的茶好像有點不一樣了。', en: 'Since you came to this island, my tea feels a little different.' },
      { id: 'haru-heart-lv2-4', emotion: 'surprise', ja: 'あ、変な意味じゃなくて！　その、味とか、香りとか……。', zh: '啊，不是奇怪的意思！那個，味道啊、香氣啊……', en: 'Ah, not in a weird way! I mean the taste, the aroma...' },
      { id: 'haru-heart-lv2-5', emotion: 'blush', ja: '……君に「おいしい」って言われると、また明日も頑張れる気がする。', zh: '……被你說「好喝」的時候，就覺得明天也能繼續努力。', en: '...When you say it is good, I feel I can work hard again tomorrow.' },
      { id: 'haru-heart-lv2-6', emotion: 'blush', ja: 'このブレンド、君の名前をつけてもいいかな。……なんて、恥ずかしいね。', zh: '這款混合茶，可以取你的名字嗎？……什麼的，好害羞。', en: 'May I name this blend after you? ...That is embarrassing to say.' },
    ],
    options: [
      { id: 'haru-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: '嬉しいです。じゃあ、私のためだけの味にしてください。', labelZh: '好開心。那就請做成只屬於我的味道。', labelEn: 'I am happy. Then please make it a taste that is only mine.', replyJa: '……うん。君だけの味、ずっと守っていくよ。', replyZh: '……嗯。只屬於你的味道，我會一直守著。', replyEn: '...Yes. I will always protect a taste that belongs only to you.' },
      { id: 'haru-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: '光栄です。どんな名前になるんですか？', labelZh: '很榮幸。會取什麼名字呢？', labelEn: 'I am honored. What name will it be?', replyJa: 'ふふ、それは……飲みながら考えるね。', replyZh: '呵呵，那個嘛……一邊喝一邊想吧。', replyEn: 'Hehe, that... I will think about it while we drink.' },
      { id: 'haru-heart-lv2-opt-c', delta: -10, emotion: 'surprise', labelJa: '名前をつけるほどの味じゃない気がします。', labelZh: '我覺得還沒到可以取名字的程度。', labelEn: 'I do not think it is good enough to name.', replyJa: '……そっか。うん、まだ修行が足りないね。', replyZh: '……這樣啊。嗯，我的修行還不夠呢。', replyEn: '...I see. Yes, I still need more practice.', tsukkomiZh: 'ハルは笑顔のまま、そっとブレンドのレシピを閉じた。', tsukkomiEn: 'Haru kept smiling and quietly closed the blend recipe.' },
    ],
    closing: { ja: '次はもっと上手に淹れるね。……君の名前、大事にするよ。', zh: '下次我會泡得更好。……你的名字，我會好好珍惜。', en: 'I will brew it better next time. ...I will treasure your name.' },
  },

  // ── モモ ──────────────────────────────────────────────
  {
    id: 'momo-heart-lv1', npcId: 'momo', level: 1,
    titleZh: '紅橋中央的夕陽', titleEn: 'Sunset at the middle of the red bridge',
    location: { x: 33, z: 20, label: '跨運河紅橋', labelZh: '跨運河紅橋', labelEn: 'Red canal bridge' },
    timeOfDay: 'day',
    lines: [
      { id: 'momo-heart-lv1-1', emotion: 'surprise', ja: '{playerName}、来た来た！　ほら、橋の真ん中、空いてるよ！', zh: '{playerName}，來了來了！你看，橋中央有空位喔！', en: '{playerName}, you came! Look, the middle of the bridge is free!' },
      { id: 'momo-heart-lv1-2', emotion: 'normal', ja: 'ここがね、モモの秘密の夕日スポットなの。誰にも教えてないんだよ？', zh: '這裡啊，是 Momo 的秘密夕陽景點。我沒告訴任何人喔？', en: 'This is my secret sunset spot. I have not told anyone, okay?' },
      { id: 'momo-heart-lv1-3', emotion: 'blush', ja: 'ちゃんと案内したくて、今日は地図も描いてきたんだ。……ちょっと汚いけど。', zh: '想好好帶你逛，今天還畫了地圖。……雖然有點醜。', en: 'I wanted to guide you properly, so I drew a map today. ...It is a bit messy.' },
      { id: 'momo-heart-lv1-4', emotion: 'normal', ja: 'ねえ、{playerName}はさ、この島でいちばん何が好き？', zh: '欸，{playerName} 在這座島上最喜歡什麼？', en: 'Hey, {playerName}, what do you like most on this island?' },
      { id: 'momo-heart-lv1-5', emotion: 'surprise', ja: 'あ、モモはね……今、いちばん好きなもの、決まっちゃったかも。', zh: '啊，Momo 呢……現在好像決定了最喜歡的東西。', en: 'Ah, I... I think I just decided my favorite thing.' },
      { id: 'momo-heart-lv1-6', emotion: 'blush', ja: 'えっと……手、つないで渡ってみる？　落ちないように、ね！', zh: '那個……要不要牽手過橋？為了不跌倒，嗯！', en: 'Um... shall we cross holding hands? So we do not fall, okay!' },
    ],
    options: [
      { id: 'momo-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい、ぜひ。モモの手、あったかいですね。', labelZh: '好，請務必。Momo 的手好溫暖。', labelEn: 'Yes, please. Your hand is so warm, Momo.', replyJa: 'えへへ……モモ、今すっごく嬉しい！　この橋、もっと長ければいいのに！', replyZh: '嘿嘿……Momo 現在超級開心！這座橋再長一點就好了！', replyEn: 'Hehe... I am so happy right now! I wish this bridge were longer!' },
      { id: 'momo-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: 'じゃあ、ゆっくり渡りましょうか。', labelZh: '那我們慢慢過橋吧。', labelEn: 'Then let us cross slowly.', replyJa: 'うん！　ゆっくりね、ゆっくり！', replyZh: '嗯！慢慢來，慢慢來！', replyEn: 'Yes! Slowly, slowly!' },
      { id: 'momo-heart-lv1-opt-c', delta: -10, emotion: 'surprise', labelJa: '手をつなぐのは、ちょっと……。', labelZh: '牽手的話，有點……', labelEn: 'Holding hands is a little...', replyJa: 'あ……うん、ごめんね。モモ、調子に乗りすぎた。', replyZh: '啊……嗯，抱歉。Momo 太得意忘形了。', replyEn: 'Ah... yeah, sorry. I got carried away.', tsukkomiZh: 'モモは手を引っ込めて、地図をぎゅっと握り直した。', tsukkomiEn: 'Momo pulled her hand back and gripped her map tightly.' },
    ],
    closing: { ja: '今日の夕日、モモの宝物にするね。……また一緒に見ようね！', zh: '今天的夕陽，Momo 要當成寶物。……下次再一起看喔！', en: 'I will treasure today\'s sunset. ...Let us watch it together again!' },
  },
  {
    id: 'momo-heart-lv2', npcId: 'momo', level: 2,
    titleZh: '專屬導遊的繪本地圖', titleEn: 'The picture-book map of your own guide',
    location: { x: 33, z: 20, label: '跨運河紅橋', labelZh: '跨運河紅橋', labelEn: 'Red canal bridge' },
    timeOfDay: 'day',
    lines: [
      { id: 'momo-heart-lv2-1', emotion: 'normal', ja: 'じゃーん！　{playerName}専用の絵本地図、完成しました！', zh: '噹噹！{playerName} 專用的繪本地圖完成了！', en: 'Ta-da! Your very own picture-book map is done, {playerName}!' },
      { id: 'momo-heart-lv2-2', emotion: 'blush', ja: 'ここがカフェで、ここが神社で……あ、このハートはね、モモの好きな場所。', zh: '這裡是咖啡廳，這裡是神社……啊，這個愛心是我喜歡的地方。', en: 'Here is the café, here is the shrine... ah, this heart marks my favorite spot.' },
      { id: 'momo-heart-lv2-3', emotion: 'surprise', ja: 'って、言っちゃった！　地図にハートとか、恥ずかしすぎるよね！', zh: '啊，說出來了！在地圖上畫愛心，太害羞了吧！', en: 'And I said it! Drawing hearts on a map is so embarrassing!' },
      { id: 'momo-heart-lv2-4', emotion: 'normal', ja: 'でもね、案内してるうちに、もっとたくさん教えたくなっちゃったの。', zh: '可是啊，帶路的過程中，我變得想告訴你更多更多。', en: 'But while guiding you, I began wanting to show you so much more.' },
      { id: 'momo-heart-lv2-5', emotion: 'blush', ja: '{playerName}の、この島の専属ガイドになりたいなって。……だめ？', zh: '我想當 {playerName} 在這座島的專屬導遊。……不行嗎？', en: 'I want to be your exclusive guide on this island. ...Is that okay?' },
      { id: 'momo-heart-lv2-6', emotion: 'blush', ja: '返事は……この橋を渡りきるまでに聞かせてほしいな。', zh: '答案……希望你能在走完這座橋前告訴我。', en: 'I would like your answer... before we finish crossing this bridge.' },
    ],
    options: [
      { id: 'momo-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: 'お願いします。モモだけの、私だけのガイドでいてください。', labelZh: '拜託你了。請當只屬於我的、Momo 的導遊。', labelEn: 'Please do. Be my guide — only yours, only mine.', replyJa: '……うん！　モモ、この島いちばんの専属ガイドになるって約束する！', replyZh: '……嗯！Momo 發誓要成為這座島最棒的專屬導遊！', replyEn: '...Yes! I promise to be the best exclusive guide on this island!' },
      { id: 'momo-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: 'よろしくお願いします、ガイドさん。', labelZh: '請多指教，導遊小姐。', labelEn: 'I look forward to it, guide-san.', replyJa: 'えへへ、まかせて！　まずはどこから行く？', replyZh: '嘿嘿，交給我！首先要去哪裡？', replyEn: 'Hehe, leave it to me! Where shall we go first?' },
      { id: 'momo-heart-lv2-opt-c', delta: -10, emotion: 'surprise', labelJa: '専属は、ちょっと重いかな……。', labelZh: '專屬的話，有點沉重耶……', labelEn: 'Exclusive sounds a little heavy...', replyJa: '……そっか。うん、モモ、図々しかったね。', replyZh: '……這樣啊。嗯，Momo 太厚臉皮了。', replyEn: '...I see. Yeah, I was too pushy.', tsukkomiZh: 'モモは地図をそっと畳んで、笑顔を作り直した。', tsukkomiEn: 'Momo quietly folded the map and rebuilt her smile.' },
    ],
    closing: { ja: '地図はあげるね。……モモのこと、忘れないでね、{playerName}。', zh: '地圖送你。……不要忘記 Momo 喔，{playerName}。', en: 'The map is yours. ...Do not forget me, {playerName}.' },
  },

  // ── レン ──────────────────────────────────────────────
  {
    id: 'ren-heart-lv1', npcId: 'ren', level: 1,
    titleZh: '第一枚風鈴', titleEn: 'The first wind chime',
    location: { x: 46, z: 7, label: '風鈴工坊', labelZh: '風鈴工坊', labelEn: 'Wind-chime workshop' },
    timeOfDay: 'day',
    lines: [
      { id: 'ren-heart-lv1-1', emotion: 'surprise', ja: '……おう。来たのか。まあ、入れよ。', zh: '……喔。你來了啊。嘛，進來吧。', en: '...Oh. You came. Well, come in.' },
      { id: 'ren-heart-lv1-2', emotion: 'normal', ja: 'そこに座れ。今、ちょうどいいものができたところだ。', zh: '坐那裡吧。正好做出了一個不錯的東西。', en: 'Sit there. I just finished something good.' },
      { id: 'ren-heart-lv1-3', emotion: 'blush', ja: '……初めて、まともに売り物になる風鈴ができた。お前、聞いてくれるか？', zh: '……第一次做出能正式賣的風鈴。你願意聽聽看嗎？', en: '...I made my first wind chime good enough to sell. Will you listen?' },
      { id: 'ren-heart-lv1-4', emotion: 'normal', ja: '職人なんて、聞こえはいいけどよ。実際は失敗ばっかりなんだ。', zh: '職人這詞聽著好聽，其實我老是失敗。', en: 'Craftsman sounds nice, but honestly I fail all the time.' },
      { id: 'ren-heart-lv1-5', emotion: 'blush', ja: 'でも、お前が来てから、工房が少し明るくなった気がする。', zh: '不過你來了之後，工坊好像稍微變亮了。', en: 'But since you came, the workshop feels a little brighter.' },
      { id: 'ren-heart-lv1-6', emotion: 'blush', ja: '……この風鈴、お前の部屋にやるよ。いらねえか？', zh: '……這個風鈴，給你掛房間吧。不要嗎？', en: '...I will give this wind chime to your room. Want it?' },
    ],
    options: [
      { id: 'ren-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: 'ほしいです。レンさんの初めての風鈴、宝物にします。', labelZh: '我要。Ren 第一枚風鈴，我會當成寶物。', labelEn: 'I want it. I will treasure your very first wind chime.', replyJa: '……宝物って。お前、そういうこと言うなよ。……でも、ありがとう。', replyZh: '……寶物咧。你不要說這種話啦。……不過，謝謝。', replyEn: '...A treasure. Do not say things like that. ...But thank you.' },
      { id: 'ren-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。大切にしますね。', labelZh: '謝謝，我會好好珍惜。', labelEn: 'Thank you. I will take good care of it.', replyJa: 'ああ。……ちゃんと、窓辺に吊るせよ。', replyZh: '嗯。……要好好掛在窗邊喔。', replyEn: 'Yeah. ...Hang it properly by the window.' },
      { id: 'ren-heart-lv1-opt-c', delta: -10, emotion: 'surprise', labelJa: '売り物になるなら、売ったほうがいいんじゃないですか？', labelZh: '既然能賣，賣掉不是比較好嗎？', labelEn: 'If it is sellable, should you not sell it?', replyJa: '……そうだな。お前の言うとおりだ。', replyZh: '……也是。你說得對。', replyEn: '...Yeah. You are right.', tsukkomiZh: 'レンは風鈴を布に包み、戸棚の奥へしまった。', tsukkomiEn: 'Ren wrapped the wind chime in cloth and put it deep in the cupboard.' },
    ],
    closing: { ja: '……また来いよ。今度は、もっと上手い風鈴を作っておくから。', zh: '……再來啊。下次我會做出更好的風鈴等你。', en: '...Come again. I will make an even better wind chime for next time.' },
  },
  {
    id: 'ren-heart-lv2', npcId: 'ren', level: 2,
    titleZh: '你的顏色，你的聲音', titleEn: 'Your color, your sound',
    location: { x: 46, z: 7, label: '風鈴工坊', labelZh: '風鈴工坊', labelEn: 'Wind-chime workshop' },
    timeOfDay: 'day',
    lines: [
      { id: 'ren-heart-lv2-1', emotion: 'normal', ja: '……お前が前に「夕焼けの色が好き」って言ったの、覚えてる。', zh: '……你之前說「喜歡夕陽的顏色」，我記得。', en: '...I remember you said you liked the color of sunset.' },
      { id: 'ren-heart-lv2-2', emotion: 'blush', ja: 'だから、その色のガラスを一枚だけ吹いてみた。……失敗したけどな。', zh: '所以我試著吹了一片那種顏色的玻璃。……雖然失敗了。', en: 'So I tried blowing one sheet of glass in that color. ...Though I failed.' },
      { id: 'ren-heart-lv2-3', emotion: 'surprise', ja: 'いや、失敗じゃない。お前のためには、これでいいんだ。', zh: '不，不是失敗。為了你，這樣就好。', en: 'No, it is not a failure. For you, this is right.' },
      { id: 'ren-heart-lv2-4', emotion: 'normal', ja: '風鈴は一つ一つ音が違う。同じ職人が作っても、同じ音にはならない。', zh: '風鈴每個聲音都不同。就算同一個職人做，也不會有一樣的聲音。', en: 'Every wind chime sounds different. Even from the same craftsman, no two are alike.' },
      { id: 'ren-heart-lv2-5', emotion: 'blush', ja: 'だから……お前の隣にいる音は、俺しか作れないと思うんだ。', zh: '所以……我想，能待在你身邊的聲音，只有我做得出來。', en: 'So... I think I am the only one who can make the sound that sits beside you.' },
      { id: 'ren-heart-lv2-6', emotion: 'blush', ja: '……受け取ってくれるか？　この風鈴と、俺のこれからを。', zh: '……你願意收下嗎？這枚風鈴，還有我的今後。', en: '...Will you accept it? This wind chime, and my future.' },
    ],
    options: [
      { id: 'ren-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: '受け取ります。レンさんの音を、ずっと聞いていたいです。', labelZh: '我願意收下。我想一直聽 Ren 的聲音。', labelEn: 'I will accept it. I want to keep hearing your sound, Ren.', replyJa: '……ああ。俺も、お前の隣で鳴らし続けるよ。', replyZh: '……嗯。我也會一直在你身邊響著。', replyEn: '...Yeah. I will keep ringing beside you.' },
      { id: 'ren-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。大事に聞きますね。', labelZh: '謝謝你。我會好好聆聽。', labelEn: 'Thank you. I will listen to it with care.', replyJa: 'ああ。……風が強い日は、特にいい音がするんだ。', replyZh: '嗯。……風大的日子，聲音特別好聽。', replyEn: 'Yeah. ...On windy days it sounds especially good.' },
      { id: 'ren-heart-lv2-opt-c', delta: -10, emotion: 'surprise', labelJa: '「これから」は、ちょっと約束できないですね。', labelZh: '「今後」這種事，我有點無法承諾。', labelEn: 'I cannot really promise "the future".', replyJa: '……そうか。悪かった、重かったよな。', replyZh: '……這樣啊。抱歉，太沉重了吧。', replyEn: '...I see. My bad, that was heavy.', tsukkomiZh: 'レンは風鈴をそっと台に戻し、背を向けて作業を再開した。', tsukkomiEn: 'Ren gently returned the wind chime to the bench and turned back to his work.' },
    ],
    closing: { ja: '……風鈴は、置いていくよ。鳴らすかどうかは、お前に任せる。', zh: '……風鈴我留在這裡。要不要讓它響，就交給你決定。', en: '...I will leave the wind chime here. Whether it rings is up to you.' },
  },

  // ── コトハ ────────────────────────────────────────────
  {
    id: 'kotoha-heart-lv1', npcId: 'kotoha', level: 1,
    titleZh: '燈籠下的初願', titleEn: 'The first wish under the lanterns',
    location: { x: 2.6, z: -31.5, label: '紅結神社', labelZh: '紅結神社', labelEn: 'Kurenai Musubi Shrine' },
    timeOfDay: 'night',
    lines: [
      { id: 'kotoha-heart-lv1-1', emotion: 'surprise', ja: 'まあ、{playerName}。夜の神社へようこそお越しくださいました。', zh: '哎呀，{playerName}。歡迎您來到夜晚的神社。', en: 'Oh my, {playerName}. Welcome to the shrine at night.' },
      { id: 'kotoha-heart-lv1-2', emotion: 'normal', ja: '今夜は灯籠の火がとても綺麗で。……ひとりで見るには、少し惜しい夜でした。', zh: '今晚的燈籠火光非常漂亮。……一個人看，有點可惜的夜晚。', en: 'The lantern flames are beautiful tonight. ...It felt a little wasteful to view them alone.' },
      { id: 'kotoha-heart-lv1-3', emotion: 'blush', ja: 'この灯籠は、迷い人の足元を照らすのだそうです。……私の願いも、届くでしょうか。', zh: '據說這些燈籠會照亮迷途人的腳步。……我的願望也能傳達嗎？', en: 'They say these lanterns light the path of the lost. ...Will my wish reach, too?' },
      { id: 'kotoha-heart-lv1-4', emotion: 'normal', ja: '旅の方の安全と、そして……素敵な出会いを、神様にお願いしました。', zh: '我向神明祈求旅人平安，還有……美好的相遇。', en: 'I prayed to the gods for the traveller\'s safety, and... for a wonderful encounter.' },
      { id: 'kotoha-heart-lv1-5', emotion: 'blush', ja: 'あ……今の、聞いていましたか？　お恥ずかしいところを。', zh: '啊……剛才的，您聽到了嗎？讓您看到難為情的地方了。', en: 'Ah... did you hear that? How embarrassing.' },
      { id: 'kotoha-heart-lv1-6', emotion: 'blush', ja: '{playerName}は、どんな願いを神様に預けますか？', zh: '{playerName} 想把什麼願望託付給神明呢？', en: 'What wish would you entrust to the gods, {playerName}?' },
    ],
    options: [
      { id: 'kotoha-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: 'コトハさんと、またここで会えますように。', labelZh: '希望能再和 Kotoha 在這裡見面。', labelEn: 'That I may meet you here again, Kotoha.', replyJa: '……まあ。その願いなら、私が叶えてしまいそうです。', replyZh: '……哎呀。那個願望，好像會由我來實現呢。', replyEn: '...Oh my. That is a wish I might grant myself.' },
      { id: 'kotoha-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: '旅の無事をお願いします。', labelZh: '祈禱旅途平安。', labelEn: 'For a safe journey.', replyJa: 'はい、きっと届きますよ。神様は優しいですから。', replyZh: '好，一定會傳達的。因為神明很溫柔。', replyEn: 'Yes, it will surely reach. The gods are kind.' },
      { id: 'kotoha-heart-lv1-opt-c', delta: -10, emotion: 'surprise', labelJa: '願い事は、特にないです。', labelZh: '我沒什麼特別的願望。', labelEn: 'I do not have any particular wish.', replyJa: '……そうですか。では、私がお願いしておきますね。', replyZh: '……這樣啊。那由我來替您祈願吧。', replyEn: '...I see. Then I will pray on your behalf.', tsukkomiZh: 'コトハは少しだけ寂しそうに、灯籠の火を見つめた。', tsukkomiEn: 'Kotoha looked at the lantern flame with a touch of loneliness.' },
    ],
    closing: { ja: '今夜の灯籠、あなたの道を照らしますように。……またお越しくださいね。', zh: '願今晚的燈籠照亮您的路。……請再來喔。', en: 'May tonight\'s lanterns light your path. ...Please come again.' },
  },
  {
    id: 'kotoha-heart-lv2', npcId: 'kotoha', level: 2,
    titleZh: '兩人共繫的繪馬', titleEn: 'The ema we tie together',
    location: { x: 2.6, z: -31.5, label: '紅結神社', labelZh: '紅結神社', labelEn: 'Kurenai Musubi Shrine' },
    timeOfDay: 'night',
    lines: [
      { id: 'kotoha-heart-lv2-1', emotion: 'normal', ja: '今夜は、{playerName}にお見せしたいものがあります。', zh: '今晚，有東西想讓 {playerName} 看。', en: 'Tonight, there is something I want to show you, {playerName}.' },
      { id: 'kotoha-heart-lv2-2', emotion: 'blush', ja: '……はい。私が書いた絵馬です。よろしければ、読んでください。', zh: '……是的。是我寫的繪馬。方便的話，請讀讀看。', en: '...Yes. It is an ema I wrote. If you would, please read it.' },
      { id: 'kotoha-heart-lv2-3', emotion: 'surprise', ja: 'あ、あまりじっと見ないでください。……字が震えていますから。', zh: '啊，請不要一直盯著看。……字在發抖。', en: 'Ah, please do not stare so much. ...My writing is trembling.' },
      { id: 'kotoha-heart-lv2-4', emotion: 'normal', ja: '巫女は、人の願いを預かる仕事です。自分の願いを書くのは、初めてでした。', zh: '巫女的工作是承接人們的願望。寫自己的願望，還是第一次。', en: 'A shrine maiden receives others\' wishes. Writing my own was a first.' },
      { id: 'kotoha-heart-lv2-5', emotion: 'blush', ja: '願いは……「この縁が、ほどけませんように」と。', zh: '願望是……「願這份緣分，不要解開」。', en: 'My wish was... "may this bond never come undone."' },
      { id: 'kotoha-heart-lv2-6', emotion: 'blush', ja: 'よければ……この絵馬、一緒に結んでいただけますか？', zh: '如果可以……這塊繪馬，能請您一起繫上嗎？', en: 'If you would... could we tie this ema together?' },
    ],
    options: [
      { id: 'kotoha-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい。この縁、私もほどきたくありません。', labelZh: '好。這份緣分，我也不想解開。', labelEn: 'Yes. I do not want this bond undone either.', replyJa: '……ありがとうございます。では、二人で。……神様、見ていてくださいね。', replyZh: '……謝謝您。那麼，兩人一起。……神明，請看著我們。', replyEn: '...Thank you. Then, together. ...Gods, please watch over us.' },
      { id: 'kotoha-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: 'いいですね。一緒に結びましょう。', labelZh: '好啊。一起繫上吧。', labelEn: 'That sounds nice. Let us tie it together.', replyJa: 'はい。……少し、高いところですから気をつけて。', replyZh: '好。……有點高，請小心。', replyEn: 'Yes. ...It is a little high, so be careful.' },
      { id: 'kotoha-heart-lv2-opt-c', delta: -10, emotion: 'surprise', labelJa: '縁って、結局は気の持ちようだと思います。', labelZh: '緣分這種東西，說到底只是心情問題吧。', labelEn: 'Bonds are ultimately just a state of mind, I think.', replyJa: '……そうですね。では、私ひとりで結んでおきます。', replyZh: '……也是呢。那我就自己一個人繫上吧。', replyEn: '...I suppose so. Then I will tie it alone.', tsukkomiZh: 'コトハは絵馬を胸に抱え、灯籠の下でしばらく動かなかった。', tsukkomiEn: 'Kotoha held the ema to her chest and stood still beneath the lanterns.' },
    ],
    closing: { ja: '今夜のことは、私の大切な思い出にします。……おやすみなさい、{playerName}。', zh: '今晚的事，我會當成重要的回憶。……晚安，{playerName}。', en: 'I will keep tonight as a precious memory. ...Good night, {playerName}.' },
  },

  // ── レイナ ────────────────────────────────────────────
  {
    id: 'reina-heart-lv1', npcId: 'reina', level: 1,
    titleZh: '獻給你的安可曲', titleEn: 'An encore for you',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    lines: [
      { id: 'reina-heart-lv1-1', emotion: 'surprise', ja: '……あら、まだ残っていたの？　ステージはもう終わったわよ。', zh: '……哎呀，你還留著？舞台已經結束了喔。', en: '...Oh my, you are still here? The stage is over.' },
      { id: 'reina-heart-lv1-2', emotion: 'normal', ja: 'まあ、いいわ。夜景を見に来たのなら、少しだけ付き合ってあげる。', zh: '嘛，好吧。如果是來看夜景的，我就稍微陪你一下。', en: 'Well, fine. If you came for the night view, I will keep you company a little.' },
      { id: 'reina-heart-lv1-3', emotion: 'blush', ja: '今夜のセットリスト、最後の一曲だけ……あなたのために選んだの。', zh: '今晚的歌單，只有最後一首……是為你選的。', en: 'Tonight\'s set list — only the last song... I chose it for you.' },
      { id: 'reina-heart-lv1-4', emotion: 'surprise', ja: 'あ、勘違いしないでよ。別に、特別な意味とかじゃなくて……。', zh: '啊，別誤會。並不是有什麼特別的意思……', en: 'Ah, do not misunderstand. It does not have any special meaning...' },
      { id: 'reina-heart-lv1-5', emotion: 'normal', ja: '……でも、あなたが聴いていたから、いつもより少しだけ上手く歌えた。', zh: '……不過，因為你在聽，我唱得比平常好了一點。', en: '...But because you were listening, I sang a little better than usual.' },
      { id: 'reina-heart-lv1-6', emotion: 'blush', ja: 'ねえ、感想は？　……歌姫に、ちゃんと感想を聞かせなさいよ。', zh: '欸，感想呢？……要好好向歌姬報告感想喔。', en: 'Hey, your thoughts? ...Tell the diva properly how it was.' },
    ],
    options: [
      { id: 'reina-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: '鳥肌が立ちました。あの歌、私のためだけの宝物です。', labelZh: '我起了雞皮疙瘩。那首歌，是只屬於我的寶物。', labelEn: 'I got goosebumps. That song is a treasure just for me.', replyJa: '……そう。なら、今夜のステージは成功ね。', replyZh: '……這樣啊。那今晚的舞台就算成功了。', replyEn: '...I see. Then tonight\'s stage was a success.' },
      { id: 'reina-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: 'とても綺麗でした。また聴きたいです。', labelZh: '非常動聽。還想再聽。', labelEn: 'It was beautiful. I want to hear it again.', replyJa: 'ふふ、そう。じゃあ、また歌ってあげるわ。', replyZh: '呵呵，這樣啊。那再唱給你聽吧。', replyEn: 'Hehe, I see. Then I will sing for you again.' },
      { id: 'reina-heart-lv1-opt-c', delta: -10, emotion: 'surprise', labelJa: '正直、途中で眠くなりました。', labelZh: '老實說，我中途有點想睡。', labelEn: 'Honestly, I got sleepy in the middle.', replyJa: '……そう。次は、もっと大きな音で歌うわね。', replyZh: '……這樣啊。下次我會唱得更大聲。', replyEn: '...I see. Next time I will sing louder.', tsukkomiZh: 'レイナはマイクを置き、夜景に背を向けた。', tsukkomiEn: 'Reina set down the microphone and turned her back to the night view.' },
    ],
    closing: { ja: '……おやすみ。次に来るときは、一番前で聴きなさいよ。', zh: '……晚安。下次來的時候，要在最前面聽喔。', en: '...Good night. Next time, listen from the front row.' },
  },
  {
    id: 'reina-heart-lv2', npcId: 'reina', level: 2,
    titleZh: '星空下的雙重唱', titleEn: 'A duet beneath the stars',
    location: { x: 38, z: -27, label: '夜海星光舞台', labelZh: '夜海星光舞台', labelEn: 'Starlight seaside stage' },
    timeOfDay: 'night',
    lines: [
      { id: 'reina-heart-lv2-1', emotion: 'normal', ja: '今夜は客席に、あなた一人だけ。……ちょっとプレッシャーね。', zh: '今晚觀眾席只有你一個人。……有點壓力呢。', en: 'Tonight there is only you in the audience. ...A little pressure.' },
      { id: 'reina-heart-lv2-2', emotion: 'blush', ja: 'この曲、あなたと歌えたらいいなって、ずっと思ってたの。', zh: '這首歌，我一直想著如果能和你一起唱就好了。', en: 'I have always thought I would love to sing this song with you.' },
      { id: 'reina-heart-lv2-3', emotion: 'surprise', ja: 'あ、断ってもいいのよ？　私、別に怒らないし……たぶん。', zh: '啊，拒絕也可以喔？我不會生氣……大概。', en: 'Ah, you can refuse. I will not be angry... probably.' },
      { id: 'reina-heart-lv2-4', emotion: 'normal', ja: 'ステージに立つとね、いつもひとりなんだ。光の中でも、すごく静かで。', zh: '站上舞台時，我總是一個人。就算在光裡，也非常安靜。', en: 'When I stand on stage, I am always alone. Even in the light, it is very quiet.' },
      { id: 'reina-heart-lv2-5', emotion: 'blush', ja: 'でも、あなたがここにいると、その静けさが少し温かく感じる。', zh: '不過，你在這裡時，那份安靜感覺有點溫暖。', en: 'But when you are here, that quiet feels a little warm.' },
      { id: 'reina-heart-lv2-6', emotion: 'blush', ja: '最後の一曲まで、隣で歌ってくれる？', zh: '直到最後一首歌，你願意在旁邊一起唱嗎？', en: 'Until the last song, will you sing beside me?' },
    ],
    options: [
      { id: 'reina-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: '歌います。最後の一曲まで、ずっと隣にいます。', labelZh: '我唱。直到最後一首歌，我都會一直在你身邊。', labelEn: 'I will sing. Until the last song, I will stay beside you.', replyJa: '……ありがとう。じゃあ、いくわよ。……せーの。', replyZh: '……謝謝。那開始囉。……預備。', replyEn: '...Thank you. Then here we go. ...Ready.' },
      { id: 'reina-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: '音痴ですけど、よければ。', labelZh: '我唱歌有點走音，不嫌棄的話。', labelEn: 'I am tone-deaf, but if you do not mind.', replyJa: 'ふふ、大丈夫よ。音痴な人は、心がこもってるの。', replyZh: '呵呵，沒關係。走音的人，歌聲裡是有心的。', replyEn: 'Hehe, it is fine. People who sing off-key sing with their hearts.' },
      { id: 'reina-heart-lv2-opt-c', delta: -10, emotion: 'surprise', labelJa: '歌は、聴くだけにします。', labelZh: '唱歌我還是聽就好。', labelEn: 'I will just listen.', replyJa: '……そう。じゃあ、ひとりで歌うわね。', replyZh: '……這樣啊。那我就一個人唱吧。', replyEn: '...I see. Then I will sing alone.', tsukkomiZh: 'レイナはステージの端まで歩いてから、静かに歌い始めた。', tsukkomiEn: 'Reina walked to the edge of the stage, then quietly began to sing.' },
    ],
    closing: { ja: '今夜の歌声、星に届いたかしら。……またね、{playerName}。', zh: '今晚的歌聲，有傳達到星星那裡嗎。……再見，{playerName}。', en: 'I wonder if tonight\'s song reached the stars. ...See you, {playerName}.' },
  },

  // ── シオン ────────────────────────────────────────────
  {
    id: 'shion-heart-lv1', npcId: 'shion', level: 1,
    titleZh: '海邊長椅的書頁', titleEn: 'The page on the seaside bench',
    location: { x: -52, z: 12, label: '海邊靜謐長椅', labelZh: '海邊靜謐長椅', labelEn: 'Quiet seaside bench' },
    timeOfDay: 'night',
    lines: [
      { id: 'shion-heart-lv1-1', emotion: 'surprise', ja: '……ああ、{playerName}。こんな時間に、海辺まで散歩かい？', zh: '……啊啊，{playerName}。這種時間來海邊散步嗎？', en: '...Ah, {playerName}. Out for a walk by the sea at this hour?' },
      { id: 'shion-heart-lv1-2', emotion: 'normal', ja: 'よかったら、ここに座る？　この長椅、夜は特に静かでいいんだ。', zh: '不嫌棄的話，要坐這裡嗎？這張長椅晚上特別安靜，很好。', en: 'Would you like to sit? This bench is especially quiet at night.' },
      { id: 'shion-heart-lv1-3', emotion: 'normal', ja: '今、読んでいた本の一節を、君に聞かせたいな。', zh: '我現在讀的書有一節，想唸給你聽。', en: 'There is a passage in the book I am reading that I want to read to you.' },
      { id: 'shion-heart-lv1-4', emotion: 'blush', ja: '「静かな夜に、誰かと並ぶ。それだけで、世界は少しやさしくなる。」', zh: '「在安靜的夜裡，與某人並肩。僅是如此，世界就變得溫柔一些。」', en: '"On a quiet night, sit beside someone. Just that makes the world a little kinder."' },
      { id: 'shion-heart-lv1-5', emotion: 'surprise', ja: '……ふふ、なんだか、今の僕たちみたいだね。', zh: '……呵呵，總覺得就像現在的我們呢。', en: '...Hehe, somehow that sounds like us right now.' },
      { id: 'shion-heart-lv1-6', emotion: 'blush', ja: '君にとっての「静かな幸せ」って、どんなもの？', zh: '對你來說，「安靜的幸福」是什麼樣的呢？', en: 'What does "quiet happiness" mean to you?' },
    ],
    options: [
      { id: 'shion-heart-lv1-opt-a', delta: 15, emotion: 'blush', labelJa: '今、こうしてシオンさんの隣にいることです。', labelZh: '就是像現在這樣，待在 Shion 身邊。', labelEn: 'It is being beside you like this right now, Shion.', replyJa: '……それは、僕の答えと同じだよ。', replyZh: '……那和我的答案一樣喔。', replyEn: '...That is the same as my answer.' },
      { id: 'shion-heart-lv1-opt-b', delta: 5, emotion: 'normal', labelJa: '静かな夜に、ゆっくり本を読む時間です。', labelZh: '在安靜的夜裡慢慢讀書的時間。', labelEn: 'Time to read quietly on a still night.', replyJa: 'いい答えだね。……今度、一緒に読もうか。', replyZh: '好答案呢。……下次一起讀吧。', replyEn: 'That is a good answer. ...Shall we read together next time?' },
      { id: 'shion-heart-lv1-opt-c', delta: -10, emotion: 'surprise', labelJa: '静かな幸せより、賑やかなほうが好きです。', labelZh: '比起安靜的幸福，我更喜歡熱鬧。', labelEn: 'I prefer lively things over quiet happiness.', replyJa: '……そうか。なら、たまには屋台街にも行ってみようか。', replyZh: '……這樣啊。那偶爾也去攤位街走走吧。', replyEn: '...I see. Then let us visit the stall street sometimes.', tsukkomiZh: 'シオンは本を閉じ、波の音だけが二人の間に残った。', tsukkomiEn: 'Shion closed his book, leaving only the sound of waves between them.' },
    ],
    closing: { ja: '今夜の一節、君に読めてよかった。……気をつけて帰ってね。', zh: '今晚這一節，能唸給你聽真好。……回去小心喔。', en: 'I am glad I could read tonight\'s passage to you. ...Get home safely.' },
  },
  {
    id: 'shion-heart-lv2', npcId: 'shion', level: 2,
    titleZh: '書籤與每晚的約定', titleEn: 'A bookmark and a nightly promise',
    location: { x: -52, z: 12, label: '海邊靜謐長椅', labelZh: '海邊靜謐長椅', labelEn: 'Quiet seaside bench' },
    timeOfDay: 'night',
    lines: [
      { id: 'shion-heart-lv2-1', emotion: 'normal', ja: '今夜も来てくれたね。……うん、うれしいな。', zh: '今晚你也來了呢。……嗯，好開心。', en: 'You came again tonight. ...Yes, I am happy.' },
      { id: 'shion-heart-lv2-2', emotion: 'blush', ja: 'これを、君に。……手作りの栞だよ。', zh: '這個給你。……是我做的書籤。', en: 'This is for you. ...A handmade bookmark.' },
      { id: 'shion-heart-lv2-3', emotion: 'normal', ja: '海辺で拾った貝を、紐に通してみたんだ。……不器用だけどね。', zh: '我把在海邊撿到的貝殼穿在繩子上。……雖然手不巧。', en: 'I threaded a seashell I found on the beach onto a cord. ...Clumsily, though.' },
      { id: 'shion-heart-lv2-4', emotion: 'blush', ja: '君が本を読むとき、この栞を使ってくれたら……ちょっと嬉しい。', zh: '你讀書時如果用這個書籤……我會有點開心。', en: 'If you would use this bookmark when you read... I would be a little happy.' },
      { id: 'shion-heart-lv2-5', emotion: 'normal', ja: '毎晩こうして、君と波の音を聞けたら、どんなにいいだろう。', zh: '每晚都能這樣和你一起聽海浪聲，該有多好。', en: 'How wonderful it would be to hear the waves with you like this every night.' },
      { id: 'shion-heart-lv2-6', emotion: 'blush', ja: '……毎晩は無理でも。君の来られる夜は、ここで待っていてもいいかな？', zh: '……就算不能每晚。你能來的夜晚，我可以在這裡等你嗎？', en: '...Even if not every night. On nights you can come, may I wait here for you?' },
    ],
    options: [
      { id: 'shion-heart-lv2-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい。この栞を挟んで、何度でもここへ来ます。', labelZh: '好。我會夾著這張書籤，一次又一次來這裡。', labelEn: 'Yes. I will mark the page and come here again and again.', replyJa: '……ありがとう。じゃあ、僕はこの夜を、ずっと待っていてもいいんだね。', replyZh: '……謝謝。那我可以一直等待這個夜晚了呢。', replyEn: '...Thank you. Then I may wait for this night forever.' },
      { id: 'shion-heart-lv2-opt-b', delta: 5, emotion: 'normal', labelJa: '栞、ありがとうございます。使いますね。', labelZh: '書籤，謝謝你。我會用的。', labelEn: 'Thank you for the bookmark. I will use it.', replyJa: 'うん。……使ってくれるだけで、十分だよ。', replyZh: '嗯。……你願意用，就已經足夠了。', replyEn: 'Yes. ...Just using it is enough.' },
      { id: 'shion-heart-lv2-opt-c', delta: -10, emotion: 'surprise', labelJa: '毎晩は、約束できません。', labelZh: '每晚的話，我無法承諾。', labelEn: 'I cannot promise every night.', replyJa: '……そうだね。ごめん、勝手なことを言ったよ。', replyZh: '……也是呢。抱歉，我說了任性的話。', replyEn: '...Right. Sorry, I said something selfish.', tsukkomiZh: 'シオンは栞をポケットにしまい、波のほうへ目を向けた。', tsukkomiEn: 'Shion slipped the bookmark into his pocket and looked toward the waves.' },
    ],
    closing: { ja: '栞は、君のものだよ。……良き夜を。', zh: '書籤是你的了。……願你有個好夜晚。', en: 'The bookmark is yours. ...Have a good night.' },
  },
];

export function loveHeartEventsFor(npcId: LoveNpcId): LoveHeartEvent[] {
  return LOVE_HEART_EVENTS.filter((event) => event.npcId === npcId);
}

export function loveHeartEventById(id: string): LoveHeartEvent | null {
  return LOVE_HEART_EVENTS.find((event) => event.id === id) ?? null;
}
