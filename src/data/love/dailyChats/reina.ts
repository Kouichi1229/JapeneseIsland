/**
 * reina 的 Lv.1／Lv.2 日常閒聊各三組（純資料）。
 * 型別與全島彙整見 `../dailyChats.ts`。
 */
import type { LoveDailyChat } from '../dailyChats';

export const REINA_DAILY_CHATS: LoveDailyChat[] = [
  {
    id: 'reina-daily-l1-1', npcId: 'reina', level: 1,
    topicZh: '今晚的選曲', topicEn: 'Tonight\'s song choice',
    lineJa: '今夜のステージ、どの曲がいいと思う？　{playerName}の意見、聞かせて。',
    lineZh: '今晚的舞台，你覺得哪首歌好？讓我聽聽 {playerName} 的意見。',
    lineEn: 'Which song do you think suits tonight\'s stage? Let me hear your opinion, {playerName}.',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レイナさんの声に似合う、静かなバラードが聴きたいです。', labelZh: '想聽適合 Reina 聲音的安靜抒情歌。', labelEn: 'I would love a quiet ballad that suits your voice.', replyJa: '……わかってるじゃない。じゃあ今夜は、その曲で決まりね。', replyZh: '……你還真懂。那今晚就決定是那首歌了。', replyEn: '...You do understand. Then tonight we go with that song.' },
      { id: 'reina-daily-l1-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '元気な曲も聴いてみたいです。', labelZh: '也想聽聽有活力的歌。', labelEn: 'I would also like to hear something upbeat.', replyJa: 'ふふ、それもいいわね。アンコールで歌おうかしら。', replyZh: '呵呵，那也不錯。當安可曲來唱好了。', replyEn: 'Hehe, that is nice too. Perhaps as an encore.' },
      { id: 'reina-daily-l1-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '曲より、早く帰りたいです。', labelZh: '比起歌曲，我想早點回去。', labelEn: 'Rather than songs, I want to go home early.', replyJa: '……そう。なら、無理に引き止めないわ。', replyZh: '……這樣啊。那我就不勉強留你了。', replyEn: '...I see. Then I will not keep you.', tsukkomiZh: 'レイナはマイクを置いて、小さく息をついた。', tsukkomiEn: 'Reina set down the microphone and let out a small sigh.' },
    ],
  },
  {
    id: 'reina-daily-l1-2', npcId: 'reina', level: 1,
    topicZh: '生活日文：アンコール', topicEn: 'Everyday Japanese: encore',
    lineJa: '「アンコール」って、日本語でもそのまま使うのよ。ステージでは魔法の言葉ね。',
    lineZh: '「アンコール（安可）」在日文也直接這樣用喔。在舞台上，那是魔法般的詞。',
    lineEn: '"Encore" is used as-is in Japanese. On stage, it is a magic word.',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'アンコール！　もう一曲、聴きたいです。', labelZh: '安可！想再聽一首。', labelEn: 'Encore! I want one more song.', replyJa: '……ふふ、しょうがないわね。特別よ。あなたのためだけに歌うわ。', replyZh: '……呵呵，真拿你沒辦法。特別的喔，只為你一個人唱。', replyEn: '...Hehe, I suppose I must. A special one — just for you.' },
      { id: 'reina-daily-l1-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'アンコール、覚えました。', labelZh: '「アンコール」，我記住了。', labelEn: 'Encore — I have learned it.', replyJa: 'ええ、覚えておいて。次はあなたが叫ぶ番よ。', replyZh: '嗯，記住喔。下次輪到你喊。', replyEn: 'Yes, remember it. Next time it is your turn to shout it.' },
      { id: 'reina-daily-l1-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'アンコールって、おかわりみたいなものですか？', labelZh: '安可算是續杯那類的東西嗎？', labelEn: 'Is an encore like a refill?', replyJa: '……まあ、近いわね。でも、もっと特別なものよ。', replyZh: '……嘛，算接近。不過是更特別的東西喔。', replyEn: '...Well, close. But it is something more special.', tsukkomiZh: 'レイナは笑いをこらえて：「おかわりで歌を出されたら、私も困るわ。」', tsukkomiEn: 'Reina holds back laughter: "I would be stumped if someone served songs as a refill."' },
    ],
  },
  {
    id: 'reina-daily-l1-3', npcId: 'reina', level: 1,
    topicZh: '喉嚨的保養', topicEn: 'Caring for her voice',
    lineJa: '今夜は声が少し掠れてるの。……心配してくれる？',
    lineZh: '今晚聲音有點沙啞。……你會擔心嗎？',
    lineEn: 'My voice is a little hoarse tonight. ...Will you worry about me?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '心配です。温かいハチミツ水、もらってください。', labelZh: '很擔心。請收下溫蜂蜜水。', labelEn: 'I am worried. Please take this warm honey water.', replyJa: '……ありがとう。こういうの、初めてよ。誰かに気遣われるの。', replyZh: '……謝謝。這種事，還是第一次。被別人這樣關心。', replyEn: '...Thank you. This is a first for me — someone caring about me.' },
      { id: 'reina-daily-l1-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '無理しないでくださいね。', labelZh: '請別太勉強。', labelEn: 'Please do not push yourself.', replyJa: 'ええ、そうするわ。少し休むことにする。', replyZh: '嗯，我會的。稍微休息一下。', replyEn: 'Yes, I will. I will rest a little.' },
      { id: 'reina-daily-l1-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '掠れてる声も、まあまあですね。', labelZh: '沙啞的聲音也還算可以啦。', labelEn: 'The hoarse voice is okay, I guess.', replyJa: '……「まあまあ」って。歌姫に言う言葉かしら。', replyZh: '……「還算可以」？這是對歌姬說的話嗎？', replyEn: '..."Okay, I guess"? Is that something you say to a diva?', tsukkomiZh: 'レイナは眉をひそめて：「今の、減点ね。」', tsukkomiEn: 'Reina narrows her eyes: "That just cost you points."' },
    ],
  },
  {
    id: 'reina-daily-l2-1', npcId: 'reina', level: 2,
    topicZh: '星空下的合唱', topicEn: 'A duet under the stars',
    lineJa: '今夜の星空、歌いたくなるでしょう？　あなたと一曲、合わせてみない？',
    lineZh: '今晚的星空，會讓人想唱歌吧？要不要和我合唱一首？',
    lineEn: 'The starry sky tonight makes you want to sing, does it not? Shall we try a song together?',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l2-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '歌いたいです。レイナさんと一緒なら、声が出せそうです。', labelZh: '我想唱。和 Reina 一起的話，我好像唱得出來。', labelEn: 'I want to sing. With you, I feel I can find my voice.', replyJa: '……ふふ、いい声してるじゃない。じゃあ、サビはあなたに任せるわ。', replyZh: '……呵呵，聲音不錯嘛。那副歌就交給你囉。', replyEn: '...Hehe, you have a nice voice. Then I will leave the chorus to you.' },
      { id: 'reina-daily-l2-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '上手下手は別として、楽しめればいいですか？', labelZh: '不論唱得好不好，開心就好嗎？', labelEn: 'As long as we enjoy it, does skill matter?', replyJa: 'ええ、もちろん。音楽は、心が先よ。', replyZh: '嗯，當然。音樂是心意先到。', replyEn: 'Yes, of course. With music, the heart comes first.' },
      { id: 'reina-daily-l2-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '恥ずかしいので、口パクでもいいですか？', labelZh: '太害羞了，可以對嘴嗎？', labelEn: 'I am shy — can I just lip-sync?', replyJa: '……口パクで合唱は、ちょっと斬新ね。', replyZh: '……對嘴合唱，還真新穎呢。', replyEn: '...Lip-sync duets are certainly novel.', tsukkomiZh: 'レイナは肩をすくめて：「あなた、それでステージに立ったら観客が笑うわよ。」', tsukkomiEn: 'Reina shrugs: "If you did that on stage, the audience would laugh."' },
    ],
  },
  {
    id: 'reina-daily-l2-2', npcId: 'reina', level: 2,
    topicZh: '生活日文：歌う', topicEn: 'Everyday Japanese: utau',
    lineJa: '「歌う」の活用、言える？　歌わない、歌います、歌って……。案外、使うのよ。',
    lineZh: '「歌う（唱）」的變化形會說嗎？歌わない、歌います、歌って……其實很常用喔。',
    lineEn: 'Can you conjugate "utau"? Utanai, utaimasu, utatte... you actually use them a lot.',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l2-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '歌います。レイナさんと、また歌います。', labelZh: '歌います（我會唱）。還會再和 Reina 一起唱。', labelEn: 'Utaimasu. I will sing with you again, Reina.', replyJa: '……その「また」が、いちばん嬉しいわね。', replyZh: '……那個「再」，最讓人開心呢。', replyEn: '...That "again" is the happiest part.' },
      { id: 'reina-daily-l2-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '歌います、ですか？　合ってますか？', labelZh: '「歌います」，對嗎？我答對了嗎？', labelEn: 'Utaimasu, right? Did I get it?', replyJa: 'ええ、正解よ。よくできました。', replyZh: '嗯，正確。做得很好。', replyEn: 'Yes, correct. Well done.' },
      { id: 'reina-daily-l2-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '歌うの過去形って、「歌った」でいいんですか？', labelZh: '「歌う」的過去式是「歌った」就好了嗎？', labelEn: 'Is the past tense of "utau" just "utatta"?', replyJa: '……それは正解よ。でも、なんで疑問形なのよ。', replyZh: '……那個是正確的。不過，你為什麼要用疑問句啦。', replyEn: '...That is correct. But why are you making it a question?', tsukkomiZh: 'レイナは小さく笑って：「自信を持ちなさい、歌うときみたいに。」', tsukkomiEn: 'Reina chuckles: "Have confidence — like when you sing."' },
    ],
  },
  {
    id: 'reina-daily-l2-3', npcId: 'reina', level: 2,
    topicZh: '上台前的緊張', topicEn: 'Stage fright before going on',
    lineJa: '……実は、今夜のステージ、少し緊張してるの。誰にも言ってないけど。',
    lineZh: '……其實今晚的舞台，我有點緊張。雖然沒跟任何人說過。',
    lineEn: '...Actually, I am a little nervous about tonight\'s stage. I have not told anyone.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l2-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レイナさんなら大丈夫です。私は、一番前で聴いていますから。', labelZh: 'Reina 一定沒問題。我會在最前面聽。', labelEn: 'You will be fine, Reina. I will be listening from the front row.', replyJa: '……ずるいわね。その言葉で、もう怖くなくなった。', replyZh: '……真狡猾。那句話讓我已經不害怕了。', replyEn: '...That is unfair. Those words already chased the fear away.' },
      { id: 'reina-daily-l2-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '緊張するのも、真剣な証拠ですよね。', labelZh: '會緊張，也是認真的證明吧。', labelEn: 'Being nervous is proof that you care, right?', replyJa: '……そうね。そう思うことにするわ。', replyZh: '……是啊。我就這麼想吧。', replyEn: '...I suppose. I will choose to think so.' },
      { id: 'reina-daily-l2-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '緊張するなら、やめたらどうですか？', labelZh: '會緊張的話，不如不要唱了？', labelEn: 'If you are nervous, why not just quit?', replyJa: '……あなた、たまに残酷ね。', replyZh: '……你偶爾還真殘酷呢。', replyEn: '...You are cruel sometimes.', tsukkomiZh: 'レイナはステージの袖で、ひとりでマイクを握り直した。', tsukkomiEn: 'Reina stood alone in the wings, regripping her microphone.' },
    ],
  },
];
