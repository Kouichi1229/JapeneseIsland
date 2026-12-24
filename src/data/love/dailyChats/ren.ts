/**
 * ren 的 Lv.1／Lv.2 日常閒聊各三組（純資料）。
 * 型別與全島彙整見 `../dailyChats.ts`。
 */
import type { LoveDailyChat } from '../dailyChats';

export const REN_DAILY_CHATS: LoveDailyChat[] = [
  {
    id: 'ren-daily-l1-1', npcId: 'ren', level: 1,
    topicZh: '風鈴的聲音', topicEn: 'The sound of wind chimes',
    lineJa: 'おう、{playerName}。今の風鈴の音、聞こえたか？　……いや、聞こえただろ？',
    lineZh: '喔，{playerName}。剛剛風鈴的聲音，聽到了嗎？……不對，你應該聽到了吧？',
    lineEn: 'Hey, {playerName}. Did you hear the wind chime just now? ...No, you heard it, right?',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい、すごく澄んだ音でした。レンさんの作った音なんですね。', labelZh: '有，是非常清澈的聲音。那是 Ren 做出來的音色吧。', labelEn: 'Yes, it was a very clear sound. You made that tone, did you not?', replyJa: '……ああ。まあ、そうだな。そんなふうに言われると、照れるな。', replyZh: '……嗯。嘛，是啦。被你那樣說，有點不好意思。', replyEn: '...Yeah. Well, that is right. Hearing you say that makes me embarrassed.' },
      { id: 'ren-daily-l1-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いい音ですね。夏って感じがします。', labelZh: '真是好聽的聲音，很有夏天的感覺。', labelEn: 'Nice sound. It feels like summer.', replyJa: 'だろ？　夏の夜は、風がガラスをよく鳴らしてくれるんだ。', replyZh: '對吧？夏夜的風總是把玻璃敲得很好聽。', replyEn: 'Right? The summer night wind makes the glass ring nicely.' },
      { id: 'ren-daily-l1-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '風鈴って、うるさいですよね。', labelZh: '風鈴其實很吵耶。', labelEn: 'Wind chimes are pretty noisy, aren\'t they?', replyJa: '……はあ？　お前、それを俺の前で言うか。', replyZh: '……蛤？你在我面前說這個？', replyEn: '...Huh? You say that in front of me?', tsukkomiZh: 'レン臭臉：「你下次來工坊，我就把你那句話燒進玻璃裡。」', tsukkomiEn: 'Ren frowns: "Next time you visit the workshop, I will fire that sentence into glass."' },
    ],
  },
  {
    id: 'ren-daily-l1-2', npcId: 'ren', level: 1,
    topicZh: '生活日文：きれいな音', topicEn: 'Everyday Japanese: kirei na oto',
    lineJa: '「きれいな音」って、日本語で言えるか？　俺の風鈴にぴったりの言葉だ。',
    lineZh: '「きれいな音（好聽的聲音）」，日文會說嗎？這句話跟我做的風鈴很配。',
    lineEn: 'Can you say "kirei na oto" in Japanese? It fits my wind chimes perfectly.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'きれいな音ですね。レンさんの風鈴、宝物にします。', labelZh: '真是好聽的聲音。Ren 的風鈴，我會當成寶物。', labelEn: 'What a beautiful sound. I will treasure your wind chime.', replyJa: '宝物って…お前、そういうことさらっと言うの、ずるいぞ。', replyZh: '寶物喔……你這樣若無其事地說，太犯規了。', replyEn: 'A treasure... saying that so casually is unfair, you know.' },
      { id: 'ren-daily-l1-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'きれいな音、ですね。発音、合ってますか？', labelZh: '「きれいな音」，對吧。我發音對嗎？', labelEn: 'Kirei na oto, right. Is my pronunciation okay?', replyJa: 'ああ、合ってる。……もう一回言ってくれ。', replyZh: '嗯，對。……再說一次給我聽。', replyEn: 'Yeah, that is right. ...Say it once more.' },
      { id: 'ren-daily-l1-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'きれいな…おとこ？', labelZh: 'きれいな……おとこ（帥哥）？', labelEn: 'Kirei na... otoko?', replyJa: 'ぶっ…音だ、音！　俺はガラス職人だぞ。', replyZh: '噗……是「音」啦，音！我是玻璃職人耶。', replyEn: 'Pfft... "oto", sound! I am a glass craftsman.', tsukkomiZh: 'レン耳根泛紅：「你嘴巴比我的玻璃還難雕。」', tsukkomiEn: 'Ren\'s ears turn red: "Your tongue is harder to shape than my glass."' },
    ],
  },
  {
    id: 'ren-daily-l1-3', npcId: 'ren', level: 1,
    topicZh: '工坊的熱與安全', topicEn: 'Workshop heat and safety',
    lineJa: '工房は熱いから、{playerName}は入口のところにいろよ。火傷したら大変だ。',
    lineZh: '工坊很熱，{playerName} 你待在門口就好。燙傷就糟了。',
    lineEn: 'The workshop is hot, so stay by the entrance, {playerName}. I do not want you burned.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '心配してくれて、ありがとうございます。じゃあ、ここから見てますね。', labelZh: '謝謝你擔心我。那我就在這裡看著。', labelEn: 'Thank you for worrying about me. Then I will watch from here.', replyJa: '……ああ。そこなら、よく見えるだろ。俺の手元も。', replyZh: '……嗯。那裡應該看得很清楚吧，我的手邊也是。', replyEn: '...Yeah. You can see well from there. My hands too.' },
      { id: 'ren-daily-l1-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、気をつけます。', labelZh: '好，我會小心。', labelEn: 'Okay, I will be careful.', replyJa: 'うん。何かあったら、すぐ俺を呼べよ。', replyZh: '嗯。有什麼事就馬上叫我。', replyEn: 'Good. If anything happens, call me right away.' },
      { id: 'ren-daily-l1-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '大丈夫です。火傷くらい平気です。', labelZh: '沒問題，燙傷這種小事我不在意。', labelEn: 'It is fine. A little burn does not bother me.', replyJa: 'よくねえよ。冗談でも言うな。', replyZh: '才不好咧。就算是玩笑也不要說。', replyEn: 'It is not fine. Do not even joke about it.', tsukkomiZh: 'レン皺眉：「你這傢伙，連自己的身體都不珍惜，我怎麼放心把風鈴交給你。」', tsukkomiEn: 'Ren frowns: "If you do not take care of yourself, how can I trust you with my wind chimes?"' },
    ],
  },
  {
    id: 'ren-daily-l2-1', npcId: 'ren', level: 2,
    topicZh: '為你挑的玻璃顏色', topicEn: 'The glass color I chose for you',
    lineJa: 'この前の色、覚えてるか？　お前が好きだって言った青だ。花瓶にしてみた。',
    lineZh: '還記得之前那個顏色嗎？你說喜歡的藍色。我把它做成花瓶了。',
    lineEn: 'Do you remember the color from before? The blue you said you liked. I made it into a vase.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l2-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '覚えててくれたんですね。すごく嬉しいです。', labelZh: '你竟然記得。我真的好開心。', labelEn: 'You remembered. I am so happy.', replyJa: '……嬉しいなら、よかった。俺も、その顔が見たくて作ったんだ。', replyZh: '……你開心就好。我也是為了看這張臉才做的。', replyEn: '...I am glad you are happy. I made it wanting to see that face.' },
      { id: 'ren-daily-l2-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '青、きれいですね。花瓶、使わせてください。', labelZh: '藍色很漂亮。請讓我用這個花瓶。', labelEn: 'The blue is beautiful. Let me use the vase.', replyJa: 'ああ、使ってくれ。花は…そのへんで摘んでくればいい。', replyZh: '嗯，用吧。花的話……在附近摘就好。', replyEn: 'Yeah, use it. As for flowers... pick some nearby.' },
      { id: 'ren-daily-l2-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '青より、ピンクのほうがよかったです。', labelZh: '比起藍色，我比較喜歡粉紅色。', labelEn: 'I would have preferred pink over blue.', replyJa: '……そうか。じゃあ、作り直す。', replyZh: '……這樣啊。那我重做。', replyEn: '...I see. Then I will make it again.', tsukkomiZh: 'レン默默把花瓶收進櫃子：「你連我熬夜調的顏色都沒看一眼…」', tsukkomiEn: 'Ren quietly puts the vase in the cupboard: "You did not even look at the color I stayed up mixing..."' },
    ],
  },
  {
    id: 'ren-daily-l2-2', npcId: 'ren', level: 2,
    topicZh: '生活日文：手伝って', topicEn: 'Everyday Japanese: tetsudatte',
    lineJa: 'その…なんだ。忙しかったら悪いんだが、「手伝って」って言ってもいいか？',
    lineZh: '那個……雖然你很忙的話不好意思，但可以說「手伝って（幫幫我）」嗎？',
    lineEn: 'Um... sorry if you are busy, but may I say "tetsudatte"?',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l2-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろんです。レンさんが困ってるなら、いつでも手伝います。', labelZh: '當然。Ren 有困難的話，我隨時都幫忙。', labelEn: 'Of course. If you are in trouble, I will help anytime.', replyJa: '……ありがとう。じゃあ、そこ持っててくれ。……お前がいると、助かる。', replyZh: '……謝謝。那你幫我扶著那邊。……有你在，真的幫了大忙。', replyEn: '...Thank you. Then hold that part. ...It helps to have you here.' },
      { id: 'ren-daily-l2-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '手伝って、ですね。何をすればいいですか？', labelZh: '「手伝って」，對吧。我該做什麼？', labelEn: 'Tetsudatte, right. What should I do?', replyJa: 'ああ、そこに座っててくれればいい。……邪魔にはならないから。', replyZh: '嗯，你坐在那裡就好。……不會妨礙的。', replyEn: 'Just sit there. ...You will not be in the way.' },
      { id: 'ren-daily-l2-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '手伝って…あげません。自分でやってください。', labelZh: '我不幫你。請你自己做。', labelEn: 'I will not help. Please do it yourself.', replyJa: '……そうだよな。悪かった、忘れてくれ。', replyZh: '……也是啦。抱歉，當我沒說。', replyEn: '...Right. My bad, forget it.', tsukkomiZh: 'レン把工具放下，小聲說：「明明是我第一次拜託人…」', tsukkomiEn: 'Ren puts down his tools and murmurs: "And it was the first time I ever asked anyone..."' },
    ],
  },
  {
    id: 'ren-daily-l2-3', npcId: 'ren', level: 2,
    topicZh: '夜風與外套', topicEn: 'Night wind and a jacket',
    lineJa: '夜の海風は冷えるぞ。……この上着、貸してやる。変な意味じゃねえからな。',
    lineZh: '夜裡的海風會冷。……這件外套借你。沒有別的意思啦。',
    lineEn: 'The night sea breeze gets cold. ...Take this jacket. It does not mean anything weird.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l2-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ありがとうございます。レンさんの匂いがして、落ち着きます。', labelZh: '謝謝。有 Ren 的味道，讓人安心。', labelEn: 'Thank you. It smells like you, and it calms me.', replyJa: 'っ…お前、そういうこと軽々しく言うなって。……風邪ひくなよ。', replyZh: '唔……你不要那麼輕易說這種話。……別感冒了。', replyEn: 'Ugh... do not say that so carelessly. ...Do not catch a cold.' },
      { id: 'ren-daily-l2-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。少しだけ借ります。', labelZh: '謝謝，我借一下。', labelEn: 'Thank you. I will borrow it for a little while.', replyJa: 'ああ。返すのは、いつでもいい。', replyZh: '嗯。什麼時候還都可以。', replyEn: 'Yeah. Return it whenever.' },
      { id: 'ren-daily-l2-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'その上着、ちょっと臭くないですか？', labelZh: '那件外套，是不是有點臭？', labelEn: 'Isn\'t that jacket a little smelly?', replyJa: '……今日はもう帰れ。', replyZh: '……你今天先回去吧。', replyEn: '...Go home for today.', tsukkomiZh: 'レン把外套一把拿回去：「我洗過三次了啦！」', tsukkomiEn: 'Ren snatches the jacket back: "I washed it three times!"' },
    ],
  },
];
