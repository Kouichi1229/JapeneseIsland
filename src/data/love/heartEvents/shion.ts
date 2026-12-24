/**
 * シオン（櫻花茶席主人）的 Lv.1～Lv.5 五場心動劇場（純資料）。
 *
 * Lv.1／Lv.2 為初識與背景初心；Lv.3 秘密心事、Lv.4 曖昧依賴、
 * Lv.5 浪漫告白並頒發專屬定情信物。型別與全島彙整見 `./index.ts`。
 */
import type { LoveHeartEvent } from './types';

export const SHION_HEART_EVENTS: LoveHeartEvent[] = [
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
      { id: 'shion-heart-lv1-opt-c', delta: -10, emotion: 'sad', labelJa: '静かな幸せより、賑やかなほうが好きです。', labelZh: '比起安靜的幸福，我更喜歡熱鬧。', labelEn: 'I prefer lively things over quiet happiness.', replyJa: '……そうか。なら、たまには屋台街にも行ってみようか。', replyZh: '……這樣啊。那偶爾也去攤位街走走吧。', replyEn: '...I see. Then let us visit the stall street sometimes.', tsukkomiZh: 'シオンは本を閉じ、波の音だけが二人の間に残った。', tsukkomiEn: 'Shion closed his book, leaving only the sound of waves between them.' },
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
      { id: 'shion-heart-lv2-opt-c', delta: -10, emotion: 'sad', labelJa: '毎晩は、約束できません。', labelZh: '每晚的話，我無法承諾。', labelEn: 'I cannot promise every night.', replyJa: '……そうだね。ごめん、勝手なことを言ったよ。', replyZh: '……也是呢。抱歉，我說了任性的話。', replyEn: '...Right. Sorry, I said something selfish.', tsukkomiZh: 'シオンは栞をポケットにしまい、波のほうへ目を向けた。', tsukkomiEn: 'Shion slipped the bookmark into his pocket and looked toward the waves.' },
    ],
    closing: { ja: '栞は、君のものだよ。……良き夜を。', zh: '書籤是你的了。……願你有個好夜晚。', en: 'The bookmark is yours. ...Have a good night.' },
  },
  {
    id: 'shion-heart-lv3', npcId: 'shion', level: 3,
    titleZh: '被退回的手稿', titleEn: 'The returned manuscript',
    location: { x: -52, z: 12, label: '海邊靜謐長椅', labelZh: '海邊靜謐長椅', labelEn: 'Quiet seaside bench' },
    timeOfDay: 'night',
    lines: [
      { id: 'shion-heart-lv3-1', emotion: 'normal', ja: '今夜は、少しだけ灯りを落として待っていました。', zh: '今晚我把燈稍微調暗，等著你。', en: 'Tonight I dimmed the lamp a little and waited.' },
      { id: 'shion-heart-lv3-2', emotion: 'sad', ja: '書いた本が、返ってきました。「静かすぎて、売れない」と。', zh: '我寫的書被退回來了。理由是「太安靜，賣不動」。', en: 'The book I wrote came back. Too quiet to sell, they said.' },
      { id: 'shion-heart-lv3-3', emotion: 'normal', ja: '静かな話が、好きな人がいると思ったんですけどね。', zh: '我以為，會有人喜歡安靜的故事。', en: 'I thought there were people who like quiet stories.' },
      { id: 'shion-heart-lv3-4', emotion: 'sad', ja: '茶席も、今月で閉じようと思います。灯りを点ける理由が、なくなりましたから。', zh: '茶席也打算在這個月結束。因為已經沒有點燈的理由了。', en: 'I plan to close the tea seat this month. I no longer have a reason to light the lamp.' },
      { id: 'shion-heart-lv3-5', emotion: 'surprise', ja: '……ああ、でも、君が来てくれる夜は、まだ灯りを点けてもいいですか。', zh: '……啊，不過，你願意來的夜晚，我還可以點著燈嗎。', en: '...Ah, but on nights you come, may I still light the lamp?' },
      { id: 'shion-heart-lv3-6', emotion: 'blush', ja: '誰かのためじゃなく、君のためだけの灯りとして。', zh: '不是為了誰，而是只為你一個人的燈。', en: 'Not for anyone else — a light only for you.' },
    ],
    options: [
      { id: 'shion-heart-lv3-opt-a', delta: 15, emotion: 'blush', labelJa: '点けてください。私は、その灯りを目指して毎晩来ます。', labelZh: '請點著。我會每晚循著那盞燈來。', labelEn: 'Please light it. I will come every night following that lamp.', replyJa: '……それなら、茶席はもう少しだけ続けますね。', replyZh: '……那樣的話，茶席就再開一陣子吧。', replyEn: '...Then I will keep the tea seat a while longer.' },
      { id: 'shion-heart-lv3-opt-b', delta: 5, emotion: 'normal', labelJa: '静かな話、私は好きですよ。', labelZh: '安靜的故事，我很喜歡喔。', labelEn: 'I like quiet stories.', replyJa: '……そう言っていただけると、書いた甲斐があります。', replyZh: '……被你這樣說，就覺得寫得有價值了。', replyEn: '...Hearing that makes the writing worthwhile.' },
      { id: 'shion-heart-lv3-opt-c', delta: -10, emotion: 'sad', labelJa: '売れないなら、少し派手にしたほうがいいかもしれませんね。', labelZh: '賣不動的話，寫得華麗一點也許比較好。', labelEn: 'If it does not sell, maybe you should make it flashier.', replyJa: '……そうですね。では、そうしてみます。', replyZh: '……說得也是。那我試試看。', replyEn: '...I suppose. I will try that.', tsukkomiZh: 'シオンは手稿を閉じ、表紙の題を指でなぞった。', tsukkomiEn: 'Shion closed the manuscript and traced its title with a finger.' },
    ],
    closing: { ja: '今夜は、静かな話を聞いてくださってありがとう。……また、灯りを点けて待っています。', zh: '今晚謝謝你聽安靜的故事。……我會再點著燈等你。', en: 'Thank you for listening to a quiet story tonight. ...I will light the lamp and wait again.' },
  },
  {
    id: 'shion-heart-lv4', npcId: 'shion', level: 4,
    titleZh: '還沒寫完的那一頁', titleEn: 'The page not yet finished',
    location: { x: -52, z: 12, label: '海邊靜謐長椅', labelZh: '海邊靜謐長椅', labelEn: 'Quiet seaside bench' },
    timeOfDay: 'night',
    lines: [
      { id: 'shion-heart-lv4-1', emotion: 'normal', ja: '今夜は、書きかけの原稿を読んでもいいですか。……誰にも見せていないものです。', zh: '今晚可以唸我還沒寫完的稿子嗎。……是沒給任何人看過的。', en: 'Tonight, may I read you an unfinished draft? ...No one has seen it.' },
      { id: 'shion-heart-lv4-2', emotion: 'blush', ja: '「夜の海で、ひとり灯りを点ける男の話」です。……あまりにも、そのままですね。', zh: '是「在夜海邊獨自點燈的男人的故事」。……太直白了。', en: 'It is about a man who lights a lamp alone by the night sea. ...Too on the nose.' },
      { id: 'shion-heart-lv4-3', emotion: 'normal', ja: '最後のページが、まだ書けません。結末が、決まらないんです。', zh: '最後一頁還寫不出來。結局還沒決定。', en: 'I cannot write the last page. The ending is not decided.' },
      { id: 'shion-heart-lv4-4', emotion: 'blush', ja: '……君が、この席に来てくれるなら、結末は明るいものにできる気がします。', zh: '……如果你願意來這個座位，我覺得結局可以寫成明亮的。', en: '...If you would come to this seat, I feel the ending could be bright.' },
      { id: 'shion-heart-lv4-5', emotion: 'surprise', ja: 'あ、今のは、物語の話ですよ。……たぶん。', zh: '啊，剛才說的是故事的事。……大概。', en: 'Ah, that was about the story. ...Probably.' },
      { id: 'shion-heart-lv4-6', emotion: 'blush', ja: '君の前だと、物語と本当の区別が、少しずつ曖昧になります。', zh: '在你面前，故事和真實的界線會慢慢變得模糊。', en: 'In front of you, the line between story and truth blurs little by little.' },
    ],
    options: [
      { id: 'shion-heart-lv4-opt-a', delta: 15, emotion: 'blush', labelJa: 'その結末、一緒に書かせてください。私も、この席に来たいです。', labelZh: '那個結局，讓我一起寫吧。我也想來這個座位。', labelEn: 'Let me write that ending with you. I want to come to this seat too.', replyJa: '……では、明日からは二人で書く話ですね。', replyZh: '……那從明天開始，就是兩個人一起寫的故事了。', replyEn: '...Then from tomorrow, it is a story we write together.' },
      { id: 'shion-heart-lv4-opt-b', delta: 5, emotion: 'normal', labelJa: '明るい結末、私は読みたいです。', labelZh: '明亮的結局，我想讀。', labelEn: 'I want to read a bright ending.', replyJa: 'ふふ、では、そう書いてみましょうか。', replyZh: '呵呵，那就試著那樣寫吧。', replyEn: 'Hehe, then let me try writing it that way.' },
      { id: 'shion-heart-lv4-opt-c', delta: -10, emotion: 'sad', labelJa: '物語と現実は、分けたほうがいいと思います。', labelZh: '故事和現實，我覺得還是分開比較好。', labelEn: 'I think story and reality should be kept apart.', replyJa: '……そうですね。では、物語だけにしておきます。', replyZh: '……說得也是。那我只留在故事裡吧。', replyEn: '...I see. Then I will keep it only in the story.', tsukkomiZh: 'シオンは原稿を鞄にしまい、波の音だけが残った。', tsukkomiEn: 'Shion put the manuscript in his bag, leaving only the sound of the waves.' },
    ],
    closing: { ja: '今夜の一節、君に読めてよかった。……また、続きを書きに来てください。', zh: '今晚這一節，能唸給你聽真好。……再來聽我寫續篇吧。', en: 'I am glad I could read tonight’s passage to you. ...Come hear the continuation.' },
  },
  {
    id: 'shion-heart-lv5', npcId: 'shion', level: 5,
    titleZh: '銀羽書籤，別在左胸', titleEn: 'A silver feather bookmark on your lapel',
    location: { x: -52, z: 12, label: '海邊靜謐長椅', labelZh: '海邊靜謐長椅', labelEn: 'Quiet seaside bench' },
    timeOfDay: 'night',
    rewardKeepsake: 'shion',
    lines: [
      { id: 'shion-heart-lv5-1', emotion: 'normal', ja: '今夜は、最後のページが書けました。……読んでもらえますか。', zh: '今晚，我寫出最後一頁了。……可以請你讀嗎。', en: 'Tonight I finished the last page. ...Will you read it?' },
      { id: 'shion-heart-lv5-2', emotion: 'blush', ja: '「灯りを点ける理由は、ひとりが来てくれたから」……そう書きました。', zh: '「點燈的理由，是因為有一個人來了」……我這樣寫。', en: 'The reason I light the lamp is that one person came. ...That is what I wrote.' },
      { id: 'shion-heart-lv5-3', emotion: 'blush', ja: 'この銀の羽の栞、物語の最後に挟んでおきました。……君のためです。', zh: '這枚銀羽書籤，我夾在故事的最後。……是為你準備的。', en: 'I put this silver feather bookmark at the end of the story. ...It is for you.' },
      { id: 'shion-heart-lv5-4', emotion: 'blush', ja: '静かな夜が、これからも続きますように。……君と一緒なら、きっと。', zh: '願安靜的夜晚今後也能持續。……和你一起的話，一定可以。', en: 'May the quiet nights continue. ...With you, surely.' },
      { id: 'shion-heart-lv5-5', emotion: 'blush', ja: '年上のくせに、こんなに不器用で、すみません。……でも、本気です。', zh: '明明年長，卻這麼笨拙，抱歉。……但我是真心的。', en: 'I am older yet so clumsy, I am sorry. ...But I mean it.' },
      { id: 'shion-heart-lv5-6', emotion: 'blush', ja: '君が好きです。……この先の夜も、となりで読ませてください。', zh: '我喜歡你。……今後的夜晚，也讓我坐在你身旁讀吧。', en: 'I love you. ...Let me read beside you for all the nights ahead.' },
    ],
    options: [
      { id: 'shion-heart-lv5-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい。この栞、左胸につけます。私も、シオンさんが好きです。', labelZh: '好。這枚書籤我會別在左胸。我也喜歡 Shion。', labelEn: 'Yes. I will wear this bookmark on my lapel. I love you too.', replyJa: '……では、今夜から、長い物語の続きを書きましょうか。', replyZh: '……那從今晚開始，我們來寫長篇故事的續章吧。', replyEn: '...Then from tonight, let us write the continuation of a long story.' },
      { id: 'shion-heart-lv5-opt-b', delta: 5, emotion: 'normal', labelJa: '栞、ありがとうございます。最後のページ、読みました。', labelZh: '書籤，謝謝你。最後一頁，我讀了。', labelEn: 'Thank you for the bookmark. I read the last page.', replyJa: '……はい。ゆっくりで、構いませんよ。', replyZh: '……好的。慢慢來也沒關係。', replyEn: '...Yes. Take your time, it is fine.' },
      { id: 'shion-heart-lv5-opt-c', delta: -10, emotion: 'sad', labelJa: '物語の最後は、物語の中だけにしておきましょう。', labelZh: '故事的結尾，還是留在故事裡就好。', labelEn: 'Let the ending stay only inside the story.', replyJa: '……そうですね。では、本を閉じます。', replyZh: '……說得也是。那我把書闔上。', replyEn: '...I see. Then I will close the book.', tsukkomiZh: 'シオンは栞を本に戻し、静かに表紙を閉じた。', tsukkomiEn: 'Shion returned the bookmark to the book and quietly closed the cover.' },
    ],
    closing: { ja: 'この栞は、君のもの。……良い夜を、{playerName}。', zh: '這枚書籤是你的。……願你有個好夜晚，{playerName}。', en: 'This bookmark is yours. ...Have a good night, {playerName}.' },
  },
];
