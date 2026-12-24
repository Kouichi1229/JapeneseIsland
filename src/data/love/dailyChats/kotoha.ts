/**
 * kotoha 的 Lv.1／Lv.2 日常閒聊各三組（純資料）。
 * 型別與全島彙整見 `../dailyChats.ts`。
 */
import type { LoveDailyChat } from '../dailyChats';

export const KOTOHA_DAILY_CHATS: LoveDailyChat[] = [
  {
    id: 'kotoha-daily-l1-1', npcId: 'kotoha', level: 1,
    topicZh: '繪馬的心願', topicEn: 'Wishes on the ema',
    lineJa: '今日は絵馬がよく売れました。{playerName}も、何か願いを書いてみますか？',
    lineZh: '今天繪馬賣得很好呢。{playerName} 要不要也許個願望？',
    lineEn: 'The ema sold well today. Would you like to write a wish too, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l1-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '書きます。願いは……コトハさんと、また会えますように。', labelZh: '我寫。願望是……希望能再見到 Kotoha。', labelEn: 'I will. My wish is... to meet you again, Kotoha.', replyJa: 'まあ…そんな願いを。神様に聞かれてしまいましたね。……私も、同じです。', replyZh: '哎呀……這樣的願望。被神明聽到了呢。……我也是，一樣的。', replyEn: 'Oh my... such a wish. The gods have heard it. ...Mine is the same.' },
      { id: 'kotoha-daily-l1-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '願いが叶うといいですね。', labelZh: '希望願望能實現。', labelEn: 'I hope your wish comes true.', replyJa: 'ふふ、きっと叶いますよ。いい願いは、神様が覚えていてくださいますから。', replyZh: '呵呵，一定會實現的。好的願望，神明會記得的。', replyEn: 'Hehe, it surely will. The gods remember good wishes.' },
      { id: 'kotoha-daily-l1-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '願い事って、書いたら負けですよね？', labelZh: '願望這種東西，寫出來就輸了吧？', labelEn: 'Writing a wish down means you lose, right?', replyJa: '……負け、ですか。それはちょっと寂しいですね。', replyZh: '……輸，嗎。那聽起來有點寂寞呢。', replyEn: '...Lose? That is a little lonely to hear.', tsukkomiZh: 'コトハ輕輕嘆息：「神明大人聽到也會難過的喔。」', tsukkomiEn: 'Kotoha sighs softly: "The gods would be sad to hear that too."' },
    ],
  },
  {
    id: 'kotoha-daily-l1-2', npcId: 'kotoha', level: 1,
    topicZh: '生活日文：お願いします', topicEn: 'Everyday Japanese: onegai shimasu',
    lineJa: '參拝のときは「お願いします」と唱えます。{playerName}、一緒に言ってみましょう。',
    lineZh: '參拜時要說「お願いします」。{playerName}，一起說說看吧。',
    lineEn: 'When we pray, we say "onegai shimasu". Let us say it together, {playerName}.',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l1-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'お願いします。……コトハさんに、良いご縁がありますように。', labelZh: 'お願いします。……願 Kotoha 能有好緣分。', labelEn: 'Onegai shimasu... I wish you good fortune in love, Kotoha.', replyJa: '……私に、ですか？　ふふ、ありがとうございます。ちょっと照れますね。', replyZh: '……為我嗎？呵呵，謝謝你。有點不好意思呢。', replyEn: '...For me? Hehe, thank you. I am a little embarrassed.' },
      { id: 'kotoha-daily-l1-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'お願いします。この言葉、覚えました。', labelZh: 'お願いします。我記住這句話了。', labelEn: 'Onegai shimasu. I have memorized it.', replyJa: 'はい、とても上手ですよ。神様にも届きました。', replyZh: '嗯，說得很好喔。神明也聽到了。', replyEn: 'Yes, very well said. The gods heard it too.' },
      { id: 'kotoha-daily-l1-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'おねがい…します？　ください？', labelZh: 'おねがい……します？還是ください？', labelEn: 'Onegai... shimasu? Or kudasai?', replyJa: '「お願いします」ですよ。……でも、迷っている姿も可愛らしいですね。', replyZh: '是「お願いします」喔。……不過，猶豫的樣子也很可愛呢。', replyEn: 'It is "onegai shimasu". ...Though your confused face is cute too.', tsukkomiZh: 'コトハ掩嘴笑：「神様，這位旅人還在學日文呢。」', tsukkomiEn: 'Kotoha covers a smile: "Gods, this traveller is still learning Japanese."' },
    ],
  },
  {
    id: 'kotoha-daily-l1-3', npcId: 'kotoha', level: 1,
    topicZh: '夜裡的雙手', topicEn: 'Hands in the night',
    lineJa: '夜は冷えますね。{playerName}、手が冷たいですよ。……少し、温めますか？',
    lineZh: '夜裡會冷呢。{playerName}，你的手好冰。……要我幫你暖一下嗎？',
    lineEn: 'The night grows cold. Your hands are chilly, {playerName}. ...Shall I warm them a little?',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l1-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'お願いします。……コトハさんの手、あたたかいですね。', labelZh: '麻煩你了。……Kotoha 的手好溫暖。', labelEn: 'Please do. ...Your hands are so warm, Kotoha.', replyJa: 'ふふ、巫女の手は、神様の火を分けてもらうんですよ。……嘘ですけど。', replyZh: '呵呵，巫女的手會分到神明的火種喔。……騙你的。', replyEn: 'Hehe, a shrine maiden\'s hands receive the gods\' fire. ...That was a lie, though.' },
      { id: 'kotoha-daily-l1-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '大丈夫です。すぐ温まりますから。', labelZh: '沒關係，很快就會暖起來。', labelEn: 'I am fine. They will warm up soon.', replyJa: 'そうですか。無理をなさらないでくださいね。', replyZh: '這樣啊。請別太勉強喔。', replyEn: 'I see. Please do not overdo it.' },
      { id: 'kotoha-daily-l1-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '手を触られるのは苦手です。', labelZh: '我不太喜歡被碰手。', labelEn: 'I do not like my hands being touched.', replyJa: 'あ…申し訳ありません。出過ぎたことをしました。', replyZh: '啊……非常抱歉。是我太冒失了。', replyEn: 'Ah... I apologize. I overstepped.', tsukkomiZh: 'コトハ把手縮回袖子裡，小小聲說：「我只是想分一點溫暖給你而已…」', tsukkomiEn: 'Kotoha pulls her hands into her sleeves and murmurs: "I only wanted to share a little warmth..."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-1', npcId: 'kotoha', level: 2,
    topicZh: '夜櫻與燈籠', topicEn: 'Night cherry blossoms and lanterns',
    lineJa: 'この桜、夜に灯籠の光を受けると、とても幻想的なんです。……少し、見ていきますか？',
    lineZh: '這棵櫻花在夜裡被燈籠照到時，非常夢幻。……要稍微看一下嗎？',
    lineEn: 'When these cherry blossoms catch the lantern light at night, they are magical. ...Shall we watch for a while?',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l2-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんと見る夜桜、きっと忘れません。', labelZh: '和 Kotoha 一起看的夜櫻，我一定不會忘。', labelEn: 'The night blossoms I see with you — I will never forget them.', replyJa: '私もです。……こんなに穏やかな夜は、初めてかもしれません。', replyZh: '我也是。……這麼平靜的夜晚，說不定是第一次。', replyEn: 'Me too. ...This may be the first such peaceful night I have known.' },
      { id: 'kotoha-daily-l2-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですね。少し見ていきましょう。', labelZh: '好啊，稍微看一下吧。', labelEn: 'Sounds nice. Let us watch for a while.', replyJa: 'はい。……風が少し冷たいですね。', replyZh: '好。……風有點冷呢。', replyEn: 'Yes. ...The wind is a little cold.' },
      { id: 'kotoha-daily-l2-1-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '桜より、屋台のたこ焼きのほうが気になります。', labelZh: '比起櫻花，我比較在意攤位的章魚燒。', labelEn: 'I am more interested in the takoyaki stall than the blossoms.', replyJa: '……そうですか。では、屋台へ行きましょうか。', replyZh: '……這樣啊。那我們去攤位吧。', replyEn: '...I see. Then let us go to the stall.', tsukkomiZh: 'コトハ苦笑：「せっかく夜桜の穴場をお教えしたのに…」', tsukkomiEn: 'Kotoha smiles wryly: "And I told you about this secret night-blossom spot..."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-2', npcId: 'kotoha', level: 2,
    topicZh: '生活日文：縁', topicEn: 'Everyday Japanese: en',
    lineJa: '「縁」という字、書けますか？　人と人が結ばれる、とても綺麗な言葉です。',
    lineZh: '「縁」這個字，你會寫嗎？那是人與人結緣，非常美麗的詞。',
    lineEn: 'Can you write the character "en"? It is a beautiful word for people being connected.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l2-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '縁。……コトハさんとの縁、大切にします。', labelZh: '緣。……和 Kotoha 的緣分，我會好好珍惜。', labelEn: 'En... I will treasure the bond I have with you, Kotoha.', replyJa: '……はい。私も、この縁を大切にします。神様に誓って。', replyZh: '……好。我也會珍惜這份緣分。向神明發誓。', replyEn: '...Yes. I will treasure this bond too. I swear to the gods.' },
      { id: 'kotoha-daily-l2-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '縁、ですね。難しい字ですね。', labelZh: '「縁」，對吧。這個字很難呢。', labelEn: 'En, right. It is a difficult character.', replyJa: 'ふふ、ゆっくり覚えれば大丈夫ですよ。', replyZh: '呵呵，慢慢記就沒問題了。', replyEn: 'Hehe, you will be fine if you learn it slowly.' },
      { id: 'kotoha-daily-l2-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '縁って、運命とかそういうの、信じてないんですよね。', labelZh: '緣分、命運那種東西，我是不信的。', labelEn: 'Bonds and fate — I do not believe in that stuff.', replyJa: '……そうですか。でも、今こうして会えているのも、何かの縁ですね。', replyZh: '……這樣啊。不過，現在能這樣相遇，也是一種緣分呢。', replyEn: '...I see. But even meeting like this now is some kind of bond, is it not?', tsukkomiZh: 'コトハ淡淡一笑：「神様，這位旅人今天有點不坦率呢。」', tsukkomiEn: 'Kotoha smiles faintly: "Gods, this traveller is a little dishonest today."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-3', npcId: 'kotoha', level: 2,
    topicZh: '再留一會兒', topicEn: 'Stay a little longer',
    lineJa: '……もう行ってしまうのですか？　あと少しだけ、お話ししてもいいですか？',
    lineZh: '……你要走了嗎？可以再聊一下子嗎？',
    lineEn: '...Are you leaving already? Could we talk just a little longer?',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l2-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろんです。コトハさんと話していると、時間を忘れます。', labelZh: '當然可以。和 Kotoha 聊天時，我會忘記時間。', labelEn: 'Of course. Talking with you makes me lose track of time, Kotoha.', replyJa: '私もです。……夜がもう少し長ければいいのに、なんて。', replyZh: '我也是。……會想說，要是夜晚再長一點就好了。', replyEn: 'Me too. ...I find myself wishing the night were a little longer.' },
      { id: 'kotoha-daily-l2-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '少しだけなら大丈夫です。', labelZh: '一下下的話沒問題。', labelEn: 'A little while is fine.', replyJa: 'はい。では、温かいお茶を淹れましょうね。', replyZh: '好。那我來泡壺熱茶吧。', replyEn: 'Yes. Then let me brew some warm tea.' },
      { id: 'kotoha-daily-l2-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'もう遅いので、帰ります。', labelZh: '已經很晚了，我要回去了。', labelEn: 'It is late, so I am going home.', replyJa: '……そうですね。夜道、お気をつけて。', replyZh: '……也是呢。夜路請小心。', replyEn: '...I suppose so. Please be careful on the night road.', tsukkomiZh: 'コトハ望著你的背影，小聲說：「あと一言だけでも、聞きたかったな…」', tsukkomiEn: 'Kotoha watches your back and murmurs: "I wished for even one more word..."' },
    ],
  },
];
