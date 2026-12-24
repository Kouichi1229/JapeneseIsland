/**
 * ハル（海風咖啡廳店長）的 Lv.1～Lv.5 五場心動劇場（純資料）。
 *
 * Lv.1／Lv.2 為初識與背景初心；Lv.3 秘密心事、Lv.4 曖昧依賴、
 * Lv.5 浪漫告白並頒發專屬定情信物。型別與全島彙整見 `./index.ts`。
 */
import type { LoveHeartEvent } from './types';

export const HARU_HEART_EVENTS: LoveHeartEvent[] = [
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
      { id: 'haru-heart-lv1-opt-c', delta: -10, emotion: 'sad', labelJa: '旅人は、いつまでもいられないですからね。', labelZh: '旅人本來就不能一直待著吧。', labelEn: 'A traveller cannot stay forever, after all.', replyJa: '……そうだよね。うん、わかってる。', replyZh: '……也是啦。嗯，我明白的。', replyEn: '...Right. Yes, I understand.', tsukkomiZh: 'ハルはカップを両手で包んで、少しだけうつむいた。', tsukkomiEn: 'Haru wrapped both hands around his cup and lowered his eyes a little.' },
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
      { id: 'haru-heart-lv2-opt-c', delta: -10, emotion: 'sad', labelJa: '名前をつけるほどの味じゃない気がします。', labelZh: '我覺得還沒到可以取名字的程度。', labelEn: 'I do not think it is good enough to name.', replyJa: '……そっか。うん、まだ修行が足りないね。', replyZh: '……這樣啊。嗯，我的修行還不夠呢。', replyEn: '...I see. Yes, I still need more practice.', tsukkomiZh: 'ハルは笑顔のまま、そっとブレンドのレシピを閉じた。', tsukkomiEn: 'Haru kept smiling and quietly closed the blend recipe.' },
    ],
    closing: { ja: '次はもっと上手に淹れるね。……君の名前、大事にするよ。', zh: '下次我會泡得更好。……你的名字，我會好好珍惜。', en: 'I will brew it better next time. ...I will treasure your name.' },
  },
  {
    id: 'haru-heart-lv3', npcId: 'haru', level: 3,
    titleZh: '打烊後熄掉的那盞燈', titleEn: 'The lamp that went dark after closing',
    location: { x: -44, z: 24, label: '花田涼亭', labelZh: '花田涼亭', labelEn: 'Flower gazebo' },
    timeOfDay: 'day',
    lines: [
      { id: 'haru-heart-lv3-1', emotion: 'sad', ja: '……ごめん、今日はちょっと、うまく笑えないんだ。', zh: '……抱歉，今天有點沒辦法好好笑出來。', en: '...Sorry. Today I cannot quite smile properly.' },
      { id: 'haru-heart-lv3-2', emotion: 'normal', ja: '「観光客の写真スポット」って言われたんだ。僕のラテは、その程度なのかなって。', zh: '有人說這裡只是「觀光客的拍照景點」。我的拿鐵，就只有這種程度嗎。', en: 'Someone called this a photo spot for tourists. Is my latte only worth that much?' },
      { id: 'haru-heart-lv3-3', emotion: 'sad', ja: '都市の店で修行し直そうかと思ってる。……この餐車、畳もうかな。', zh: '我在想要不要再去都市的店重新修行。……這台餐車，收起來吧。', en: 'I am thinking of training again at a shop in the city. ...Maybe I should close this truck.' },
      { id: 'haru-heart-lv3-4', emotion: 'surprise', ja: 'あ、でも、そんな顔しないで。君に暗い話をするつもりじゃなかった。', zh: '啊，但別露出那種表情。我沒打算跟你說這些沉重的話。', en: 'Ah, but do not make that face. I did not mean to tell you something so heavy.' },
      { id: 'haru-heart-lv3-5', emotion: 'blush', ja: '……君がここに来てくれる理由を、ひとつずつ数えてたんだ。', zh: '……我在一條一條數著，你會來這裡的理由。', en: '...I was counting, one by one, the reasons you come here.' },
      { id: 'haru-heart-lv3-6', emotion: 'blush', ja: 'ラテの味じゃなくても、いいのかな。……なんて、聞くのが怖いね。', zh: '就算不是因為拿鐵的味道，也可以嗎？……這樣問，好可怕。', en: 'Would it be okay if it were not about the taste of my latte? ...I am afraid to ask.' },
    ],
    options: [
      { id: 'haru-heart-lv3-opt-a', delta: 15, emotion: 'blush', labelJa: '私は、ハルさんに会いに来ています。ラテがなくても、ここに来ます。', labelZh: '我是來見 Haru 的。就算沒有拿鐵，我也會來這裡。', labelEn: 'I come to see you. Even without the latte, I would come here.', replyJa: '……そっか。じゃあ、餐車はまだ、ここに置いておくよ。', replyZh: '……這樣啊。那餐車，就先留在這裡吧。', replyEn: '...I see. Then I will keep the truck here a while longer.' },
      { id: 'haru-heart-lv3-opt-b', delta: 5, emotion: 'normal', labelJa: 'ハルさんのラテは、ちゃんと美味しいですよ。', labelZh: 'Haru 的拿鐵，真的很好喝喔。', labelEn: 'Your latte really is delicious.', replyJa: 'ありがとう。……その言葉だけで、今日は救われるよ。', replyZh: '謝謝。……光這句話，今天就夠撐下去了。', replyEn: 'Thank you. ...That alone saves me today.' },
      { id: 'haru-heart-lv3-opt-c', delta: -10, emotion: 'sad', labelJa: '修行したら、もっと上手くなりますよ。', labelZh: '去修行之後，會變得更厲害吧。', labelEn: 'If you train, you will get better.', replyJa: '……うん。そうだね。じゃあ、そうするよ。', replyZh: '……嗯。也對。那就這麼辦吧。', replyEn: '...Yeah. You are right. I will do that.', tsukkomiZh: 'ハルはカップを拭く手を止め、しばらく空を見上げていた。', tsukkomiEn: 'Haru stopped wiping the cup and looked up at the sky for a while.' },
    ],
    closing: { ja: '暗い話に付き合わせてごめんね。……でも、少し楽になったよ。', zh: '抱歉讓你聽這些沉重的話。……不過，我輕鬆一點了。', en: 'Sorry for dragging you into heavy talk. ...But I feel a little lighter.' },
  },
  {
    id: 'haru-heart-lv4', npcId: 'haru', level: 4,
    titleZh: '只給你看的客人筆記', titleEn: 'The guest notebook only you may read',
    location: { x: -44, z: 24, label: '花田涼亭', labelZh: '花田涼亭', labelEn: 'Flower gazebo' },
    timeOfDay: 'day',
    lines: [
      { id: 'haru-heart-lv4-1', emotion: 'normal', ja: '今日は、誰にも見せていないものを見せたくて、ここに呼んだんだ。', zh: '今天想讓你看一樣沒給任何人看過的東西，所以約你來這裡。', en: 'Today I wanted to show you something no one else has seen, so I called you here.' },
      { id: 'haru-heart-lv4-2', emotion: 'normal', ja: 'お客さんの好みを書いたノート。甘さひかえめ、ミルク多め、ハートのラテアート。', zh: '是記錄客人喜好的筆記本。甜度少一點、牛奶多一點、愛心拉花。', en: 'A notebook of guests and their preferences. Less sweet, more milk, heart latte art.' },
      { id: 'haru-heart-lv4-3', emotion: 'blush', ja: 'いちばん最初のページは、君のページなんだ。……消せないでしょ、これ。', zh: '第一頁就是你的頁面。……這個，刪不掉吧。', en: 'The very first page is yours. ...I cannot erase it, can I.' },
      { id: 'haru-heart-lv4-4', emotion: 'surprise', ja: 'あ、待って。そんなじっと見ないで。……顔、熱くなるから。', zh: '啊，等等。別這樣一直看。……臉會發燙。', en: 'Ah, wait. Do not stare like that. ...My face gets hot.' },
      { id: 'haru-heart-lv4-5', emotion: 'blush', ja: '君が来なかった日は、そのページに小さく点をつけてる。', zh: '你沒來的日子，我會在那頁畫一個小小的點。', en: 'On days you do not come, I put a tiny dot on that page.' },
      { id: 'haru-heart-lv4-6', emotion: 'blush', ja: '……こんなこと、他の誰にも言えないんだ。君にだけ、知っていてほしい。', zh: '……這種事，我沒辦法對任何人說。只想讓你一個人知道。', en: '...I cannot say this to anyone else. I want only you to know.' },
    ],
    options: [
      { id: 'haru-heart-lv4-opt-a', delta: 15, emotion: 'blush', labelJa: 'そのノート、これからは私のページも一緒に書いてください。', labelZh: '那本筆記本，今後也一起寫我的頁面吧。', labelEn: 'Then please write my page together with me from now on.', replyJa: '……うん。じゃあ、次のページは二人で書こうか。', replyZh: '……嗯。那下一頁，我們一起寫吧。', replyEn: '...Yes. Then let us write the next page together.' },
      { id: 'haru-heart-lv4-opt-b', delta: 5, emotion: 'normal', labelJa: '点の数、けっこう多いですね。', labelZh: '點的數量，還挺多的呢。', labelEn: 'There are quite a lot of dots.', replyJa: 'ふふ、そうなんだ。……ちょっと恥ずかしいな。', replyZh: '呵呵，是啊。……有點害羞呢。', replyEn: 'Hehe, yes. ...It is a little embarrassing.' },
      { id: 'haru-heart-lv4-opt-c', delta: -10, emotion: 'sad', labelJa: 'そのノート、他のお客さんと一緒に管理したほうがいいですよ。', labelZh: '那本筆記本，還是和其他客人一起管理比較好吧。', labelEn: 'You should manage that notebook together with other guests.', replyJa: '……そうだね。うん、そうする。', replyZh: '……也是。嗯，就這麼做。', replyEn: '...Right. Yes, I will do that.', tsukkomiZh: 'ハルはノートを閉じ、表紙のほこりを丁寧に払った。', tsukkomiEn: 'Haru closed the notebook and carefully brushed the dust from its cover.' },
    ],
    closing: { ja: '今日のページ、特別な色で書いておくね。……また、来てくれる？', zh: '今天的頁面，我會用特別的顏色寫下來。……你還會來嗎？', en: 'I will write today in a special color. ...Will you come again?' },
  },
  {
    id: 'haru-heart-lv5', npcId: 'haru', level: 5,
    titleZh: '洋甘菊的花冠，戴上你的頭', titleEn: 'A chamomile crown for your head',
    rewardKeepsake: 'haru',
    location: { x: -44, z: 24, label: '花田涼亭', labelZh: '花田涼亭', labelEn: 'Flower gazebo' },
    timeOfDay: 'day',
    lines: [
      { id: 'haru-heart-lv5-1', emotion: 'surprise', ja: '{playerName}、今日は来てくれてありがとう。……この日のために、ずっと準備してたんだ。', zh: '{playerName}，謝謝你今天來。……我一直在為這一天做準備。', en: '{playerName}, thank you for coming today. ...I have been preparing for this day all along.' },
      { id: 'haru-heart-lv5-2', emotion: 'normal', ja: '花畑の洋甘菊で、花冠を編んでみた。……不器用だから、少し歪だけど。', zh: '我用花田的洋甘菊編了一個花冠。……手不巧，有點歪。', en: 'I wove a crown from the chamomile in the field. ...It is a little crooked, since I am clumsy.' },
      { id: 'haru-heart-lv5-3', emotion: 'blush', ja: 'この島の旅人は、みんな去っていく。……君も、そうなんだと思ってた。', zh: '這座島的旅人，大家都會離開。……我以為，你也一樣。', en: 'Every traveller on this island leaves. ...I thought you would, too.' },
      { id: 'haru-heart-lv5-4', emotion: 'blush', ja: 'でも、君が来るたびに、ここが「店」じゃなくて「帰る場所」に変わっていった。', zh: '但你每次來，這裡就從「店」變成了「回去的地方」。', en: 'But every time you came, this place stopped being a shop and became somewhere to return to.' },
      { id: 'haru-heart-lv5-5', emotion: 'blush', ja: '……好きです。お茶より、花より、この島の全部より、君のことが。', zh: '……我喜歡你。勝過茶、勝過花、勝過這座島的一切。', en: '...I love you. More than tea, more than flowers, more than this whole island.' },
      { id: 'haru-heart-lv5-6', emotion: 'blush', ja: 'この花冠、受け取ってくれる？　……僕の、いちばん大切な人に。', zh: '這個花冠，你願意收下嗎？……給我最重要的那個人。', en: 'Will you accept this crown? ...To the person I treasure most.' },
    ],
    options: [
      { id: 'haru-heart-lv5-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい。私も、ハルさんのことが好きです。この花冠、一生大切にします。', labelZh: '好。我也喜歡 Haru。這個花冠，我會珍惜一輩子。', labelEn: 'Yes. I love you too. I will treasure this crown for life.', replyJa: '……ありがとう。じゃあ、明日も、明後日も、ここで待ってるね。', replyZh: '……謝謝。那明天、後天，我都會在這裡等你。', replyEn: '...Thank you. Then tomorrow and the day after, I will wait here.' },
      { id: 'haru-heart-lv5-opt-b', delta: 5, emotion: 'normal', labelJa: '花冠、きれいですね。ありがとうございます。', labelZh: '花冠好漂亮。謝謝你。', labelEn: 'The crown is beautiful. Thank you.', replyJa: 'ふふ、ありがとう。……ゆっくりで、いいからね。', replyZh: '呵呵，謝謝。……慢慢來就好。', replyEn: 'Hehe, thank you. ...Take your time, it is fine.' },
      { id: 'haru-heart-lv5-opt-c', delta: -10, emotion: 'sad', labelJa: '気持ちは嬉しいけど、旅人はやっぱり旅人ですから。', labelZh: '你的心意我很開心，但旅人終究是旅人。', labelEn: 'I am glad about your feelings, but a traveller is still a traveller.', replyJa: '……そうだよね。ごめん、調子に乗った。花冠、しまっておくよ。', replyZh: '……也是。抱歉，我太得意忘形了。花冠我收起來。', replyEn: '...Right. Sorry, I got carried away. I will put the crown away.', tsukkomiZh: 'ハルは花冠を胸に抱え、花畑のほうへ歩いていった。', tsukkomiEn: 'Haru held the crown to his chest and walked toward the flower field.' },
    ],
    closing: { ja: 'この花冠は、君のもの。……ずっと、そばにいさせてね。', zh: '這個花冠是你的了。……讓我一直在你身邊吧。', en: 'This crown is yours. ...Let me stay by your side always.' },
  },
];
