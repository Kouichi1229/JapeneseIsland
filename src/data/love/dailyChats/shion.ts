/**
 * shion 的 Lv.1／Lv.2 日常閒聊各三組（純資料）。
 * 型別與全島彙整見 `../dailyChats.ts`。
 */
import type { LoveDailyChat } from '../dailyChats';

export const SHION_DAILY_CHATS: LoveDailyChat[] = [
  {
    id: 'shion-daily-l1-1', npcId: 'shion', level: 1,
    topicZh: '燈籠下的一本書', topicEn: 'A book under the lantern',
    lineJa: '{playerName}、この本、面白いよ。夜の海の物語なんだけど、読んでみる？',
    lineZh: '{playerName}，這本書很有趣喔。是關於夜海的故事，要不要讀讀看？',
    lineEn: '{playerName}, this book is interesting. It is a tale of the night sea — would you like to read it?',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '読んでみたいです。シオンさんと感想を話すのも楽しみです。', labelZh: '我想讀。也很期待和 Shion 聊讀後感想。', labelEn: 'I would love to. I also look forward to discussing it with you.', replyJa: 'いいね。じゃあ、明日の夜もここで。感想を聞かせて。', replyZh: '好啊。那明晚也約在這裡。告訴我你的感想。', replyEn: 'Good. Then here again tomorrow night. Tell me your thoughts.' },
      { id: 'shion-daily-l1-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'どんな話なんですか？', labelZh: '是什麼樣的故事？', labelEn: 'What kind of story is it?', replyJa: '遠い島へ旅する船乗りの話だよ。少しだけ、僕らみたいだ。', replyZh: '是關於船員航向遠方島嶼的故事。有一點像我們呢。', replyEn: 'It is about a sailor travelling to a distant island. A little like us.' },
      { id: 'shion-daily-l1-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '本は苦手なんです。要約だけ聞いてもいいですか？', labelZh: '我不擅長看書。可以只聽摘要嗎？', labelEn: 'I am not good with books. Can I just hear the summary?', replyJa: '……要約ね。それも一つの読み方かな。', replyZh: '……摘要啊。那也算是一種讀法吧。', replyEn: '...A summary. I suppose that is one way to read.', tsukkomiZh: 'シオン苦笑：「要約を聞いて、結末まで想像しちゃったら、読む意味が…いや、大丈夫。」', tsukkomiEn: 'Shion smiles wryly: "If you hear the summary and imagine the ending, there is no point in... no, never mind."' },
    ],
  },
  {
    id: 'shion-daily-l1-2', npcId: 'shion', level: 1,
    topicZh: '生活日文：ゆっくり', topicEn: 'Everyday Japanese: yukkuri',
    lineJa: 'お茶は「ゆっくり」淹れると美味しくなるんだ。この言葉、覚えておいて。',
    lineZh: '茶要「ゆっくり（慢慢地）」泡才會好喝。記住這句話喔。',
    lineEn: 'Tea tastes better when brewed "yukkuri". Remember that word.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ゆっくり、ですね。シオンさんと過ごす時間も、ゆっくりがいいです。', labelZh: '「ゆっくり」，對吧。和 Shion 一起的時間，也慢慢來最好。', labelEn: 'Yukkuri, right. I want my time with you to be unhurried too.', replyJa: '……嬉しいな。じゃあ、今日はいつもより長く、ここにいよう。', replyZh: '……好開心。那今天比平常待久一點吧。', replyEn: '...That makes me happy. Then let us stay here longer than usual today.' },
      { id: 'shion-daily-l1-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ゆっくり、ですね。覚えました。', labelZh: '「ゆっくり」，對吧。我記住了。', labelEn: 'Yukkuri, right. I have learned it.', replyJa: 'うん。急がなくていいんだよ、ここでは。', replyZh: '嗯。在這裡，不必著急。', replyEn: 'Yes. There is no need to hurry here.' },
      { id: 'shion-daily-l1-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'ゆっくり淹れると、待ちくたびれます。', labelZh: '慢慢泡的話，會等到不耐煩。', labelEn: 'Brewing slowly makes me wait too long.', replyJa: '…そうか。せっかちな旅人だね。', replyZh: '……這樣啊。你是個性急的旅人呢。', replyEn: '...I see. You are an impatient traveller.', tsukkomiZh: 'シオン苦笑：「好茶需要時間，就像好故事需要慢慢讀。」', tsukkomiEn: 'Shion smiles wryly: "Good tea takes time, just as a good story takes slow reading."' },
    ],
  },
  {
    id: 'shion-daily-l1-3', npcId: 'shion', level: 1,
    topicZh: '夜海的風', topicEn: 'The night sea breeze',
    lineJa: '夜風が気持ちいいね。{playerName}は、この島の夜は好き？',
    lineZh: '夜風很舒服呢。{playerName} 喜歡這座島的夜晚嗎？',
    lineEn: 'The night breeze is lovely. Do you like this island\'s nights, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい。シオンさんがいるから、余計に好きになりました。', labelZh: '喜歡。因為有 Shion 在，我變得更喜歡了。', labelEn: 'Yes. Because you are here, I have come to love them even more.', replyJa: '……それは、僕も同じだよ。君が来てから、夜が少し明るくなった。', replyZh: '……這點我也一樣。你來了之後，夜晚好像稍微亮了起來。', replyEn: '...It is the same for me. Since you came, the night has become a little brighter.' },
      { id: 'shion-daily-l1-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '静かで、落ち着きますね。', labelZh: '很安靜，讓人放鬆。', labelEn: 'It is quiet and calming.', replyJa: 'だろう？　この静けさが、僕は好きなんだ。', replyZh: '對吧？這種安靜，我很喜歡。', replyEn: 'Right? I love this quietness.' },
      { id: 'shion-daily-l1-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '夜は暗くて、ちょっと怖いです。', labelZh: '晚上很暗，有點可怕。', labelEn: 'The night is dark and a little scary.', replyJa: '…じゃあ、燈籠を近くに置こうか。', replyZh: '……那我把燈籠放近一點吧。', replyEn: '...Then let me put the lantern closer.', tsukkomiZh: 'シオンは燈籠を近づけて、小さく笑った：「怖いなら、なおさら隣にいようか。」', tsukkomiEn: 'Shion moved the lantern closer and smiled: "If you are scared, should I stay even closer?"' },
    ],
  },
  {
    id: 'shion-daily-l2-1', npcId: 'shion', level: 2,
    topicZh: '你喜歡的茶溫', topicEn: 'The tea temperature you like',
    lineJa: '君が前に「ぬるめが好き」って言ったの、覚えてるよ。今日はその温度で淹れたんだ。',
    lineZh: '你之前說「喜歡溫一點」，我記得喔。今天就是用那個溫度泡的。',
    lineEn: 'I remember you said you like it lukewarm. I brewed it at that temperature today.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l2-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'そんなことまで覚えていてくれたんですね。ありがとうございます。', labelZh: '你連這種事都記得。謝謝你。', labelEn: 'You remembered even that. Thank you.', replyJa: '君のことなら、大概のことは覚えてるよ。……それが、少し恥ずかしいけど。', replyZh: '關於你的事，我大致都記得喔。……雖然這有點令人害羞。', replyEn: 'I remember most things about you. ...Though that is a little embarrassing.' },
      { id: 'shion-daily-l2-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、ちょうどいい温度です。', labelZh: '嗯，溫度剛剛好。', labelEn: 'Yes, just the right temperature.', replyJa: 'それはよかった。おかわりも、その温度でいれるね。', replyZh: '那太好了。續杯也用那個溫度泡喔。', replyEn: 'I am glad. I will brew the refill at that temperature too.' },
      { id: 'shion-daily-l2-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '別に、温度なんて気にしてませんでした。', labelZh: '其實我沒在意過溫度。', labelEn: 'I never paid attention to the temperature.', replyJa: '……そうだったのか。気にしすぎたみたいだね。', replyZh: '……這樣啊。看來是我太在意了。', replyEn: '...I see. Seems I cared too much.', tsukkomiZh: 'シオンは茶碗を見つめて、静かに息をついた。', tsukkomiEn: 'Shion gazed at the teacup and let out a quiet breath.' },
    ],
  },
  {
    id: 'shion-daily-l2-2', npcId: 'shion', level: 2,
    topicZh: '生活日文：おいしい', topicEn: 'Everyday Japanese: oishii',
    lineJa: '「おいしい」と「うまい」、どう違うと思う？　君の考えを聞かせて。',
    lineZh: '「おいしい」和「うまい」你覺得哪裡不同？說說你的想法吧。',
    lineEn: 'What do you think is the difference between "oishii" and "umai"? Tell me your thoughts.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l2-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'おいしいは優しい言い方で、うまいは元気な言い方…ですか？', labelZh: '「おいしい」是溫柔的說法，「うまい」是元氣的說法……嗎？', labelEn: '"Oishii" is a gentle way, and "umai" is an energetic way...?', replyJa: '正解。……君と話すと、いつも発見があるね。', replyZh: '正確。……和你說話，總是有新發現呢。', replyEn: 'Correct. ...Talking with you always brings discoveries.' },
      { id: 'shion-daily-l2-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'うーん、同じ意味だと思っていました。', labelZh: '嗯……我以為意思一樣。', labelEn: 'Hmm, I thought they meant the same thing.', replyJa: '近いけど、少し違うんだ。ゆっくり覚えればいいよ。', replyZh: '很接近，但有點不同。慢慢記就好。', replyEn: 'They are close, but a little different. Learn at your own pace.' },
      { id: 'shion-daily-l2-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'うまいって、失敗したときの「まずい」ですよね？', labelZh: '「うまい」不是失敗時說的「まずい（難吃）」嗎？', labelEn: '"Umai" is "mazui" when you fail, right?', replyJa: '……逆だよ。うまい＝おいしい、まずい＝not good。', replyZh: '……相反喔。「うまい」＝好吃，「まずい」＝不好吃。', replyEn: '...It is the opposite. Umai means tasty; mazui means not good.', tsukkomiZh: 'シオン肩を震わせて笑う：「君の日本語、たまに海の向こうまで飛んでいくね。」', tsukkomiEn: 'Shion shakes with laughter: "Your Japanese sometimes flies clear across the sea."' },
    ],
  },
  {
    id: 'shion-daily-l2-3', npcId: 'shion', level: 2,
    topicZh: '提燈送你回家', topicEn: 'Lantern walk home',
    lineJa: 'そろそろ帰る？　よかったら、燈籠を持って君の宿まで送るよ。',
    lineZh: '差不多該回去了嗎？不嫌棄的話，我提著燈籠送你回住處吧。',
    lineEn: 'Time to head back? If you like, I will walk you to your lodging with a lantern.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l2-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ぜひお願いします。シオンさんと歩く夜道、好きです。', labelZh: '那就麻煩你了。我很喜歡和 Shion 一起走的夜路。', labelEn: 'Please do. I love the night road walked beside you.', replyJa: '……僕もだよ。この時間が、一日でいちばん好きになった。', replyZh: '……我也是。這段時間，成了我一天中最喜歡的時刻。', replyEn: '...So do I. This hour has become my favorite part of the day.' },
      { id: 'shion-daily-l2-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。お願いします。', labelZh: '謝謝你，麻煩你了。', labelEn: 'Thank you. Please do.', replyJa: 'うん。足元、気をつけてね。', replyZh: '嗯。注意腳下喔。', replyEn: 'Yes. Watch your step.' },
      { id: 'shion-daily-l2-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '一人で帰れます。大丈夫です。', labelZh: '我自己能回去，沒問題。', labelEn: 'I can go home alone. It is fine.', replyJa: '……そう。気をつけて。', replyZh: '……這樣啊。路上小心。', replyEn: '...I see. Take care.', tsukkomiZh: 'シオンは燈籠を少しだけ高く掲げて、静かに見送った。', tsukkomiEn: 'Shion lifted the lantern a little higher and quietly watched you go.' },
    ],
  },
];
