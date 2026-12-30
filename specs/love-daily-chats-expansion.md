# 戀愛島日常對話擴充劇本包（2026-12-30）

每人：開場白8句（白天組：早上/白天/隔天回來/久未回來各2；晚上組：晚上/深夜/隔天回來/久未回來各2）＋日常對話28組（Lv1補5、Lv2補5、Lv3-5各6）。格式照 src/data/love/dailyChats/*.ts，可直接併入各角色陣列。

# 戀愛島日常對話擴充 — 玲奈（reina）

角色：夜海星光舞台駐唱主唱。短、酷、抒情，被誇就慌張結巴，愛沖繩黑糖飲料、酷徽章。場景：夜海星光舞台。
新增：開場白 8 句；日常對話組 28 組（Lv1 補 5 組 l1-4～l1-8、Lv2 補 5 組 l2-4～l2-8、Lv3 6 組、Lv4 6 組、Lv5 6 組）。既有主題（今晚的選曲、生活日文アンコール、喉嚨的保養、星空下的合唱、生活日文歌う、上台前的緊張）不重複；約每 3 組帶一個生活日文學習點。

## 開場白（8 句）

### 晚上
1. 日文：こんばんは。今夜の星、よく見えるでしょう。歌うには最高の夜よ。
   繁中：晚安。今晚的星星看得很清楚吧。是唱歌最棒的夜晚喔。
   英文：Good evening. The stars are clear tonight, are they not? A perfect night for singing.
2. 日文：来たわね、{playerName}。最前列、空けておいた。……べ、別にあなた専用じゃないけど。
   繁中：你來了呢，{playerName}。最前排我留著。……才、才不是專門為你留的喔。
   英文：You came, {playerName}. I kept the front row open. ...N-not that it is reserved just for you.

### 深夜
3. 日文：……まだ起きてたの、{playerName}。深夜の海は静かね。私の声も、少しだけ素直になるけど。
   繁中：……你還醒著啊，{playerName}。深夜的海很安靜呢。我的聲音也會變得稍微坦率一點。
   英文：...Still awake, {playerName}? The sea is quiet late at night. My voice gets a little more honest, too.
4. 日文：こんな時間まで来てくれるの、あなただけよ。黒糖ドリンク、半分いる？　……特別よ。
   繁中：會在這種時間來的，只有你喔。黑糖飲料，要分你一半嗎？……特別的喔。
   英文：You are the only one who comes at this hour. Want half of my brown sugar drink? ...It is special.

### 隔天回來
5. 日文：昨日ぶりね。昨日の歌、まだ耳に残ってる？　……残ってたら、嬉しい。
   繁中：隔了一天呢。昨天的歌，還留在你耳邊嗎？……如果還在，我會很開心。
   英文：It has been a day. Is yesterday song still in your ears? ...I would be glad if it is.
6. 日文：また来てくれたのね、{playerName}。ふふ、常連さんの顔になってきたわ。
   繁中：你又來了呢，{playerName}。呵呵，越來越有常客的臉了。
   英文：You came again, {playerName}. Hehe, you are starting to look like a regular.

### 久未回來（3 天以上）
7. 日文：……久しぶり。何日ぶりか、数えてたわけじゃないけど。……少し、寂しかった。
   繁中：……好久不見。我才沒有在數隔了幾天。……只是，有一點寂寞。
   英文：...Long time no see. It is not like I counted the days. ...I was just a little lonely.
8. 日文：{playerName}……！　……ごほん。久しぶりね。今夜は長く歌うから、最後までいて。
   繁中：{playerName}……！……咳。好久不見呢。今晚我會唱久一點，陪我到最後喔。
   英文：{playerName}...! ...Ahem. Long time no see. I will sing longer tonight, so stay until the end.

## 日常對話組（28 組）

```ts
export const REINA_DAILY_CHATS_EXPANSION: LoveDailyChat[] = [
  // ---- Lv.1（客氣試探）補 l1-4 ～ l1-8 ----
  {
    id: 'reina-daily-l1-4', npcId: 'reina', level: 1,
    topicZh: '黑糖飲料的初見', topicEn: 'First sight of the brown sugar drink',
    lineJa: 'これ、沖縄の黒糖ドリンク。甘くて、少し苦い。……私の歌みたいでしょう？',
    lineZh: '這個是沖繩的黑糖飲料。甜甜的，又有一點苦。……很像我的歌吧？',
    lineEn: 'This is an Okinawan brown sugar drink. Sweet, and a little bitter. ...Like my songs, right?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '甘くて少し苦い。レイナさんの歌、そのものですね。', labelZh: '甜中帶一點苦。正是 Reina 的歌本身呢。', labelEn: 'Sweet with a hint of bitter. That is your singing itself.', replyJa: '……そ、そんな言い方、ずるいわ。……一口、あげる。', replyZh: '……這、這種說法，太狡猾了。……分你一口。', replyEn: '...T-that way of putting it is unfair. ...Here, have a sip.' },
      { id: 'reina-daily-l1-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おいしそうですね。今度飲んでみます。', labelZh: '看起來很好喝。下次我也試試。', labelEn: 'It looks tasty. I will try it next time.', replyJa: 'ええ、ぜひ。ステージの後が一番おいしいのよ。', replyZh: '嗯，一定要試。舞台結束後喝最好喝喔。', replyEn: 'Yes, do. It tastes best after the stage.' },
      { id: 'reina-daily-l1-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ただの甘い飲み物じゃないですか？', labelZh: '不就只是甜的飲料嗎？', labelEn: 'Is it not just a sweet drink?', replyJa: '……「ただの」って。あなた、言葉の選び方が下手ね。', replyZh: '……「只是」？你選詞的方式很差呢。', replyEn: '..."Just"? You are bad at choosing words.', tsukkomiZh: '玲奈把吸管咬扁了一點，別過臉去。', tsukkomiEn: 'Reina bites the straw flat a little and looks away.' },
    ],
  },
  {
    id: 'reina-daily-l1-5', npcId: 'reina', level: 1,
    topicZh: '生活日文：おつかれさま', topicEn: 'Everyday Japanese: otsukaresama',
    lineJa: 'ステージが終わったら、「おつかれさま」って言うの。頑張った人への、合言葉よ。',
    lineZh: '舞台結束後，要說「おつかれさま（辛苦了）」。那是給努力過的人的暗號喔。',
    lineEn: 'After a stage, you say "otsukaresama." It is a password for people who worked hard.',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'おつかれさま、レイナさん。今夜も最高でした。', labelZh: '辛苦了，Reina。今晚也最棒了。', labelEn: 'Otsukaresama, Reina. Tonight was the best again.', replyJa: '……あ、ありがとう。……その言葉、誰より先に聞きたかった。', replyZh: '……謝、謝謝。……那句話，我想比任何人都先聽到。', replyEn: '...Th-thank you. ...I wanted to hear those words from you first.' },
      { id: 'reina-daily-l1-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おつかれさま、ですね。覚えました。', labelZh: '「おつかれさま」，我記住了。', labelEn: 'Otsukaresama. I have learned it.', replyJa: 'ええ。今度は本番で使ってみて。', replyZh: '嗯。下次正式場合用用看。', replyEn: 'Yes. Try using it for real next time.' },
      { id: 'reina-daily-l1-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '疲れてるんですか？　顔に出てますよ。', labelZh: '你累了嗎？都寫在臉上了喔。', labelEn: 'Are you tired? It shows on your face.', replyJa: '……おつかれさまの意味、もう一回説明するわね。', replyZh: '……「おつかれさま」的意思，我再解釋一次喔。', replyEn: '...I will explain what otsukaresama means one more time.', tsukkomiZh: '玲奈揉了揉臉頰，小聲嘀咕著「出てないはず」。', tsukkomiEn: 'Reina rubs her cheeks, muttering that it should not show.' },
    ],
  },
  {
    id: 'reina-daily-l1-6', npcId: 'reina', level: 1,
    topicZh: '舞台的燈光', topicEn: 'The stage lights',
    lineJa: 'このステージの照明、星みたいでしょう。私が選んだの。……どう、似合う？',
    lineZh: '這個舞台的燈光，很像星星吧。是我選的喔。……怎麼樣，適合我嗎？',
    lineEn: 'The stage lights look like stars, do they not? I chose them. ...So, do they suit me?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '星より、レイナさんの方が光ってます。', labelZh: '比起星星，Reina 更耀眼。', labelEn: 'You shine brighter than the stars, Reina.', replyJa: 'な、なに言ってるのよ……。……でも、ありがとう。', replyZh: '你、你在說什麼啦……。……不過，謝謝。', replyEn: 'Wh-what are you saying... ...But thank you.' },
      { id: 'reina-daily-l1-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '似合ってます。きれいなステージですね。', labelZh: '很適合。是很漂亮的舞台呢。', labelEn: 'They suit you. It is a beautiful stage.', replyJa: 'ふふ、でしょう？　こだわった甲斐があったわ。', replyZh: '呵呵，對吧？堅持挑選有價值了。', replyEn: 'Hehe, right? The fuss was worth it.' },
      { id: 'reina-daily-l1-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '眩しくて、よく見えません。', labelZh: '太刺眼了，看不太清楚。', labelEn: 'It is so bright I can barely see.', replyJa: '……主役が見えない照明なんて、失敗ね。', replyZh: '……看不見主角的燈光，算是失敗呢。', replyEn: '...Lights that hide the star are a failure, then.', tsukkomiZh: '玲奈瞇起眼，默默把燈光調暗了一格。', tsukkomiEn: 'Reina squints and quietly dims the lights one notch.' },
    ],
  },
  {
    id: 'reina-daily-l1-7', npcId: 'reina', level: 1,
    topicZh: '徽章收藏', topicEn: 'Her badge collection',
    lineJa: '見て、このバッジ。ギターの形なの。集めてるのよ、クールなやつだけ。',
    lineZh: '看這個徽章。是吉他的形狀喔。我在收集，只收酷的那種。',
    lineEn: 'Look at this badge. It is shaped like a guitar. I collect them — only the cool ones.',
    emotion: 'surprise',
    options: [
      { id: 'reina-daily-l1-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レイナさんにぴったりです。かっこいい。', labelZh: '和 Reina 超級搭。很帥氣。', labelEn: 'It is perfect for you, Reina. So cool.', replyJa: 'か、かっこいいって……。……ふふ、悪くない響きね。', replyZh: '帥、帥氣什麼的……。……呵呵，不壞的響聲呢。', replyEn: 'C-cool, you say... ...Hehe, that does not sound bad.' },
      { id: 'reina-daily-l1-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '何個くらい持ってるんですか？', labelZh: '你大概有幾個了？', labelEn: 'How many do you have?', replyJa: '数えたことないわ。好きなものは、数えない主義なの。', replyZh: '沒數過。喜歡的東西，我不數的。', replyEn: 'I never counted. I do not count the things I love.' },
      { id: 'reina-daily-l1-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'バッジって、子供のものじゃないですか？', labelZh: '徽章不是小孩子的東西嗎？', labelEn: 'Are badges not for kids?', replyJa: '……大人になっても、好きなものは好きなの。', replyZh: '……就算長大，喜歡的東西還是喜歡。', replyEn: '...Even as an adult, I like what I like.', tsukkomiZh: '玲奈把徽章收進口袋，動作比平常小心。', tsukkomiEn: 'Reina pockets the badge more carefully than usual.' },
    ],
  },
  {
    id: 'reina-daily-l1-8', npcId: 'reina', level: 1,
    topicZh: '生活日文：すごい', topicEn: 'Everyday Japanese: sugoi',
    lineJa: '「すごい」は便利よ。感動したときも、驚いたときも使える。……試しに、私に言ってみて？',
    lineZh: '「すごい（好厲害）」很方便喔。感動的時候、驚訝的時候都能用。……試著對我說說看？',
    lineEn: '"Sugoi" is handy. For when you are moved, or surprised. ...Try saying it to me?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l1-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'すごいです、レイナさん。歌も、生き方も。', labelZh: '好厲害，Reina。歌也好，活法也好。', labelEn: 'Sugoi, Reina. Your songs, and the way you live.', replyJa: 'い、生き方まで……。……あなた、たまに直球すぎるわ。', replyZh: '連、連活法都……。……你偶爾太直球了啦。', replyEn: 'E-even the way I live... ...You throw straight pitches sometimes.' },
      { id: 'reina-daily-l1-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'すごい。……こうですか？', labelZh: 'すごい。……這樣嗎？', labelEn: 'Sugoi. ...Like that?', replyJa: 'ええ、発音もばっちりよ。', replyZh: '嗯，發音也很完美喔。', replyEn: 'Yes, pronunciation perfect too.' },
      { id: 'reina-daily-l1-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'すごい……って、普通の言葉ですよね。', labelZh: 'すごい……不就是普通的詞嗎。', labelEn: 'Sugoi... is just an ordinary word, right?', replyJa: '……普通の言葉を、心を込めて言うのが大事なのよ。', replyZh: '……把普通的詞用心說出來，才重要喔。', replyEn: '...Saying ordinary words with heart is what matters.', tsukkomiZh: '玲奈輕輕敲了敲麥克風，像在敲你的額頭。', tsukkomiEn: 'Reina taps the microphone lightly, as if tapping your forehead.' },
    ],
  },
  // ---- Lv.2（熟悉）補 l2-4 ～ l2-8 ----
  {
    id: 'reina-daily-l2-4', npcId: 'reina', level: 2,
    topicZh: '海風與頭髮', topicEn: 'Sea breeze and her hair',
    lineJa: '海風で髪が乱れるの。……{playerName}、今の私、変じゃない？',
    lineZh: '海風把頭髮吹亂了。……{playerName}，現在的我，不奇怪嗎？',
    lineEn: 'The sea breeze messes up my hair. ...{playerName}, do I look strange right now?',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l2-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '乱れてる方が、自然で好きです。', labelZh: '亂亂的反而自然，我喜歡。', labelEn: 'Messy looks natural. I like it.', replyJa: 'す、好きって……髪の話よね？　……もう、ドキッとしたじゃない。', replyZh: '喜、喜歡什麼的……是說頭髮吧？……真是的，害我心跳了一下。', replyEn: 'L-like... you mean the hair, right? ...You made my heart skip.' },
      { id: 'reina-daily-l2-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '変じゃないですよ。海らしいです。', labelZh: '不奇怪喔。很有海邊的感覺。', labelEn: 'Not strange. It feels like the seaside.', replyJa: 'ふふ、海らしい、か。いい言い方ね。', replyZh: '呵呵，海邊的感覺啊。好說法呢。', replyEn: 'Hehe, seaside-like. Nice way to put it.' },
      { id: 'reina-daily-l2-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '少し鳥の巣みたいですね。', labelZh: '有點像鳥巢呢。', labelEn: 'It looks a bit like a bird nest.', replyJa: '……鳥の巣。……歌姫の髪を、鳥の巣。', replyZh: '……鳥巢。……把歌姬的頭髮，說成鳥巢。', replyEn: '...A bird nest. ...The diva hair, a bird nest.', tsukkomiZh: '玲奈默默把頭髮紮起來，半天沒看你。', tsukkomiEn: 'Reina silently ties her hair up and avoids your eyes for a while.' },
    ],
  },
  {
    id: 'reina-daily-l2-5', npcId: 'reina', level: 2,
    topicZh: '生活日文：もう少し', topicEn: 'Everyday Japanese: mou sukoshi',
    lineJa: '「もう少し」って、魔法みたいな言葉ね。もう少しだけ、ここにいて。……なんてね。',
    lineZh: '「もう少し（再一下下）」像魔法一樣的詞呢。再陪我一下下。……開玩笑的。',
    lineEn: '"Mou sukoshi" is like a magic phrase. Stay here just a little longer. ...Just kidding.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l2-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もう少しどころか、ずっといます。', labelZh: '何止一下下，我會一直都在。', labelEn: 'Not just a little longer — I will stay.', replyJa: 'ず、ずっとって……。……その言葉、覚えておくからね。', replyZh: '一、一直什麼的……。……那句話，我會記住的喔。', replyEn: 'S-stay... ...I will remember those words.' },
      { id: 'reina-daily-l2-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'もう少し、ですね。いいですよ。', labelZh: '再一下下，對吧。可以喔。', labelEn: 'A little longer, right? Sure.', replyJa: 'ありがとう。じゃあ、もう一曲だけ。', replyZh: '謝謝。那就再一首就好。', replyEn: 'Thank you. Then just one more song.' },
      { id: 'reina-daily-l2-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'もう少しって、具体的に何分ですか？', labelZh: '再一下下，具體是幾分鐘？', labelEn: 'A little longer — exactly how many minutes?', replyJa: '……ロマンがないわね、あなた。', replyZh: '……你真沒浪漫呢。', replyEn: '...You have no romance in you.', tsukkomiZh: '玲奈看著手錶，嘆了口氣：「三分でいいわよ。」', tsukkomiEn: 'Reina glances at her watch and sighs: "Three minutes, fine."' },
    ],
  },
  {
    id: 'reina-daily-l2-6', npcId: 'reina', level: 2,
    topicZh: '練習的錄音', topicEn: 'Her practice recordings',
    lineJa: '練習の録音、聞き返すの。自分の声って、最初は恥ずかしいのよ。……{playerName}は、どう思う？',
    lineZh: '我會重聽練習的錄音。自己的聲音，一開始很害羞喔。……{playerName} 你覺得呢？',
    lineEn: 'I listen back to practice recordings. Your own voice is embarrassing at first. ...What do you think, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l2-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レイナさんの声は、録音でも心に届きます。', labelZh: 'Reina 的聲音，就算錄音也能傳到心裡。', labelEn: 'Your voice reaches the heart even in a recording, Reina.', replyJa: 'こ、心に届くって……。……録音、送ってあげようかしら。', replyZh: '傳、傳到心裡什麼的……。……錄音，要不要傳給你呢。', replyEn: 'R-reaches the heart... ...Maybe I will send you the recording.' },
      { id: 'reina-daily-l2-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '聞き返すのは、上達の近道ですよね。', labelZh: '重聽是進步的捷徑呢。', labelEn: 'Listening back is a shortcut to improving, right?', replyJa: 'ええ。耳が育てば、歌も育つの。', replyZh: '嗯。耳朵成長了，歌也會成長。', replyEn: 'Yes. When the ear grows, the song grows.' },
      { id: 'reina-daily-l2-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '録音だと、少し下手に聞こえますよね。', labelZh: '錄音的話，聽起來有點唱得不好呢。', labelEn: 'In recordings, it sounds a bit off, right?', replyJa: '……下手、ね。……正直すぎるのも、考えものよ。', replyZh: '……唱得不好啊。……太誠實也是問題喔。', replyEn: '...Off, huh. ...Being too honest is a problem too.', tsukkomiZh: '玲奈把錄音檔的音量默默調小了。', tsukkomiEn: 'Reina quietly turns the recording volume down.' },
    ],
  },
  {
    id: 'reina-daily-l2-7', npcId: 'reina', level: 2,
    topicZh: '休息日的去處', topicEn: 'Where she goes on days off',
    lineJa: '休みの日は、海沿いを歩くの。歌のネタ探し。……今度、付き合う？',
    lineZh: '休息日我會沿著海邊走。找歌的靈感。……下次，要陪我嗎？',
    lineEn: 'On days off I walk along the sea, hunting for song ideas. ...Want to join me next time?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l2-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ぜひ。レイナさんの歌が生まれる瞬間、見たいです。', labelZh: '一定要。想看 Reina 的歌誕生的瞬間。', labelEn: 'Absolutely. I want to see the moment your songs are born.', replyJa: 'う、生まれる瞬間って……。……じゃあ、黒糖ドリンクは奢るわ。', replyZh: '誕、誕生的瞬間什麼的……。……那黑糖飲料我請客。', replyEn: 'T-the moment they are born... ...Then the brown sugar drink is on me.' },
      { id: 'reina-daily-l2-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですね。歩きやすい靴で行きます。', labelZh: '好啊。我穿好走的鞋去。', labelEn: 'Sounds good. I will wear comfortable shoes.', replyJa: 'ふふ、準備がいいわね。頼もしい。', replyZh: '呵呵，準備真周到。很可靠。', replyEn: 'Hehe, well prepared. Reliable.' },
      { id: 'reina-daily-l2-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '歩くのは疲れるので、車でどうですか？', labelZh: '走路很累，開車如何？', labelEn: 'Walking is tiring — how about driving?', replyJa: '……歩くから、歌が生まれるのよ。', replyZh: '……因為走路，歌才會誕生喔。', replyEn: '...Songs are born because we walk.', tsukkomiZh: '玲奈踢了踢小石子，像在踢你的藉口。', tsukkomiEn: 'Reina kicks a pebble, as if kicking your excuse.' },
    ],
  },
  {
    id: 'reina-daily-l2-8', npcId: 'reina', level: 2,
    topicZh: '生活日文：がんばって', topicEn: 'Everyday Japanese: ganbatte',
    lineJa: '「がんばって」は応援の言葉。でも、頑張りすぎてる人には「無理しないで」よ。使い分け、できる？',
    lineZh: '「がんばって（加油）」是應援的話。但對太拚的人，要說「無理しないで（別勉強）」喔。會分場合用嗎？',
    lineEn: '"Ganbatte" cheers someone on. But for someone pushing too hard, say "muri shinaide." Can you tell them apart?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l2-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レイナさんには、無理しないで。私がそばで見てますから。', labelZh: '對 Reina 要說別勉強。因為我會在旁邊看著。', labelEn: 'For you, Reina: muri shinaide. I will be watching beside you.', replyJa: 'そ、そばでって……。……じゃあ、無理しないで済みそうね。', replyZh: '在、在旁邊什麼的……。……那我好像可以不用勉強了呢。', replyEn: 'B-beside me... ...Then maybe I will not have to push myself.' },
      { id: 'reina-daily-l2-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'がんばってと無理しないで、覚えました。', labelZh: '「がんばって」和「無理しないで」，我記住了。', labelEn: 'Ganbatte and muri shinaide — learned.', replyJa: 'ええ、その調子。言葉は気持ちで選ぶのよ。', replyZh: '嗯，就是這樣。詞要用心意來選喔。', replyEn: 'Yes, keep it up. Words are chosen with feeling.' },
      { id: 'reina-daily-l2-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'とりあえず、がんばって！　ですね。', labelZh: '總之先說加油！對吧。', labelEn: 'For now, ganbatte! Right?', replyJa: '……今の私には、逆効果よ。', replyZh: '……對現在的我來說，是反效果喔。', replyEn: '...For me right now, that backfires.', tsukkomiZh: '玲奈把黑糖飲料一口喝完，像在補充力氣。', tsukkomiEn: 'Reina drains her brown sugar drink as if refueling.' },
    ],
  },
  // ---- Lv.3（開始在意）l3-1 ～ l3-6 ----
  {
    id: 'reina-daily-l3-1', npcId: 'reina', level: 3,
    topicZh: '為誰寫的歌', topicEn: 'Who the song is for',
    lineJa: '新曲、誰のために書いたと思う？　……ヒントは、最近よく来る人。',
    lineZh: '新歌，你覺得是為誰寫的？……提示是，最近常來的人。',
    lineEn: 'Who do you think the new song was written for? ...Hint: someone who comes here often lately.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l3-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '……私、ですか？　だったら、泣いてしまいます。', labelZh: '……是我嗎？如果是的話，我會哭出來。', labelEn: '...Is it me? If so, I might cry.', replyJa: 'な、泣かないでよ……。……うん、あなたよ、{playerName}。', replyZh: '別、別哭啦……。……嗯，是你喔，{playerName}。', replyEn: 'D-do not cry... ...Yes, it is you, {playerName}.' },
      { id: 'reina-daily-l3-1-b', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'へぇ、そうなんだ。すごいね。', labelZh: 'へぇ，這樣啊。好厲害。', labelEn: 'Heh, is that so. Amazing.', replyJa: '……興味、ないのね。', replyZh: '……你沒興趣呢。', replyEn: '...You are not interested, are you.', tsukkomiZh: '玲奈的眼神暗了下來，歌詞紙被輕輕放回了譜架。', tsukkomiEn: 'Reina\'s eyes dim as she sets the lyric sheet back on the stand.' },
      { id: 'reina-daily-l3-1-c', kind: 'blunder', delta: -15, emotion: 'sad', labelJa: '教えて教えて！　誰にも言わないから！', labelZh: '告訴我嘛告訴我嘛！我不會跟其他人講的！', labelEn: 'Tell me, tell me! I will not tell anyone!', replyJa: '……そういうの、一番嫌い。', replyZh: '……我最討厭這種八卦的態度了。', replyEn: '...That gossiping attitude is what I hate most.', tsukkomiZh: '玲奈把新歌的歌詞紙折起來，收進了口袋深處，轉身不再看你。', tsukkomiEn: 'Reina folds the lyric sheet, tucks it deep into her pocket, and turns away.' },
    ],
  },
  {
    id: 'reina-daily-l3-2', npcId: 'reina', level: 3,
    topicZh: '生活日文：気になる', topicEn: 'Everyday Japanese: ki ni naru',
    lineJa: '「気になる」って、いい言葉ね。気になる人がいると、歌詞が勝手に浮かぶの。',
    lineZh: '「気になる（在意）」是很好的詞呢。有在意的人時，歌詞會自己浮現。',
    lineEn: '"Ki ni naru" is a lovely phrase. When someone is on your mind, lyrics float up on their own.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l3-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私も、レイナさんが気になります。ずっと。', labelZh: '我也一直在意 Reina。一直都是。', labelEn: 'You are on my mind too, Reina. Always.', replyJa: 'ず、ずっとって……。……じゃあ、お互い様ね。', replyZh: '一、一直什麼的……。……那我們彼此彼此呢。', replyEn: 'A-always... ...Then we are even.' },
      { id: 'reina-daily-l3-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '気になる、覚えました。使ってみます。', labelZh: '「気になる」，我記住了。會試著用。', labelEn: 'Ki ni naru — learned. I will try using it.', replyJa: 'ええ。でも、使う相手は選んでね。', replyZh: '嗯。不過，使用對象要慎選喔。', replyEn: 'Yes. But choose who you say it to carefully.' },
      { id: 'reina-daily-l3-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '気になるって、病気のことですか？', labelZh: '「気になる」是說生病的事嗎？', labelEn: 'Does ki ni naru mean being sick?', replyJa: '……ロマンの欠片もないわね。', replyZh: '……一點浪漫都沒有呢。', replyEn: '...Not a shred of romance.', tsukkomiZh: '玲奈扶著額頭，小聲說：「教え直しね。」', tsukkomiEn: 'Reina holds her forehead: "Lesson restart, then."' },
    ],
  },
  {
    id: 'reina-daily-l3-3', npcId: 'reina', level: 3,
    topicZh: '黑糖飲料', topicEn: 'Brown sugar drink',
    lineJa: '沖繩の黒糖ドリンク、飲む？　甘いけど、嫌いじゃない。',
    lineZh: '沖繩的黑糖飲料，要喝嗎？雖然甜，但我不討厭。',
    lineEn: 'Want some Okinawan brown sugar drink? It is sweet, but I do not dislike it.',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l3-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '玲奈さんが好きなものは、僕も飲んでみたいです。', labelZh: '玲奈喜歡的東西，我也想喝喝看。', labelEn: 'If it is something you like, Reina, I want to try it too.', replyJa: '……じゃあ、半分こ。特別よ。', replyZh: '……那就一人一半。特別的喔。', replyEn: '...Then we share half and half. It is special.' },
      { id: 'reina-daily-l3-3-b', kind: 'normal', delta: 5, emotion: 'surprise', labelJa: '台湾には黒糖タピオカミルクティーがあるんです。飲んだことありますか？　おすすめですよ。', labelZh: '台灣有黑糖珍珠奶茶，有喝過嗎？推薦給你。', labelEn: 'Taiwan has brown sugar bubble milk tea. Have you tried it? I recommend it.', replyJa: '黒糖タピオカ……？　気になるわ。今度、連れて行って？', replyZh: '黑糖珍珠……？好在意。下次帶我去喝？', replyEn: 'Brown sugar bubbles...? Now I am curious. Take me sometime?' },
      { id: 'reina-daily-l3-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ごめんなさい、甘いものは苦手なんです。', labelZh: '抱歉，我對甜食很不拿手。', labelEn: 'Sorry, I am not good with sweet things.', replyJa: '……そう。じゃあ、無理しなくていいわ。……一人で飲む。', replyZh: '……這樣啊。那不用勉強。……我一個人喝。', replyEn: '...I see. Then do not force yourself. ...I will drink it alone.', tsukkomiZh: '玲奈抱著黑糖飲料轉過身，吸管咬得比平常更扁。', tsukkomiEn: 'Reina turns away hugging her brown sugar drink, straw bitten flatter than usual.' },
    ],
  },
  {
    id: 'reina-daily-l3-4', npcId: 'reina', level: 3,
    topicZh: '觀眾少的時候', topicEn: 'When the audience is small',
    lineJa: '観客が少ない夜は、少し寂しいの。……でも、あなたがいれば話は別よ。',
    lineZh: '觀眾少的夜晚，有點寂寞。……不過，你在的話就另當別論了。',
    lineEn: 'Nights with a small audience feel a little lonely. ...But if you are here, that changes everything.',
    emotion: 'sad',
    options: [
      { id: 'reina-daily-l3-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '少ない夜ほど、私が大きな拍手をします。', labelZh: '觀眾越少的夜晚，我的掌聲越大。', labelEn: 'The smaller the crowd, the louder I will clap.', replyJa: '……ふふ、頼もしいわね。じゃあ今夜は、あなたのためのステージよ。', replyZh: '……呵呵，真可靠。那今晚就是為你的舞台了。', replyEn: '...Hehe, reliable. Then tonight is a stage for you.' },
      { id: 'reina-daily-l3-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '少ない分、一人ひとりに届きますよね。', labelZh: '人少的話，反而能傳到每個人心裡呢。', labelEn: 'With fewer people, it reaches each person more, right?', replyJa: 'ええ。そう思うと、寂しくないわ。', replyZh: '嗯。這麼想，就不寂寞了。', replyEn: 'Yes. Thinking that way, it is not lonely.' },
      { id: 'reina-daily-l3-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '少ないなら、早く終わらせましょう。', labelZh: '人少的話，早點結束吧。', labelEn: 'If it is small, let us finish early.', replyJa: '……あなた一人のために歌う気、なくなりそう。', replyZh: '……想只為你唱的念頭，快消失了。', replyEn: '...My urge to sing just for you is fading.', tsukkomiZh: '玲奈看著空蕩蕩的座位，輕輕嘆氣。', tsukkomiEn: 'Reina looks at the empty seats and sighs softly.' },
    ],
  },
  {
    id: 'reina-daily-l3-5', npcId: 'reina', level: 3,
    topicZh: '生活日文：〜みたい', topicEn: 'Everyday Japanese: mitai',
    lineJa: '「〜みたい」は、例える言葉。星みたい、夢みたい。……{playerName}は、私を何に例える？',
    lineZh: '「〜みたい（像……一樣）」是比喻的詞。像星星一樣、像夢一樣。……{playerName} 你會把我比喻成什麼？',
    lineEn: '"Mitai" is for comparisons. Like a star, like a dream. ...What would you compare me to, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l3-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '夜の海みたいです。静かで、深くて、離れられない。', labelZh: '像夜晚的海一樣。安靜、深邃，讓人離不開。', labelEn: 'Like the sea at night. Quiet, deep, impossible to leave.', replyJa: 'は、離れられないって……。……詩人みたいなこと言うわね。', replyZh: '離、離不開什麼的……。……你說話像詩人一樣呢。', replyEn: 'I-impossible to leave... ...You talk like a poet.' },
      { id: 'reina-daily-l3-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '星みたいです。ステージで光ってます。', labelZh: '像星星一樣。在舞台上發光。', labelEn: 'Like a star. You shine on stage.', replyJa: 'ふふ、ありがとう。星みたい、覚えたわね。', replyZh: '呵呵，謝謝。「像星星一樣」，你記住了呢。', replyEn: 'Hehe, thank you. You learned mitai.' },
      { id: 'reina-daily-l3-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '黒糖ドリンクみたいです。甘いので。', labelZh: '像黑糖飲料一樣。因為很甜。', labelEn: 'Like a brown sugar drink. Because sweet.', replyJa: '……飲み物に例えられたの、初めてよ。', replyZh: '……被比喻成飲料，還是第一次。', replyEn: '...First time I have been compared to a drink.', tsukkomiZh: '玲奈低頭看著自己的飲料，表情微妙。', tsukkomiEn: 'Reina looks down at her drink with a complicated expression.' },
    ],
  },
  {
    id: 'reina-daily-l3-6', npcId: 'reina', level: 3,
    topicZh: '送你一個徽章', topicEn: 'A badge for you',
    lineJa: 'このバッジ、あげる。星の形。……私のステージを、思い出してほしくて。',
    lineZh: '這個徽章，送你。星星的形狀。……希望你想起我的舞台。',
    lineEn: 'This badge is for you. Star-shaped. ...I want you to remember my stage.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l3-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '毎日つけます。レイナさんの星、大切にします。', labelZh: '我每天都會戴。Reina 的星星，我會珍惜。', labelEn: 'I will wear it every day. I will treasure your star, Reina.', replyJa: 'ま、毎日って……。……じゃあ、私も毎日見ちゃうじゃない。', replyZh: '每、每天什麼的……。……那我不就每天都會看到了嗎。', replyEn: 'E-every day... ...Then I will end up seeing it every day too.' },
      { id: 'reina-daily-l3-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。大切にします。', labelZh: '謝謝你。我會珍惜的。', labelEn: 'Thank you. I will treasure it.', replyJa: 'ええ。なくしたら、怒るわよ。', replyZh: '嗯。弄丟的話，我會生氣喔。', replyEn: 'Yes. Lose it and I will be angry.' },
      { id: 'reina-daily-l3-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'バッジは、あまりつけないんです。', labelZh: '徽章我不太戴的。', labelEn: 'I do not really wear badges.', replyJa: '……そう。じゃあ、引き出しの奥で眠らせて。', replyZh: '……這樣啊。那就讓它在抽屜深處睡覺吧。', replyEn: '...I see. Then let it sleep in the back of a drawer.', tsukkomiZh: '玲奈別開視線，手指無意識地摸著自己的徽章。', tsukkomiEn: 'Reina looks away, fingers unconsciously touching her own badge.' },
    ],
  },
  // ---- Lv.4（親近依賴）l4-1 ～ l4-6 ----
  {
    id: 'reina-daily-l4-1', npcId: 'reina', level: 4,
    topicZh: '睡不著的夜晚', topicEn: 'A sleepless night',
    lineJa: '眠れない夜は、あなたの声を思い出すの。……変かしら。',
    lineZh: '睡不著的夜晚，我會想起你的聲音。……很奇怪嗎？',
    lineEn: 'On sleepless nights, I remember your voice. ...Is that strange?',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l4-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '変じゃないです。今度、子守歌を歌います。', labelZh: '不奇怪。下次我唱搖籃曲給你聽。', labelEn: 'Not strange. Next time I will sing you a lullaby.', replyJa: 'こ、子守歌って……。……じゃあ、眠れない夜に電話するわ。', replyZh: '搖、搖籃曲什麼的……。……那睡不著的夜晚我打給你喔。', replyEn: 'A-a lullaby... ...Then I will call on sleepless nights.' },
      { id: 'reina-daily-l4-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '私も、レイナさんの歌を思い出します。', labelZh: '我也會想起 Reina 的歌。', labelEn: 'I remember your songs too, Reina.', replyJa: 'ふふ、お互い様ね。', replyZh: '呵呵，彼此彼此呢。', replyEn: 'Hehe, we are even.' },
      { id: 'reina-daily-l4-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '睡眠薬の方が効くと思います。', labelZh: '我覺得安眠藥比較有效。', labelEn: 'Sleeping pills would work better, I think.', replyJa: '……そういう話じゃないのよ。', replyZh: '……不是在說那種事啦。', replyEn: '...That is not what I meant.', tsukkomiZh: '玲奈把臉埋進圍巾裡，聲音悶悶的。', tsukkomiEn: 'Reina buries her face in her scarf, voice muffled.' },
    ],
  },
  {
    id: 'reina-daily-l4-2', npcId: 'reina', level: 4,
    topicZh: '生活日文：そばにいる', topicEn: 'Everyday Japanese: soba ni iru',
    lineJa: '「そばにいる」は、近くにいるって意味。……{playerName}、私のそばにいてくれる？',
    lineZh: '「そばにいる（在身邊）」是待在附近的意思。……{playerName}，你願意待在我身邊嗎？',
    lineEn: '"Soba ni iru" means staying close. ...{playerName}, will you stay by my side?',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l4-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'そばにいます。ステージでも、日常でも。', labelZh: '我會在你身邊。舞台上也好，日常也好。', labelEn: 'I will stay by your side. On stage and in everyday life.', replyJa: 'に、日常でもって……。……あなた、本気で言ってる？', replyZh: '日、日常也好什麼的……。……你是認真的嗎？', replyEn: 'E-everyday life too... ...Are you serious?' },
      { id: 'reina-daily-l4-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'そばにいますよ。今みたいに。', labelZh: '我會在身邊喔。就像現在這樣。', labelEn: 'I will stay close. Like right now.', replyJa: '……うん、今みたいに。それがいい。', replyZh: '……嗯，像現在這樣。那樣最好。', replyEn: '...Yes, like right now. That is best.' },
      { id: 'reina-daily-l4-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そばって、蕎麦のことですか？', labelZh: 'そば是蕎麥麵的意思嗎？', labelEn: 'Does soba mean buckwheat noodles?', replyJa: '……今、真剣な話してたのに。', replyZh: '……我剛剛在說認真的事耶。', replyEn: '...I was being serious just now.', tsukkomiZh: '玲奈的肩膀垮下來，黑糖飲料都忘了喝。', tsukkomiEn: 'Reina shoulders slump; she even forgets her drink.' },
    ],
  },
  {
    id: 'reina-daily-l4-3', npcId: 'reina', level: 4,
    topicZh: '靠著休息一下', topicEn: 'Leaning on you to rest',
    lineJa: '少しだけ、肩を貸して。……歌いすぎて、疲れたの。あなた限定よ。',
    lineZh: '借我靠一下肩膀。就一下下。……唱太多了，有點累。只限你喔。',
    lineEn: 'Lend me your shoulder for a bit. ...I sang too much and I am tired. Only you.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l4-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'いくらでもどうぞ。眠ってもいいですよ。', labelZh: '多久都可以。睡著也沒關係喔。', labelEn: 'As long as you like. You can even fall asleep.', replyJa: 'ね、眠ったら……起こしてね。……でも、もう少しだけ。', replyZh: '睡、睡著的話……要叫醒我喔。……不過，再一下下就好。', replyEn: 'I-if I fall asleep... wake me. ...But just a little longer.' },
      { id: 'reina-daily-l4-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'どうぞ。ゆっくり休んでください。', labelZh: '請靠。慢慢休息吧。', labelEn: 'Go ahead. Rest well.', replyJa: '……ありがとう。落ち着くわ。', replyZh: '……謝謝。很安心。', replyEn: '...Thank you. This is calming.' },
      { id: 'reina-daily-l4-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '肩こりですか？　マッサージ店が近くにありますよ。', labelZh: '肩膀痠嗎？附近有按摩店喔。', labelEn: 'Stiff shoulders? There is a massage place nearby.', replyJa: '……そういう意味じゃないのに。', replyZh: '……明明不是那個意思。', replyEn: '...That is not what I meant.', tsukkomiZh: '玲奈自己靠上椅背，假裝剛才沒說過。', tsukkomiEn: 'Reina leans on the chair instead, pretending she never asked.' },
    ],
  },
  {
    id: 'reina-daily-l4-4', npcId: 'reina', level: 4,
    topicZh: '只唱給你聽的新歌', topicEn: 'A new song only for you',
    lineJa: '未完成の新曲、あなただけに聞かせる。……笑わないでね。',
    lineZh: '未完成的新歌，只唱給你聽。……不要笑喔。',
    lineEn: 'An unfinished new song, only for you. ...Do not laugh, okay?',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l4-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '笑うわけないです。世界で一番の特等席ですね。', labelZh: '怎麼可能笑。這是世界上最好的特等席呢。', labelEn: 'Never. This is the best seat in the world.', replyJa: 'と、特等席って……。……じゃあ、心を込めて歌うわ。', replyZh: '特、特等席什麼的……。……那我用心唱喔。', replyEn: 'B-best seat... ...Then I will sing with all my heart.' },
      { id: 'reina-daily-l4-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '楽しみです。聞かせてください。', labelZh: '很期待。請唱給我聽。', labelEn: 'I look forward to it. Please sing.', replyJa: 'うん。……少し、緊張するわね。', replyZh: '嗯。……有點緊張呢。', replyEn: 'Okay. ...I am a little nervous.' },
      { id: 'reina-daily-l4-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '未完成なら、完成してからでいいです。', labelZh: '未完成的話，完成後再聽就好。', labelEn: 'If it is unfinished, after it is done is fine.', replyJa: '……今聞いてほしかったのに。', replyZh: '……明明想現在就讓你聽的。', replyEn: '...I wanted you to hear it now.', tsukkomiZh: '玲奈把吉他放下，歌詞紙在手裡捏皺了。', tsukkomiEn: 'Reina sets the guitar down, lyric sheet crumpling in her hand.' },
    ],
  },
  {
    id: 'reina-daily-l4-5', npcId: 'reina', level: 4,
    topicZh: '生活日文：約束', topicEn: 'Everyday Japanese: yakusoku',
    lineJa: '「約束」は重い言葉よ。……{playerName}、来週も来るって、約束できる？',
    lineZh: '「約束（約定）」是很重的詞喔。……{playerName}，下週也會來，你能約定嗎？',
    lineEn: '"Yakusoku" is a heavy word. ...{playerName}, can you promise to come next week too?',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l4-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '約束します。来週も、再来週も。', labelZh: '我約定。下週也好，下下週也好。', labelEn: 'I promise. Next week, and the week after.', replyJa: 'さ、再来週まで……。……じゃあ、私も新曲を完成させる約束する。', replyZh: '連、連下下週都……。……那我也約定把新歌完成。', replyEn: 'E-even the week after... ...Then I promise to finish the new song.' },
      { id: 'reina-daily-l4-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '約束します。来週、来ます。', labelZh: '我約定。下週我會來。', labelEn: 'I promise. I will come next week.', replyJa: 'うん、信じるわ。待ってる。', replyZh: '嗯，我相信。等你。', replyEn: 'Okay, I believe you. I will wait.' },
      { id: 'reina-daily-l4-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '約束は、守れないと困るので……。', labelZh: '約定如果守不住會很困擾，所以……。', labelEn: 'Promises are trouble if I cannot keep them...', replyJa: '……正直ね。でも、少し寂しい。', replyZh: '……真誠實。不過，有點寂寞。', replyEn: '...Honest. But a little lonely.', tsukkomiZh: '玲奈看著日曆，沒有把下週圈起來。', tsukkomiEn: 'Reina looks at the calendar and does not circle next week.' },
    ],
  },
  {
    id: 'reina-daily-l4-6', npcId: 'reina', level: 4,
    topicZh: '害怕被遺忘', topicEn: 'Fear of being forgotten',
    lineJa: 'いつか、私の歌を忘れる日が来るのかしら。……{playerName}は、どう？',
    lineZh: '總有一天，會有忘記我的歌的日子嗎。……{playerName} 你呢？',
    lineEn: 'Will a day come when you forget my songs? ...What about you, {playerName}?',
    emotion: 'sad',
    options: [
      { id: 'reina-daily-l4-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '忘れません。歌も、レイナさんも。', labelZh: '不會忘。歌也好，Reina 也好。', labelEn: 'I will not forget. Not the songs, not you.', replyJa: '……ずるい。泣きそうになるじゃない。……ありがとう。', replyZh: '……狡猾。害我快哭了。……謝謝。', replyEn: '...Unfair. You are making me tear up. ...Thank you.' },
      { id: 'reina-daily-l4-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '忘れたくないから、また聞きに来ます。', labelZh: '因為不想忘，所以會再來聽。', labelEn: 'Because I do not want to forget, I will come listen again.', replyJa: 'ふふ、それが一番嬉しい答えね。', replyZh: '呵呵，那是最讓人開心的答案呢。', replyEn: 'Hehe, that is the happiest answer.' },
      { id: 'reina-daily-l4-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '人はいつか忘れるものですよ。', labelZh: '人總有一天會忘記的。', labelEn: 'People forget eventually.', replyJa: '……分かってる。でも、今は言わないでほしかった。', replyZh: '……我知道。不過，現在不想聽你說。', replyEn: '...I know. But I did not want to hear it now.', tsukkomiZh: '玲奈望著夜海，很久沒有說話。', tsukkomiEn: 'Reina gazes at the night sea, silent for a long while.' },
    ],
  },
  // ---- Lv.5（告白前夜的親密）l5-1 ～ l5-6 ----
  {
    id: 'reina-daily-l5-1', npcId: 'reina', level: 5,
    topicZh: '告白前夜的彩排', topicEn: 'Rehearsal on the eve of confession',
    lineJa: '明日、大事なステージがあるの。……聞きに来てくれる？　あなたにだけ、伝えたいことがあるの。',
    lineZh: '明天，有重要的舞台。……你會來聽嗎？有只想傳達給你的事。',
    lineEn: 'Tomorrow there is an important stage. ...Will you come listen? There is something I want to tell only you.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l5-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '行きます。最前列で、最後まで。', labelZh: '我會去。在最前排，到最後。', labelEn: 'I will go. Front row, until the end.', replyJa: '……うん。じゃあ明日、私の本気を聞いて。', replyZh: '……嗯。那明天，聽我的真心吧。', replyEn: '...Okay. Then tomorrow, hear my true feelings.' },
      { id: 'reina-daily-l5-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'もちろん行きます。楽しみです。', labelZh: '當然去。很期待。', labelEn: 'Of course I will go. I look forward to it.', replyJa: 'ありがとう。……少し、勇気が出た。', replyZh: '謝謝。……稍微有勇氣了。', replyEn: 'Thank you. ...I feel a little braver.' },
      { id: 'reina-daily-l5-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '明日は忙しいかもしれません。', labelZh: '明天可能很忙。', labelEn: 'Tomorrow might be busy for me.', replyJa: '……そう。……じゃあ、歌は海に歌うわ。', replyZh: '……這樣啊。……那歌就唱給海聽吧。', replyEn: '...I see. ...Then I will sing to the sea.', tsukkomiZh: '玲奈握緊麥克風，指節都泛白了。', tsukkomiEn: 'Reina grips the microphone until her knuckles whiten.' },
    ],
  },
  {
    id: 'reina-daily-l5-2', npcId: 'reina', level: 5,
    topicZh: '生活日文：大好き', topicEn: 'Everyday Japanese: daisuki',
    lineJa: '「大好き」は、好きの最上級。……私がこの言葉を言う相手、もう決まってるの。',
    lineZh: '「大好き（最喜歡）」是喜歡的最高級。……我要對誰說這個詞，已經決定了。',
    lineEn: '"Daisuki" is the highest form of liking. ...I have already decided who I will say it to.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l5-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私も、大好きです。レイナさんのことが。', labelZh: '我也最喜歡。喜歡 Reina。', labelEn: 'Daisuki too. I love you, Reina.', replyJa: '……！　さ、先に言われた……。……ずるい、{playerName}。', replyZh: '……！被、被搶先說了……。……狡猾，{playerName}。', replyEn: '...! Y-you said it first... ...Unfair, {playerName}.' },
      { id: 'reina-daily-l5-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '大好き、いい言葉ですね。', labelZh: '「大好き」，是很好的詞呢。', labelEn: 'Daisuki is a lovely word.', replyJa: 'ええ。……いつか、ちゃんと言わせてね。', replyZh: '嗯。……總有一天，讓我好好說出來喔。', replyEn: 'Yes. ...Someday, let me say it properly.' },
      { id: 'reina-daily-l5-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大好きって、食べ物にも使いますよね。', labelZh: '「大好き」對食物也能用吧。', labelEn: 'Daisuki works for food too, right?', replyJa: '……今は、食べ物の話じゃないの。', replyZh: '……現在不是在說食物啦。', replyEn: '...This is not about food right now.', tsukkomiZh: '玲奈把黑糖飲料推遠了一點，像在抗議。', tsukkomiEn: 'Reina pushes her brown sugar drink away a little, in protest.' },
    ],
  },
  {
    id: 'reina-daily-l5-3', npcId: 'reina', level: 5,
    topicZh: '最後一首歌的歌詞', topicEn: 'Lyrics of the final song',
    lineJa: '最後の曲の歌詞、見せてあげる。……読んだら、もう戻れないわよ。',
    lineZh: '最後一首歌的歌詞，給你看。……讀了，就回不去了喔。',
    lineEn: 'I will show you the lyrics of the final song. ...Once you read them, there is no going back.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l5-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '戻りたくないです。読ませてください。', labelZh: '我不想回去。請讓我讀。', labelEn: 'I do not want to go back. Let me read.', replyJa: '……ふふ、覚悟がいいわね。……じゃあ、隣で読んで。', replyZh: '……呵呵，覺悟真好呢。……那在旁邊讀吧。', replyEn: '...Hehe, such resolve. ...Then read beside me.' },
      { id: 'reina-daily-l5-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。大切に読みます。', labelZh: '謝謝你。我會珍惜地讀。', labelEn: 'Thank you. I will read with care.', replyJa: 'うん。……感想は、明日聞かせて。', replyZh: '嗯。……感想明天告訴我。', replyEn: 'Okay. ...Tell me your thoughts tomorrow.' },
      { id: 'reina-daily-l5-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '戻れないなら、やめておきます。', labelZh: '回不去的話，那就算了。', labelEn: 'If there is no going back, I will pass.', replyJa: '……臆病ね。……でも、それもあなたか。', replyZh: '……真膽小。……不過，這也是你啊。', replyEn: '...Coward. ...But that is you too, I suppose.', tsukkomiZh: '玲奈把歌詞紙收回胸前，輕輕抱住。', tsukkomiEn: 'Reina holds the lyric sheet back against her chest.' },
    ],
  },
  {
    id: 'reina-daily-l5-4', npcId: 'reina', level: 5,
    topicZh: '明天之後', topicEn: 'After tomorrow',
    lineJa: '明日のステージが終わったら、私たち、どうなると思う？　……{playerName}の答え、聞きたい。',
    lineZh: '明天的舞台結束後，我們會變成怎樣呢？……想聽 {playerName} 的答案。',
    lineEn: 'After tomorrow stage ends, what do you think will become of us? ...I want your answer, {playerName}.',
    emotion: 'normal',
    options: [
      { id: 'reina-daily-l5-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もっと近くなると思います。ずっと一緒に。', labelZh: '我覺得會更親近。一直在一起。', labelEn: 'Closer, I think. Together, always.', replyJa: 'ず、ずっと一緒にって……。……その未来、私も欲しい。', replyZh: '一、一直在一起什麼的……。……那個未來，我也想要。', replyEn: 'T-together always... ...I want that future too.' },
      { id: 'reina-daily-l5-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '今みたいに、歌を聞きに来ます。', labelZh: '像現在這樣，來聽你唱歌。', labelEn: 'Like now, I will come hear you sing.', replyJa: '……うん。それも、悪くない未来ね。', replyZh: '……嗯。那也是不壞的未來呢。', replyEn: '...Yes. That is not a bad future either.' },
      { id: 'reina-daily-l5-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'いつも通りじゃないですか？', labelZh: '不就跟平常一樣嗎？', labelEn: 'Same as always, right?', replyJa: '……いつも通り、か。……少しだけ、期待してたのに。', replyZh: '……跟平常一樣啊。……明明稍微期待了一下。', replyEn: '...Same as always. ...And I had hoped a little.', tsukkomiZh: '玲奈望著星空，笑容淡了一點。', tsukkomiEn: 'Reina gazes at the stars, her smile fading a little.' },
    ],
  },
  {
    id: 'reina-daily-l5-5', npcId: 'reina', level: 5,
    topicZh: '生活日文：ずっと', topicEn: 'Everyday Japanese: zutto',
    lineJa: '「ずっと」は、永遠に近い言葉。ずっと歌いたい、ずっと……。続き、言える？',
    lineZh: '「ずっと（一直）」是接近永遠的詞。想一直唱、一直……。後面，你說得出來嗎？',
    lineEn: '"Zutto" is a word close to forever. I want to sing forever, forever... Can you finish it?',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l5-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ずっと一緒にいたい、ですね。私もです。', labelZh: '想一直在一起，對吧。我也是。', labelEn: 'Zutto issho ni itai. Me too.', replyJa: '……正解。……あなた、もう私の歌詞が読めるのね。', replyZh: '……正確。……你已經讀得懂我的歌詞了呢。', replyEn: '...Correct. ...You can already read my lyrics.' },
      { id: 'reina-daily-l5-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ずっと歌いたい、ですか？', labelZh: '想一直唱，是嗎？', labelEn: 'Sing forever, is that it?', replyJa: 'ふふ、半分正解。残りは明日ね。', replyZh: '呵呵，一半正確。剩下的明天喔。', replyEn: 'Hehe, half correct. The rest tomorrow.' },
      { id: 'reina-daily-l5-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ずっとって、重くないですか？', labelZh: '「一直」不會太沉重嗎？', labelEn: 'Is forever not a bit heavy?', replyJa: '……重いから、価値があるのよ。', replyZh: '……正因為沉重，才有價值喔。', replyEn: '...It has value because it is heavy.', tsukkomiZh: '玲奈輕輕彈了彈星星徽章，像在敲門。', tsukkomiEn: 'Reina flicks her star badge lightly, as if knocking.' },
    ],
  },
  {
    id: 'reina-daily-l5-6', npcId: 'reina', level: 5,
    topicZh: '星光舞台的約定', topicEn: 'Promise at the starlight stage',
    lineJa: 'ねえ、{playerName}。明日の最後の曲、手を繋いで聞いてくれる？　……私からの、お願い。',
    lineZh: '吶，{playerName}。明天的最後一首歌，能牽著手聽嗎？……這是我的請求。',
    lineEn: 'Hey, {playerName}. For tomorrow final song, will you hold my hand while you listen? ...A request from me.',
    emotion: 'blush',
    options: [
      { id: 'reina-daily-l5-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろんです。今から練習してもいいですか？', labelZh: '當然。現在開始練習可以嗎？', labelEn: 'Of course. May we practice starting now?', replyJa: 'い、今からって……。……ふふ、じゃあ、ほら。手を出して。', replyZh: '現、現在開始什麼的……。……呵呵，那，來。把手伸出來。', replyEn: 'S-starting now... ...Hehe, then here. Give me your hand.' },
      { id: 'reina-daily-l5-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですよ。明日、楽しみにしてます。', labelZh: '好喔。期待明天。', labelEn: 'Sure. I look forward to tomorrow.', replyJa: 'うん。……明日が、待ち遠しいわ。', replyZh: '嗯。……好期待明天。', replyEn: 'Yes. ...I cannot wait for tomorrow.' },
      { id: 'reina-daily-l5-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '手汗が心配です。', labelZh: '我擔心手汗。', labelEn: 'I worry about sweaty hands.', replyJa: '……ロマンのない心配ね。……でも、嫌いじゃない。', replyZh: '……沒浪漫的擔心呢。……不過，我不討厭。', replyEn: '...An unromantic worry. ...But I do not dislike it.', tsukkomiZh: '玲奈笑著把黑糖飲料塞給你：「冷やしてあげる。」', tsukkomiEn: 'Reina laughs and hands you her drink: "Let me cool them for you."' },
    ],
  },
];
```

## 統計

- 開場白：8 句（晚上 2／深夜 2／隔天回來 2／久未回來 2），每句日文＋繁中＋英文。
- 日常對話組：28 組（Lv1 5 組 l1-4～l1-8、Lv2 5 組 l2-4～l2-8、Lv3 6 組、Lv4 6 組、Lv5 6 組），每組含主台詞 1 句＋3 選項（label＋reply）＋blunder 的 tsukkomi，共 8 句內容。
- 生活日文學習點：10 組（おつかれさま、すごい、もう少し、がんばって、気になる、〜みたい、そばにいる、約束、大好き、ずっと，約每 3 組一組）。
- 總句數估計：開場白 8 句＋對話組 28×8＝224 句，合計約 232 句內容（每句皆三語齊備；若三語分開計，約 696 句）。

---

# Haru（ハル）戀愛島新增日常對話

海邊露天咖啡廳店員，咖啡圍裙，溫柔體貼、記得客人喜好。新增開場白 8 句、日常對話 28 組（Lv1 補 5 組、Lv2 補 5 組、Lv3–Lv5 各 6 組），避開既有主題：花草茶的香氣、生活日文おかわり、海邊日曬的關心、第一次的愛心拉花、生活日文甘さひかえめ、打烊後的散步邀約。

## 開場白（8 句）

### 早上

1. **日文**：おはよう、{playerName}。朝の海は気持ちいいね。いつもの席、空けてあるよ。
   **繁中**：早安，{playerName}。早晨的海邊很舒服呢。你常坐的位子，我幫你留著喔。
   **英文**：Good morning, {playerName}. The sea feels lovely this morning. I kept your usual seat free.
2. **日文**：おはよう。焼きたてのスコーン、ちょうど出たところだよ。コーヒーと一緒にどう？
   **繁中**：早安。剛烤好的司康正好出爐，要配咖啡一起來一份嗎？
   **英文**：Good morning. The scones just came out of the oven. Would you like one with your coffee?

### 白天

3. **日文**：こんにちは、{playerName}。昼のテラスは日差しが強いから、冷たい飲み物がおすすめだよ。
   **繁中**：你好，{playerName}。午間的露台陽光很強，推薦喝點冰的喔。
   **英文**：Hello, {playerName}. The terrace is sunny at midday, so I recommend something cold.
4. **日文**：こんにちは。午後の波の音はのんびりしてるね。ゆっくりしていってね。
   **繁中**：你好。下午的海浪聲聽起來很悠閒呢。慢慢休息一下再走吧。
   **英文**：Hello. The afternoon waves sound so relaxed. Stay a while and take your time.

### 隔天回來

5. **日文**：あ、{playerName}。昨日も来てくれたのに、今日も会えるなんてうれしいな。
   **繁中**：啊，{playerName}。昨天才來過，今天又能見到你，好開心。
   **英文**：Oh, {playerName}. You came yesterday too, and I am happy to see you again today.
6. **日文**：おかえり。昨日の続きみたいに、今日も同じ席に座る？　飲み物は変えてみる？
   **繁中**：歡迎回來。像延續昨天一樣，今天也坐同一個位子嗎？飲料要換換口味嗎？
   **英文**：Welcome back. Shall we continue from yesterday with the same seat? Or try a different drink today?

### 久未回來（3 天以上）

7. **日文**：{playerName}、久しぶり。ずっと気になってたんだ。元気だった？　席も、あなたの好きな味も、ちゃんと覚えてるよ。
   **繁中**：{playerName}，好久不見。我一直很掛心你。最近還好嗎？你的位子和喜歡的口味，我都好好記著喔。
   **英文**：{playerName}, it has been a while. I kept wondering how you were. Are you well? I still remember your seat and your favorite flavor.
8. **日文**：わあ、本当に来てくれた。来ない日が続いて、少し寂しかったんだ。今日はゆっくりしていってね。
   **繁中**：哇，你真的來了。好幾天沒見到你，我有點寂寞呢。今天慢慢坐一下再走吧。
   **英文**：Wow, you really came. I felt a little lonely during the days you were away. Please stay and relax today.

## 日常對話組（28 組）

```ts
export const HARU_DAILY_CHATS_EXPANSION: LoveDailyChat[] = [
  {
    id: 'haru-daily-l1-4', npcId: 'haru', level: 1,
    topicZh: '靠窗的固定座位', topicEn: 'The usual window seat',
    lineJa: '{playerName}、いつもの窓側の席が空いてるよ。海が一番よく見える場所、覚えてたんだ。',
    lineZh: '{playerName}，你常坐的靠窗位子空著喔。那是看海最清楚的地方，我記得的。',
    lineEn: '{playerName}, your usual window seat is free. I remembered it has the best view of the sea.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l1-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '覚えててくれたんですね。じゃあ、今日もそこで。', labelZh: '你還記得啊。那今天也坐那裡。', labelEn: 'You remembered. Then I will sit there again today.', replyJa: 'うん、あなたの席だと思って、毎朝きれいに拭いてるんだ。', replyZh: '嗯，我都當成是你的位子，每天早上仔細擦乾淨。', replyEn: 'Yes, I wipe it clean every morning, thinking of it as your seat.' },
      { id: 'haru-daily-l1-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。助かります。', labelZh: '謝謝，幫大忙了。', labelEn: 'Thank you, that helps a lot.', replyJa: 'どういたしまして。メニュー、持っていくね。', replyZh: '不客氣。我把菜單拿過去喔。', replyEn: 'You are welcome. I will bring the menu over.' },
      { id: 'haru-daily-l1-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'え、僕の席なんて決まってましたっけ？', labelZh: '咦，我有固定位子嗎？', labelEn: 'Huh, did I have a fixed seat?', replyJa: 'あ…ごめん、私が勝手にそう思ってただけかも。', replyZh: '啊……抱歉，可能是我自己這樣想而已。', replyEn: 'Oh... sorry, maybe that was just my own assumption.', tsukkomiZh: 'ハル小聲說：「明明每次都坐那裡，我還以為你也喜歡那個位子呢…」', tsukkomiEn: 'Haru murmurs: "You sit there every time, so I thought you liked that seat too..."' },
    ],
  },
  {
    id: 'haru-daily-l1-5', npcId: 'haru', level: 1,
    topicZh: '生活日文：あつあつ', topicEn: 'Everyday Japanese: atsuatsu',
    lineJa: 'はい、焼きたてのパンだよ。あつあつだから気をつけて。「あつあつ」は、熱くておいしいときに使う言葉だよ。',
    lineZh: '來，剛烤好的麵包。あつあつ（熱騰騰的），小心燙。「あつあつ」是食物熱熱的、很好吃時用的詞喔。',
    lineEn: 'Here is fresh bread. It is atsuatsu, so be careful. Atsuatsu describes food that is hot and delicious.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l1-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'あつあつですね。ハルさんの焼くパン、大好きです。', labelZh: '真的熱騰騰的。我最喜歡 Haru 烤的麵包了。', labelEn: 'It really is piping hot. I love the bread you bake.', replyJa: 'ありがとう。じゃあ、次はあなたの好きな味で焼いてみるね。', replyZh: '謝謝。那下次我試著烤你喜歡的口味。', replyEn: 'Thank you. Next time I will try baking your favorite flavor.' },
      { id: 'haru-daily-l1-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'あつあつ…覚えました。少し冷ましてから食べます。', labelZh: 'あつあつ……我記住了。稍微放涼再吃。', labelEn: 'Atsuatsu... I memorized it. I will let it cool a little first.', replyJa: 'うん、それがいいね。やけどしないでね。', replyZh: '嗯，這樣比較好，別燙到喔。', replyEn: 'Yes, that is best. Please do not burn yourself.' },
      { id: 'haru-daily-l1-5-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'あつあつ！　手が熱いです、持てません！', labelZh: 'あつあつ！手好燙，拿不住啦！', labelEn: 'Atsuatsu! My hand is burning, I cannot hold it!', replyJa: 'わあ、ごめん！　お皿に置いて、すぐ冷たいタオル持ってくるね。', replyZh: '哇，抱歉！先放盤子上，我馬上拿冰毛巾來。', replyEn: 'Oh no, sorry! Put it on the plate, I will bring a cold towel right away.', tsukkomiZh: 'ハル慌張地說：「あつあつは褒め言葉のつもりだったのに、本当に熱すぎたみたい…」', tsukkomiEn: 'Haru panics: "Atsuatsu was meant as a compliment, but it seems it was truly too hot..."' },
    ],
  },
  {
    id: 'haru-daily-l1-6', npcId: 'haru', level: 1,
    topicZh: '圍裙口袋裡的小本子', topicEn: 'The notebook in the apron pocket',
    lineJa: 'あ、この小さいノート？　お客さんの好きな味を書いてるんだ。{playerName}のことも、もちろん書いてあるよ。',
    lineZh: '啊，這本小本子嗎？我在上面記客人喜歡的口味。{playerName}的當然也有寫喔。',
    lineEn: 'Oh, this little notebook? I write down what flavors each guest likes. Yours is in there too, of course.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l1-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕の好みまで書いてくれてるんですか。うれしいです。', labelZh: '連我的喜好都記下來了啊，好開心。', labelEn: 'You even wrote down my preferences. That makes me happy.', replyJa: 'だって、来てくれるたびに笑ってほしいから。', replyZh: '因為每次你來，我都想讓你開心地笑。', replyEn: 'Because I want you to smile every time you visit.' },
      { id: 'haru-daily-l1-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'すごいですね。みんな分、覚えるの大変でしょう。', labelZh: '好厲害。記住大家的喜好很辛苦吧。', labelEn: 'That is amazing. Remembering everyone must be hard.', replyJa: '大変だけど、喜んでもらえると頑張れるんだ。', replyZh: '雖然辛苦，但看到大家開心就有動力了。', replyEn: 'It is hard, but seeing people happy keeps me going.' },
      { id: 'haru-daily-l1-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'え、それって監視みたいで怖くないですか？', labelZh: '咦，那樣像監視一樣，不可怕嗎？', labelEn: 'Huh, is that not scary, like surveillance?', replyJa: 'そ、そんなつもりじゃ…ごめんね、気持ち悪かったら消すよ。', replyZh: '我、我不是那個意思……抱歉，如果讓你不舒服我會刪掉。', replyEn: 'I-I did not mean it that way... sorry, I will erase it if it bothers you.', tsukkomiZh: 'ハル抱著本子退後一步：「ただのメモだよ…コーヒーの好みしか書いてないのに」', tsukkomiEn: 'Haru hugs the notebook and steps back: "It is just a memo... only coffee preferences are in it."' },
    ],
  },
  {
    id: 'haru-daily-l1-7', npcId: 'haru', level: 1,
    topicZh: '海風吹亂菜單', topicEn: 'Sea breeze scattering the menus',
    lineJa: 'わあ、海風が強い！　{playerName}、メニューが飛んでいっちゃう、ちょっと押さえてくれる？',
    lineZh: '哇，海風好強！{playerName}，菜單要被吹走了，可以幫我壓一下嗎？',
    lineEn: 'Whoa, the sea breeze is strong! {playerName}, the menus are flying away, could you hold them down?',
    emotion: 'surprise',
    options: [
      { id: 'haru-daily-l1-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '任せてください。ハルさんと一緒なら、風にも負けません。', labelZh: '交給我吧。跟 Haru 在一起，連風都輸不了。', labelEn: 'Leave it to me. With you here, even the wind cannot beat us.', replyJa: 'ふふ、頼もしいな。助かったよ、ありがとう。', replyZh: '呵呵，真可靠。幫大忙了，謝謝你。', replyEn: 'Hehe, how reliable. You saved me, thank you.' },
      { id: 'haru-daily-l1-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、押さえました。今日は風が強いですね。', labelZh: '好，我壓住了。今天風真大呢。', labelEn: 'Got them. The wind is strong today.', replyJa: 'ありがとう。重しを持ってくるね。', replyZh: '謝謝，我去拿鎮紙來。', replyEn: 'Thank you. I will fetch a paperweight.' },
      { id: 'haru-daily-l1-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'あ、メニューが海に…泳いで取りに行きましょうか。', labelZh: '啊，菜單掉海裡了……要游過去撿嗎？', labelEn: 'Ah, a menu fell into the sea... shall we swim after it?', replyJa: 'だめだめ、危ないよ。新しいのを印刷するから大丈夫。', replyZh: '不行不行，很危險。我再印新的就好，沒關係。', replyEn: 'No no, that is dangerous. I will just print a new one.', tsukkomiZh: 'ハル拉住你的袖子：「菜單一張跟你，どっちが大事か考えなくても分かるでしょ」', tsukkomiEn: 'Haru tugs your sleeve: "Between one menu and you, it is obvious which matters more."' },
    ],
  },
  {
    id: 'haru-daily-l1-8', npcId: 'haru', level: 1,
    topicZh: '生活日文：おすすめ', topicEn: 'Everyday Japanese: osusume',
    lineJa: '迷ったら聞いてね。「おすすめは何ですか」って言えば、店員が一番自信のあるものを教えてくれるよ。',
    lineZh: '猶豫的時候就問吧。說「おすすめは何ですか（你推薦什麼？）」，店員就會告訴你最有自信的品項喔。',
    lineEn: 'If you cannot decide, just ask. Saying "osusume wa nan desu ka" makes the staff tell you what they recommend most.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l1-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ聞きます。ハルさんのおすすめは何ですか？', labelZh: '那我來問。Haru 你推薦什麼呢？', labelEn: 'Then I will ask: what do you recommend?', replyJa: '私のおすすめは…あなたのために作る、今日だけのドリンクかな。', replyZh: '我推薦的是……只為你做的、今天限定的飲料吧。', replyEn: 'My recommendation is... a drink made only for you, just for today.' },
      { id: 'haru-daily-l1-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おすすめは何ですか。…言えましたか？', labelZh: 'おすすめは何ですか。……我說對了嗎？', labelEn: 'Osusume wa nan desu ka. Did I say it right?', replyJa: 'うん、完璧だよ。今日はレモンタルトがおすすめ。', replyZh: '嗯，很完美。今天推薦檸檬塔。', replyEn: 'Yes, perfect. Today I recommend the lemon tart.' },
      { id: 'haru-daily-l1-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'おすしめは何ですか？', labelZh: 'おすしめ（壽司）是什麼？', labelEn: 'What is osushime?', replyJa: 'ふふ、それだとお寿司の話になっちゃうよ。おすすめ、だよ。', replyZh: '呵呵，那樣就變成在聊壽司了。是「おすすめ」喔。', replyEn: 'Hehe, that turns it into a talk about sushi. It is osusume.', tsukkomiZh: 'ハル笑著糾正：「ここはカフェだよ、お寿司は出てこないからね」', tsukkomiEn: 'Haru corrects you with a smile: "This is a cafe, sushi will not appear here."' },
    ],
  },
  {
    id: 'haru-daily-l2-4', npcId: 'haru', level: 2,
    topicZh: '檸檬塔試吃員', topicEn: 'Lemon tart taste tester',
    lineJa: 'ねえ、{playerName}。新作のレモンタルト、試食してくれない？　正直な感想が聞きたいんだ。',
    lineZh: '欸，{playerName}。新做的檸檬塔，可以幫我試吃嗎？我想聽你真實的感想。',
    lineEn: 'Hey, {playerName}. Would you taste my new lemon tart? I want your honest opinion.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l2-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '酸っぱさと甘さのバランス、最高です。これ、絶対売れます。', labelZh: '酸甜平衡得剛剛好。這個一定會大賣。', labelEn: 'The balance of sour and sweet is perfect. This will definitely sell.', replyJa: '本当？　じゃあ、メニューに載せるとき、あなたの名前も小さく書いちゃおうかな。', replyZh: '真的嗎？那放上菜單的時候，我把你的名字也小小地寫上去好了。', replyEn: 'Really? Then when it goes on the menu, I might write your name in small letters too.' },
      { id: 'haru-daily-l2-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おいしいです。もう少し酸っぱくてもいいかも。', labelZh: '很好吃。再酸一點也可以。', labelEn: 'It is tasty. It could be a little more sour, maybe.', replyJa: 'なるほど、メモしておくね。ありがとう。', replyZh: '原來如此，我記下來。謝謝你。', replyEn: 'I see, I will note that down. Thank you.' },
      { id: 'haru-daily-l2-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'すっぱい！　顔が変になっちゃいました。', labelZh: '好酸！我的臉都變形了。', labelEn: 'So sour! My face twisted up.', replyJa: 'あはは、ごめんごめん。レモン、入れすぎたかな。', replyZh: '啊哈哈，抱歉抱歉。檸檬是不是放太多了。', replyEn: 'Ahaha, sorry sorry. Maybe I put in too much lemon.', tsukkomiZh: 'ハル邊笑邊遞水：「その顔、写真に撮ってメニューに貼りたいくらいだよ」', tsukkomiEn: 'Haru hands you water, laughing: "I almost want to photograph that face for the menu."' },
    ],
  },
  {
    id: 'haru-daily-l2-5', npcId: 'haru', level: 2,
    topicZh: '雨天躲雨的屋簷', topicEn: 'Sheltering from rain under the eaves',
    lineJa: '急に雨だね。{playerName}、濡れてない？　屋根の下で、雨が止むまでゆっくりしてて。',
    lineZh: '突然下雨了呢。{playerName}，你沒淋濕吧？在屋簷下等雨停，慢慢來就好。',
    lineEn: 'Sudden rain, huh. {playerName}, are you wet? Stay under the roof until it stops.',
    emotion: 'surprise',
    options: [
      { id: 'haru-daily-l2-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '雨のおかげで、ハルさんと長く話せますね。', labelZh: '多虧這場雨，能跟 Haru 多聊一會兒呢。', labelEn: 'Thanks to this rain, I get to talk with you longer.', replyJa: '…うん。じゃあ、雨が止むのが少し惜しくなっちゃうね。', replyZh: '……嗯。那雨停的時候，我會有點捨不得呢。', replyEn: '...Yes. Then I might feel a little sad when the rain stops.' },
      { id: 'haru-daily-l2-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。タオル、借りてもいいですか？', labelZh: '謝謝。可以借我毛巾嗎？', labelEn: 'Thank you. May I borrow a towel?', replyJa: 'もちろん。温かいお茶も淹れるね。', replyZh: '當然。我也泡杯熱茶給你。', replyEn: 'Of course. I will brew some warm tea too.' },
      { id: 'haru-daily-l2-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大丈夫です、雨の中を走って帰ります！', labelZh: '沒關係，我淋雨跑回家！', labelEn: 'I am fine, I will run home through the rain!', replyJa: 'だめだよ、風邪ひいちゃう。ほら、座って。', replyZh: '不行啦，會感冒的。來，坐下。', replyEn: 'No, you will catch a cold. Come on, sit down.', tsukkomiZh: 'ハル把椅子拉過來：「元気なのはいいけど、ここはカフェ。雨宿りもメニューのうちだよ」', tsukkomiEn: 'Haru pulls out a chair: "Energy is good, but this is a cafe. Sheltering from rain is on the menu too."' },
    ],
  },
  {
    id: 'haru-daily-l2-6', npcId: 'haru', level: 2,
    topicZh: '生活日文：お会計', topicEn: 'Everyday Japanese: okaikei',
    lineJa: 'お会計のときは「お会計、お願いします」って言うんだよ。今日は練習に、私に言ってみて？',
    lineZh: '結帳的時候要說「お会計、お願いします（麻煩結帳）」喔。今天練習一下，對我說說看？',
    lineEn: 'When paying, you say "okaikei, onegaishimasu". For practice today, try saying it to me.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l2-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'お会計、お願いします。…でも、まだ帰りたくないです。', labelZh: '麻煩結帳。……不過，我還不想回去。', labelEn: 'The bill, please... but I do not want to leave yet.', replyJa: 'ふふ、じゃあお会計はあとで。もう一杯、淹れようか。', replyZh: '呵呵，那結帳等一下再說。我再泡一杯好嗎？', replyEn: 'Hehe, then the bill can wait. Shall I brew another cup?' },
      { id: 'haru-daily-l2-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'お会計、お願いします。', labelZh: '麻煩結帳。', labelEn: 'The bill, please.', replyJa: 'はい、かしこまりました。発音、きれいだね。', replyZh: '好的，知道了。你的發音很漂亮呢。', replyEn: 'Certainly. Your pronunciation is lovely.' },
      { id: 'haru-daily-l2-6-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'お会計は、ハルさんの笑顔で払います。', labelZh: '結帳就用 Haru 的笑容來付吧。', labelEn: 'I will pay the bill with your smile.', replyJa: 'えっ、それは…お店的には困っちゃうな。', replyZh: '咦，那個……對店裡來說會有點困擾呢。', replyEn: 'Huh, that is... a bit of a problem for the cafe.', tsukkomiZh: 'ハル臉紅著按計算機：「笑顔は通貨じゃないよ。でも、少しだけ嬉しい」', tsukkomiEn: 'Haru blushes while tapping the calculator: "A smile is not currency. But it does make me a little happy."' },
    ],
  },
  {
    id: 'haru-daily-l2-7', npcId: 'haru', level: 2,
    topicZh: '白天的貝殼燈', topicEn: 'Shell lamps in the daytime',
    lineJa: '昼のうちに、この貝殻のランプを磨いておくんだ。{playerName}、今日は一緒に並べてくれる？',
    lineZh: '趁白天，我會把這些貝殼燈擦亮排好。{playerName}，今天要一起排嗎？',
    lineEn: 'During the day I polish and arrange these shell lamps. {playerName}, will you arrange them with me today?',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l2-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ぜひ。並べ終わったら、二人で眺めたいです。', labelZh: '很想。排好之後，想跟你一起看。', labelEn: 'Gladly. Once they are arranged, I want to admire them together.', replyJa: 'うん。じゃあ、せーので並べようね。', replyZh: '嗯。那我們一起數一二三，同時排好吧。', replyEn: 'Yes. Then let us arrange them on the count of three.' },
      { id: 'haru-daily-l2-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですね。何個あるんですか？', labelZh: '好啊。總共有幾盞呢？', labelEn: 'Sounds nice. How many are there?', replyJa: '全部で八個。昼のテラスがぽっと明るくなるよ。', replyZh: '一共八盞。白天的露台會變得明亮起來。', replyEn: 'Eight in all. The daytime terrace turns bright and cheerful.' },
      { id: 'haru-daily-l2-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '貝殻って、食べられるんですか？', labelZh: '貝殼可以吃嗎？', labelEn: 'Are the shells edible?', replyJa: 'これはランプだよ。食べたら大変なことになるからね。', replyZh: '這是燈喔。吃下去會出大事的。', replyEn: 'These are lamps. Eating one would be a disaster.', tsukkomiZh: 'ハル把燈抱緊：「お腹が空いてるなら、サンドイッチ作るから待ってて」', tsukkomiEn: 'Haru hugs a lamp protectively: "If you are hungry, wait here and I will make a sandwich."' },
    ],
  },
  {
    id: 'haru-daily-l2-8', npcId: 'haru', level: 2,
    topicZh: '生活日文：テイクアウト', topicEn: 'Everyday Japanese: takeout',
    lineJa: '持ち帰りたいときは「テイクアウトでお願いします」って言うよ。今日は店で飲む？　それとも持って帰る？',
    lineZh: '想外帶的時候說「テイクアウトでお願いします（麻煩外帶）」喔。今天要在店裡喝？還是帶回去？',
    lineEn: 'For takeout, you say "teikuauto de onegaishimasu". Will you drink here today, or take it with you?',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l2-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '店で飲みます。ハルさんの顔が見える場所がいいです。', labelZh: '在店裡喝。能看見 Haru 的地方最好。', labelEn: 'I will drink here. A place where I can see you is best.', replyJa: '…じゃあ、カウンターの近くに席を用意するね。', replyZh: '……那我幫你準備吧台附近的位子。', replyEn: '...Then I will set up a seat near the counter for you.' },
      { id: 'haru-daily-l2-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'テイクアウトでお願いします。海で飲みたいです。', labelZh: '麻煩外帶。我想去海邊喝。', labelEn: 'Takeout, please. I want to drink it by the sea.', replyJa: 'いいね。こぼれないように、しっかり蓋をするね。', replyZh: '不錯呢。我會把蓋子蓋緊，才不會灑出來。', replyEn: 'Nice idea. I will seal the lid tightly so it does not spill.' },
      { id: 'haru-daily-l2-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ハルさんをテイクアウトでお願いします。', labelZh: '麻煩把 Haru 外帶。', labelEn: 'One Haru for takeout, please.', replyJa: 'わ、私はメニューにないよ…！', replyZh: '我、我不在菜單上喔……！', replyEn: 'I-I am not on the menu...!', tsukkomiZh: 'ハル慌忙擺手：「店員は持ち帰れません。でも、また明日来てくれたら会えるよ」', tsukkomiEn: 'Haru waves both hands in a panic: "Staff cannot be taken home. But come again tomorrow and you will see me."' },
    ],
  },
  {
    id: 'haru-daily-l3-1', npcId: 'haru', level: 3,
    topicZh: '你沒來的那天留的位子', topicEn: 'The seat kept on the day you did not come',
    lineJa: '昨日、来なかったね。つい、いつもの席を空けたままにしちゃって…閉店まで、誰も座らせなかったんだ。',
    lineZh: '你昨天沒來呢。我不小心把你常坐的位子一直空著……到打烊都沒讓任何人坐。',
    lineEn: 'You did not come yesterday. I ended up keeping your usual seat empty... I did not let anyone sit there until closing.',
    emotion: 'sad',
    options: [
      { id: 'haru-daily-l3-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ごめんね。今日はその分、長くいるよ。', labelZh: '抱歉。今天我會待久一點，補回來。', labelEn: 'Sorry. I will stay longer today to make up for it.', replyJa: 'うん…じゃあ、今日は私の気が済むまでいてね。', replyZh: '嗯……那今天待到我滿意為止喔。', replyEn: 'Okay... then stay today until I am satisfied.' },
      { id: 'haru-daily-l3-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '昨日は用事があって。心配してくれてありがとう。', labelZh: '昨天有事。謝謝你掛心我。', labelEn: 'I had something on yesterday. Thanks for worrying about me.', replyJa: 'そっか、元気ならよかった。', replyZh: '這樣啊，你沒事就好。', replyEn: 'I see, I am glad you are well.' },
      { id: 'haru-daily-l3-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '席、空けとくのはもったいなくない？', labelZh: '把位子空著不是很浪費嗎？', labelEn: 'Is keeping a seat empty not a waste?', replyJa: '…そうだね。お店としては、そうだよね。', replyZh: '……也是啦。站在店的角度，是這樣沒錯。', replyEn: '...True. From the cafe point of view, that is right.', tsukkomiZh: 'ハル低頭擦桌子：「もったいないのは席じゃなくて、会えなかった一日だよ」', tsukkomiEn: 'Haru wipes the table with head bowed: "The waste was not the seat, it was the day I could not see you."' },
    ],
  },
  {
    id: 'haru-daily-l3-2', npcId: 'haru', level: 3,
    topicZh: '生活日文：〜みたい', topicEn: 'Everyday Japanese: mitai',
    lineJa: 'このドリンクの色、海みたいでしょう？　「〜みたい」は、似ているものを言うときに使うんだよ。',
    lineZh: '這杯飲料的顏色，像海一樣對吧？「〜みたい」是說某樣東西很像什麼的時候用的喔。',
    lineEn: 'The color of this drink is like the sea, right? Mitai is used when something resembles something else.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l3-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'うん、海みたい。でも、ハルさんの笑顔みたいに温かい味がする。', labelZh: '嗯，像海一樣。不過味道像 Haru 的笑容一樣溫暖。', labelEn: 'Yes, like the sea. But it tastes warm, like your smile.', replyJa: 'そんなこと言われたら…次も頑張って作っちゃうよ。', replyZh: '被你這樣說……下次我會更努力做的。', replyEn: 'If you say that... I will try even harder next time.' },
      { id: 'haru-daily-l3-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '海みたいな色ですね。きれいです。', labelZh: '像海一樣的顏色呢，真漂亮。', labelEn: 'It is a sea-like color. Beautiful.', replyJa: 'うん、夕方の海をイメージしたんだ。', replyZh: '嗯，我是以傍晚的海為靈感做的。', replyEn: 'Yes, I imagined the evening sea when making it.' },
      { id: 'haru-daily-l3-2-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '海みたいな味…塩水の味がします。', labelZh: '像海一樣的味道……有海水的味道。', labelEn: 'It tastes like the sea... like salt water.', replyJa: 'えっ、本当？　塩、間違えて入れたかな…', replyZh: '咦，真的嗎？我是不是不小心放了鹽……', replyEn: 'Huh, really? Did I add salt by mistake...', tsukkomiZh: 'ハル慌忙試喝一口：「ただのソーダだよ。びっくりさせないで」', tsukkomiEn: 'Haru hurriedly takes a sip: "It is just soda. Do not scare me like that."' },
    ],
  },
  {
    id: 'haru-daily-l3-3', npcId: 'haru', level: 3,
    topicZh: '咖啡廳的選曲', topicEn: 'Choosing cafe music',
    lineJa: 'ねえ、{playerName}の好きな曲、教えてくれない？　店のBGMに流したら、あなたがいるみたいでうれしいから。',
    lineZh: '欸，可以告訴我 {playerName} 喜歡的歌嗎？在店裡播放的話，會像你也在這裡一樣開心。',
    lineEn: 'Hey, will you tell me a song you like? If I play it in the cafe, it will feel like you are here.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l3-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、今度一緒に聞こう。僕の好きな曲、全部教えるよ。', labelZh: '那下次一起聽吧。我喜歡的歌，全部告訴你。', labelEn: 'Then let us listen together next time. I will tell you all my favorites.', replyJa: '約束だね。その日は、閉店後のテラスで聞こうか。', replyZh: '約好了喔。那天就在打烊後的露台聽吧。', replyEn: 'It is a promise. That day, let us listen on the terrace after closing.' },
      { id: 'haru-daily-l3-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '静かなピアノの曲が好きだよ。', labelZh: '我喜歡安靜的鋼琴曲。', labelEn: 'I like quiet piano pieces.', replyJa: 'ピアノか、いいね。明日、流してみるね。', replyZh: '鋼琴啊，不錯呢。明天我放放看。', replyEn: 'Piano, nice. I will play some tomorrow.' },
      { id: 'haru-daily-l3-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '僕の好きな曲は、目覚ましのアラーム音かな。', labelZh: '我喜歡的歌，大概是鬧鐘聲吧。', labelEn: 'My favorite song is probably my alarm tone.', replyJa: 'それを流したら、お客さんみんな起きちゃうよ。', replyZh: '放那個的話，客人全部都會醒過來喔。', replyEn: 'If I play that, every guest will wake up.', tsukkomiZh: 'ハル苦笑：「ロマンチックな答えを期待した私が悪かったかな」', tsukkomiEn: 'Haru smiles wryly: "Maybe I was wrong to expect a romantic answer."' },
    ],
  },
  {
    id: 'haru-daily-l3-4', npcId: 'haru', level: 3,
    topicZh: '鬆開的圍裙帶子', topicEn: 'The loosened apron strings',
    lineJa: 'あ、エプロンの紐がほどけちゃった。{playerName}、後ろから結び直してくれる？',
    lineZh: '啊，圍裙的帶子鬆開了。{playerName}，可以從後面幫我重新綁好嗎？',
    lineEn: 'Ah, my apron strings came undone. {playerName}, could you retie them from behind?',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l3-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'いいよ。…はい、きれいに結べた。似合ってるね。', labelZh: '好啊。……好了，綁得很漂亮。很適合你呢。', labelEn: 'Sure. ...There, tied neatly. It suits you.', replyJa: 'ありがとう。なんだか、背中が温かいや。', replyZh: '謝謝。總覺得背後暖暖的。', replyEn: 'Thank you. Somehow my back feels warm.' },
      { id: 'haru-daily-l3-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'うん、任せて。固く結ぶね。', labelZh: '嗯，交給我。我綁緊一點。', labelEn: 'Sure, leave it to me. I will tie it firmly.', replyJa: '助かるよ。これで安心して働ける。', replyZh: '幫大忙了。這樣就能安心工作了。', replyEn: 'That helps. Now I can work with peace of mind.' },
      { id: 'haru-daily-l3-4-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '結びました！　…あれ、ほどけなくなりました。', labelZh: '綁好了！……咦，解不開了。', labelEn: 'Tied it! ...Huh, now it will not come undone.', replyJa: 'えっ、固結び？　閉店までこのままかな…', replyZh: '咦，死結？要到打烊都這樣了嗎……', replyEn: 'Huh, a hard knot? Am I stuck like this until closing...', tsukkomiZh: 'ハル扭頭看背後：「力を入れすぎだよ。でも、ほどくまで付き合ってね」', tsukkomiEn: 'Haru twists around to look: "Too much force. But stay with me until it comes undone."' },
    ],
  },
  {
    id: 'haru-daily-l3-5', npcId: 'haru', level: 3,
    topicZh: '生活日文：気になる', topicEn: 'Everyday Japanese: ki ni naru',
    lineJa: '「気になる」って言葉、知ってる？　ずっと心に残って、つい考えちゃうことだよ。…最近、私にもあるんだ。',
    lineZh: '你知道「気になる」這個詞嗎？就是一直掛在心上、忍不住去想的意思。……最近，我也有這樣的事。',
    lineEn: 'Do you know the phrase ki ni naru? It means something stays on your mind and you keep thinking about it. ...Lately, I have something like that too.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l3-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕も気になってる人がいるよ。毎日、会いに来たくなる人。', labelZh: '我也有掛心的人喔。每天都想來見的人。', labelEn: 'I have someone on my mind too. Someone I want to see every day.', replyJa: '…その人、私だったらいいな。なんてね。', replyZh: '……希望那個人是我。開玩笑的啦。', replyEn: '...I hope that person is me. Just kidding.' },
      { id: 'haru-daily-l3-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '気になる…覚えたよ。何が気になってるの？', labelZh: '気になる……我記住了。你在掛心什麼呢？', labelEn: 'Ki ni naru... I memorized it. What is on your mind?', replyJa: 'それは、まだ秘密。いつか話すね。', replyZh: '那個還是秘密。總有一天會告訴你。', replyEn: 'That is still a secret. I will tell you someday.' },
      { id: 'haru-daily-l3-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '気になるって、木の実のこと？', labelZh: '気になる是指樹上的果實嗎？', labelEn: 'Does ki ni naru mean fruit on a tree?', replyJa: 'ふふ、違うよ。「気」は気持ちの気だよ。', replyZh: '呵呵，不是喔。「気」是心情的氣。', replyEn: 'Hehe, no. The ki is the ki of feelings.', tsukkomiZh: 'ハル笑いながらも少し寂しそう：「せっかく勇気を出して言ったのに、木の実になっちゃった」', tsukkomiEn: 'Haru laughs but looks a little lonely: "I worked up the courage to say that, and it turned into tree fruit."' },
    ],
  },
  {
    id: 'haru-daily-l3-6', npcId: 'haru', level: 3,
    topicZh: '夕陽下拍的照片', topicEn: 'A photo taken at sunset',
    lineJa: 'ねえ、この写真見て。昨日の夕日とテラス。…実は、{playerName}が座ってた席も写ってるんだ。',
    lineZh: '欸，你看這張照片。昨天的夕陽和露台。……其實，{playerName}坐過的位子也拍進去了。',
    lineEn: 'Hey, look at this photo. Yesterday sunset and the terrace. ...Actually, the seat you sat in is in it too.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l3-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '今度は二人で写ろうよ。夕日の前で。', labelZh: '下次兩個人一起入鏡吧。在夕陽前面。', labelEn: 'Next time let us both be in the photo, in front of the sunset.', replyJa: 'うん…じゃあ、その写真は店に飾っちゃおうかな。', replyZh: '嗯……那我把那張照片掛在店裡好了。', replyEn: 'Yes... then I might hang that photo in the cafe.' },
      { id: 'haru-daily-l3-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'きれいな写真だね。空の色がすごい。', labelZh: '很漂亮的照片呢。天空的顏色好厲害。', labelEn: 'A beautiful photo. The color of the sky is amazing.', replyJa: 'でしょう？　この時間の海が一番好きなんだ。', replyZh: '對吧？我最喜歡這個時間的海。', replyEn: 'Right? The sea at this hour is my favorite.' },
      { id: 'haru-daily-l3-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '席だけ写ってるって、少し寂しい写真だね。', labelZh: '只拍到空位子，有點寂寞的照片呢。', labelEn: 'A photo of just an empty seat feels a bit lonely.', replyJa: '…そうだね。だから、今度は座っててほしいな。', replyZh: '……也是。所以下次希望你坐在那裡。', replyEn: '...True. So next time, I hope you will be sitting there.', tsukkomiZh: 'ハル写真を見つめて：「寂しいのは写真じゃなくて、撮ったときの私だよ」', tsukkomiEn: 'Haru gazes at the photo: "The lonely one was not the photo, it was me when I took it."' },
    ],
  },
  {
    id: 'haru-daily-l4-1', npcId: 'haru', level: 4,
    topicZh: '休假日想去的地方', topicEn: 'Where to go on a day off',
    lineJa: '来週、久しぶりのお休みなんだ。{playerName}となら、どこへ行こうかなって、ずっと考えてた。',
    lineZh: '下週是久違的休假。我一直在想，如果跟 {playerName} 一起，要去哪裡好呢。',
    lineEn: 'Next week I finally have a day off. I kept thinking about where I would like to go with you, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l4-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、一日中一緒にいよう。朝から夜まで、僕に任せて。', labelZh: '那就整天在一起吧。從早到晚，交給我安排。', labelEn: 'Then let us spend the whole day together. From morning to night, leave it to me.', replyJa: '本当？　じゃあ、その日はエプロンなしの私を見てね。', replyZh: '真的嗎？那那天，要看沒有圍裙的我喔。', replyEn: 'Really? Then that day, look at me without the apron.' },
      { id: 'haru-daily-l4-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '水族館とか、どう？　海の生き物、好きでしょう。', labelZh: '水族館怎麼樣？你喜歡海洋生物吧。', labelEn: 'How about an aquarium? You like sea creatures, right?', replyJa: 'いいね。クラゲの前で、ぼーっとしたいな。', replyZh: '好啊。想在水母前面發呆。', replyEn: 'Nice. I want to zone out in front of the jellyfish.' },
      { id: 'haru-daily-l4-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '休みの日は、家で寝てるのが一番だよ。', labelZh: '休假日還是在家睡覺最棒了。', labelEn: 'On days off, sleeping at home is the best.', replyJa: 'そ、そうだよね。休むのも大事だよね…', replyZh: '也、也是啦。休息也很重要……', replyEn: 'R-right. Resting is important too...', tsukkomiZh: 'ハル小聲說：「私と出かける話だったのに、布団に負けちゃった」', tsukkomiEn: 'Haru murmurs: "This was about going out with me, and I lost to a blanket."' },
    ],
  },
  {
    id: 'haru-daily-l4-2', npcId: 'haru', level: 4,
    topicZh: '生活日文：おつかれさま', topicEn: 'Everyday Japanese: otsukaresama',
    lineJa: '今日もおつかれさま、{playerName}。「おつかれさま」は、頑張った人に言う、温かい言葉だよ。',
    lineZh: '今天也辛苦了，{playerName}。「おつかれさま」是對努力過的人說的、溫暖的話喔。',
    lineEn: 'Otsukaresama for today, {playerName}. It is a warm phrase you say to someone who worked hard.',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l4-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ハルもおつかれさま。今日も一日、よく頑張ったね。', labelZh: 'Haru 也辛苦了。今天一整天，你很努力了呢。', labelEn: 'Otsukaresama to you too, Haru. You did great all day today.', replyJa: '…ありがとう。その一言で、疲れが全部飛んでいくよ。', replyZh: '……謝謝。光是這一句，疲勞全都飛走了。', replyEn: '...Thank you. That one phrase blows all my tiredness away.' },
      { id: 'haru-daily-l4-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おつかれさま。覚えたよ、温かい言葉だね。', labelZh: 'おつかれさま。我記住了，是溫暖的話呢。', labelEn: 'Otsukaresama. I memorized it; it is a warm phrase.', replyJa: 'うん、毎日言い合えたらいいね。', replyZh: '嗯，如果每天都能互相說就好了。', replyEn: 'Yes, it would be nice to say it to each other every day.' },
      { id: 'haru-daily-l4-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'おつかれさまって、疲れてる人に言うの失礼じゃない？', labelZh: '對累的人說「おつかれさま」，不會失禮嗎？', labelEn: 'Is saying otsukaresama to a tired person not rude?', replyJa: '違うよ、ねぎらいの言葉だよ。…まあ、今日は私が言う側でいいや。', replyZh: '不是喔，是慰勞的話。……算了，今天我來說就好。', replyEn: 'No, it is a word of appreciation. ...Well, I will be the one saying it today.', tsukkomiZh: 'ハル苦笑：「私も言ってほしかったんだけどな、今日は我慢する」', tsukkomiEn: 'Haru smiles wryly: "I wanted to hear it too, but I will hold back today."' },
    ],
  },
  {
    id: 'haru-daily-l4-3', npcId: 'haru', level: 4,
    topicZh: '只對你說的煩惱', topicEn: 'A worry told only to you',
    lineJa: 'ねえ、聞いてくれる？　新しいメニューがうまくいかなくて…お客さんをがっかりさせたらどうしようって、不安なんだ。',
    lineZh: '欸，可以聽我說嗎？新菜單做得不順利……我很不安，怕讓客人失望。',
    lineEn: 'Hey, will you listen? The new menu is not going well... I worry about disappointing the guests.',
    emotion: 'sad',
    options: [
      { id: 'haru-daily-l4-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大丈夫。ハルの味は、みんなの笑顔が証明してる。僕が一番のファンだよ。', labelZh: '沒關係。Haru 的味道，大家的笑容就是證明。我是你的頭號粉絲。', labelEn: 'It will be fine. The smiles of everyone prove your flavors. I am your number one fan.', replyJa: '…うん。あなたに言われると、本当に大丈夫な気がする。', replyZh: '……嗯。被你這樣說，真的覺得沒問題了。', replyEn: '...Yes. When you say it, I truly feel it will be fine.' },
      { id: 'haru-daily-l4-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '試食なら何回でも付き合うよ。一緒に考えよう。', labelZh: '試吃的話幾次我都奉陪。一起想辦法吧。', labelEn: 'I will taste-test as many times as needed. Let us think together.', replyJa: 'ありがとう。心強いよ。', replyZh: '謝謝，真讓人安心。', replyEn: 'Thank you. That is reassuring.' },
      { id: 'haru-daily-l4-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'うまくいかないなら、やめちゃえば？', labelZh: '做不順利的話，乾脆放棄不就好了？', labelEn: 'If it is not working, why not just quit?', replyJa: '…そうだね。簡単だよね、やめるのは。', replyZh: '……也是啦。放棄很簡單嘛。', replyEn: '...True. Quitting is easy, after all.', tsukkomiZh: 'ハル靜靜地收起筆記本：「聞いてほしかったのは、答えじゃなくて気持ちだったんだけどな」', tsukkomiEn: 'Haru quietly puts away the notebook: "What I wanted you to hear was my feelings, not an answer."' },
    ],
  },
  {
    id: 'haru-daily-l4-4', npcId: 'haru', level: 4,
    topicZh: '手把手沖咖啡', topicEn: 'Brewing coffee hand in hand',
    lineJa: '今日は{playerName}にコーヒーの淹れ方を教えるね。ポットはこう持って…私の手の上に、そっと手を重ねて。',
    lineZh: '今天教 {playerName} 沖咖啡喔。壺這樣拿……把手輕輕疊在我的手上。',
    lineEn: 'Today I will teach you how to brew coffee, {playerName}. Hold the pot like this... gently place your hand over mine.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l4-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'こう？　…ハルの手、温かいね。ずっとこのままでいたい。', labelZh: '這樣嗎？……Haru 的手好溫暖。想一直這樣下去。', labelEn: 'Like this? ...Your hand is warm, Haru. I want to stay like this.', replyJa: 'コーヒーが冷めちゃうよ。…でも、私も同じ気持ち。', replyZh: '咖啡會冷掉喔。……不過，我也一樣。', replyEn: 'The coffee will get cold. ...But I feel the same.' },
      { id: 'haru-daily-l4-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ゆっくり注ぐんだね。難しそう。', labelZh: '要慢慢注水呢。感覺好難。', labelEn: 'Pour slowly, right. It looks difficult.', replyJa: '大丈夫、私が支えてるから。', replyZh: '沒關係，我扶著你。', replyEn: 'It is fine, I am supporting you.' },
      { id: 'haru-daily-l4-4-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'わあ、お湯がこぼれた！　ごめん！', labelZh: '哇，熱水灑出來了！抱歉！', labelEn: 'Whoa, the hot water spilled! Sorry!', replyJa: '大丈夫、やけどしてない？　ほら、手を見せて。', replyZh: '沒事吧，有沒有燙到？來，手給我看。', replyEn: 'Are you okay, did you burn yourself? Here, show me your hand.', tsukkomiZh: 'ハル慌忙檢查你的手：「コーヒーより、あなたの手のほうが大事だよ」', tsukkomiEn: 'Haru checks your hand in a panic: "Your hand matters more than the coffee."' },
    ],
  },
  {
    id: 'haru-daily-l4-5', npcId: 'haru', level: 4,
    topicZh: '生活日文：そばにいて', topicEn: 'Everyday Japanese: soba ni ite',
    lineJa: '「そばにいて」って、知ってる？　近くにいてほしい、って意味だよ。…今日は、そばにいてくれる？',
    lineZh: '你知道「そばにいて」嗎？是希望對方待在身邊的意思。……今天，可以待在我身邊嗎？',
    lineEn: 'Do you know soba ni ite? It means please stay by my side. ...Will you stay by my side today?',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l4-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろん。今日も明日も、そばにいるよ。', labelZh: '當然。今天也好、明天也好，我都在你身邊。', labelEn: 'Of course. Today and tomorrow, I will be by your side.', replyJa: 'うれしい…じゃあ、閉店まで一緒にいてね。', replyZh: '好開心……那陪我到打烊喔。', replyEn: 'I am happy... then stay with me until closing.' },
      { id: 'haru-daily-l4-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'そばにいて…覚えたよ。カウンターに座るね。', labelZh: 'そばにいて……我記住了。我坐吧台喔。', labelEn: 'Soba ni ite... I memorized it. I will sit at the counter.', replyJa: 'うん、そこが一番近い席だよ。', replyZh: '嗯，那裡是離我最近的位子。', replyEn: 'Yes, that seat is the closest to me.' },
      { id: 'haru-daily-l4-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そばって、蕎麦のこと？　お腹空いたなあ。', labelZh: 'そば是指蕎麥麵嗎？肚子餓了呢。', labelEn: 'Does soba mean buckwheat noodles? I am getting hungry.', replyJa: 'ふふ、違うよ。…でも、サンドイッチ作ろうか。', replyZh: '呵呵，不是喔。……不過，我做三明治給你吧。', replyEn: 'Hehe, no. ...But shall I make you a sandwich?', tsukkomiZh: 'ハル苦笑：「勇気を出して言ったのに、麺になっちゃった。でも、お腹は満たしてあげる」', tsukkomiEn: 'Haru smiles wryly: "I worked up the courage, and it turned into noodles. Still, I will fill your stomach."' },
    ],
  },
  {
    id: 'haru-daily-l4-6', npcId: 'haru', level: 4,
    topicZh: '共撐一把傘買豆子', topicEn: 'Sharing an umbrella to buy beans',
    lineJa: 'コーヒー豆が切れそうなんだ。雨だけど、{playerName}、傘を一緒にさして買いに行ってくれる？',
    lineZh: '咖啡豆快用完了。雖然下雨，{playerName}，可以跟我共撐一把傘去買嗎？',
    lineEn: 'We are running low on coffee beans. It is raining, but {playerName}, will you share an umbrella and come buy some with me?',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l4-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'いいよ。濡れないように、もっと近くに来て。', labelZh: '好啊。為了不淋濕，靠我近一點。', labelEn: 'Sure. Come closer so you do not get wet.', replyJa: '…うん。じゃあ、肩が触れるくらい近くてもいい？', replyZh: '……嗯。那，近到肩膀碰在一起也可以嗎？', replyEn: '...Okay. Then, is it all right to be close enough for our shoulders to touch?' },
      { id: 'haru-daily-l4-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'うん、荷物持ちは任せて。', labelZh: '嗯，提東西交給我。', labelEn: 'Sure, leave the carrying to me.', replyJa: 'ありがとう。帰ったら温かいコーヒーを淹れるね。', replyZh: '謝謝。回來後我泡熱咖啡給你。', replyEn: 'Thank you. When we get back, I will brew warm coffee.' },
      { id: 'haru-daily-l4-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '傘は一本ずつがいいんじゃない？　そのほうが濡れないし。', labelZh: '傘還是一人一把比較好吧？那樣比較不會淋濕。', labelEn: 'Would separate umbrellas not be better? We would stay drier.', replyJa: '…そうだね。実用的だね。', replyZh: '……也是啦。很實際呢。', replyEn: '...True. Very practical.', tsukkomiZh: 'ハル傘を畳みながら：「実用性より、くっついて歩きたかったんだけどな」', tsukkomiEn: 'Haru folds the umbrella: "I wanted closeness more than practicality, though."' },
    ],
  },
  {
    id: 'haru-daily-l5-1', npcId: 'haru', level: 5,
    topicZh: '明天想說的重要的話', topicEn: 'Something important to say tomorrow',
    lineJa: 'ねえ、{playerName}。明日、閉店後に少し時間をもらえる？　ずっと言いたかった、大事な話があるんだ。',
    lineZh: '欸，{playerName}。明天打烊後，可以給我一點時間嗎？我有很重要的話，一直想告訴你。',
    lineEn: 'Hey, {playerName}. Tomorrow after closing, could you give me a little time? There is something important I have wanted to tell you.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l5-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろん。僕も、ハルに言いたいことがあるんだ。', labelZh: '當然。我也有想告訴 Haru 的事。', labelEn: 'Of course. I have something I want to tell you too, Haru.', replyJa: '本当？　じゃあ明日は、特別なコーヒーを淹れて待ってるね。', replyZh: '真的嗎？那明天，我會泡特別的咖啡等你。', replyEn: 'Really? Then tomorrow, I will brew a special coffee and wait for you.' },
      { id: 'haru-daily-l5-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'うん、明日来るよ。大事な話って、何だろう。', labelZh: '嗯，我明天會來。重要的話是什麼呢。', labelEn: 'Yes, I will come tomorrow. I wonder what the important thing is.', replyJa: '明日までのお楽しみ。…ドキドキして眠れないかも。', replyZh: '留到明天的驚喜。……我可能會緊張到睡不著。', replyEn: 'A surprise until tomorrow. ...I might be too nervous to sleep.' },
      { id: 'haru-daily-l5-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大事な話って、お店を閉めるの？', labelZh: '重要的話是指要關店嗎？', labelEn: 'Does the important thing mean closing the cafe?', replyJa: '違うよ！　そんな話じゃないから、安心して来てね。', replyZh: '不是啦！不是那種話，放心來吧。', replyEn: 'No! It is not that kind of talk, so come without worry.', tsukkomiZh: 'ハル慌忙擺手：「告白の前日に閉店の心配をされるとは思わなかったよ」', tsukkomiEn: 'Haru waves both hands in a panic: "I never expected closure worries the day before a confession."' },
    ],
  },
  {
    id: 'haru-daily-l5-2', npcId: 'haru', level: 5,
    topicZh: '生活日文：ずっと', topicEn: 'Everyday Japanese: zutto',
    lineJa: '「ずっと」って言葉、好きなんだ。長い間、変わらずに、って意味だよ。…{playerName}とは、ずっと一緒にいたいな。',
    lineZh: '我很喜歡「ずっと」這個詞。是長久以來、不改變的意思。……跟 {playerName}，我想一直在一起。',
    lineEn: 'I love the word zutto. It means for a long time, without changing. ...I want to be with you zutto, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l5-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕もだよ。ずっと、ハルのそばにいる。約束する。', labelZh: '我也是。一直、一直在 Haru 身邊。我保證。', labelEn: 'Me too. I will stay by your side, zutto. I promise.', replyJa: '約束だね。…指切り、しようか。', replyZh: '約好了喔。……來打勾勾吧。', replyEn: 'It is a promise. ...Shall we pinky-swear?' },
      { id: 'haru-daily-l5-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ずっと…いい言葉だね。覚えたよ。', labelZh: 'ずっと……真是好詞。我記住了。', labelEn: 'Zutto... a lovely word. I memorized it.', replyJa: 'うん、忘れないでね。この言葉も、私の気持ちも。', replyZh: '嗯，別忘記喔。這個詞，還有我的心意。', replyEn: 'Yes, do not forget. Neither this word, nor my feelings.' },
      { id: 'haru-daily-l5-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ずっとって、座ること？', labelZh: 'ずっと是指坐下嗎？', labelEn: 'Does zutto mean sitting down?', replyJa: 'ふふ、それは「座る」だよ。…でも、座って聞いてくれるなら話すね。', replyZh: '呵呵，那是「座る」。……不過，如果你坐下來聽，我就告訴你。', replyEn: 'Hehe, that is suwaru. ...But if you sit and listen, I will tell you.', tsukkomiZh: 'ハル苦笑しつつ椅子を引く：「ロマンチックな場面が、また単語クイズになっちゃった」', tsukkomiEn: 'Haru pulls out a chair with a wry smile: "A romantic moment turned into a vocabulary quiz again."' },
    ],
  },
  {
    id: 'haru-daily-l5-3', npcId: 'haru', level: 5,
    topicZh: '為你留的最後一塊蛋糕', topicEn: 'The last slice of cake saved for you',
    lineJa: '見て、今日のケーキ、最後の一切れ。売り切れって言ったけど、実は{playerName}のために取っておいたんだ。',
    lineZh: '你看，今天蛋糕的最後一塊。我跟別人說賣完了，其實是為了 {playerName} 留下來的。',
    lineEn: 'Look, the last slice of the cake of the day. I told others it was sold out, but I actually saved it for you, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l5-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、二人で半分こしよう。最後の一口はハルにあげる。', labelZh: '那兩個人分一半吧。最後一口給 Haru。', labelEn: 'Then let us share it in half. The last bite is yours, Haru.', replyJa: 'ええ、いいの？　…じゃあ、遠慮なくいただくね。', replyZh: '咦，可以嗎？……那我就不客氣了。', replyEn: 'Oh, really? ...Then I will gladly accept.' },
      { id: 'haru-daily-l5-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとう。取っておいてくれたんだね。', labelZh: '謝謝。你特地幫我留著呢。', labelEn: 'Thank you. You saved it for me.', replyJa: 'うん、あなたの笑顔が見たくて。', replyZh: '嗯，因為想看你的笑容。', replyEn: 'Yes, because I wanted to see your smile.' },
      { id: 'haru-daily-l5-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '売り切れって嘘ついたの？　お客さんかわいそう。', labelZh: '你說賣完了是騙人的？客人好可憐。', labelEn: 'You lied about it being sold out? Poor guests.', replyJa: '…ごめん。でも、あなたに食べてほしかったんだ。', replyZh: '……抱歉。可是，我想讓你吃到。', replyEn: '...Sorry. But I wanted you to have it.', tsukkomiZh: 'ハルしゅんとする：「特別扱いって、こういうことだと思ったんだけどな」', tsukkomiEn: 'Haru droops: "I thought this is what special treatment meant, though."' },
    ],
  },
  {
    id: 'haru-daily-l5-4', npcId: 'haru', level: 5,
    topicZh: '午後的露台', topicEn: 'The afternoon terrace',
    lineJa: '午後のテラス、海がきらきらしてきれいだね。{playerName}、もう少しだけ、一緒に海を見ていかない？',
    lineZh: '下午的露台，海面閃閃發亮好漂亮呢。{playerName}，再多待一下下，一起看海好嗎？',
    lineEn: 'The sea sparkles beautifully from the afternoon terrace. {playerName}, will you stay a little longer and watch it with me?',
    emotion: 'normal',
    options: [
      { id: 'haru-daily-l5-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'うん。海より、隣のハルのほうがきれいだけどね。', labelZh: '好啊。不過比起海，旁邊的 Haru 更漂亮呢。', labelEn: 'Yes. Though you beside me are prettier than the sea.', replyJa: '…もう、そういうこと急に言うの、ずるいよ。', replyZh: '……真是的，突然說這種話，太犯規了。', replyEn: '...Geez, saying that so suddenly is unfair.' },
      { id: 'haru-daily-l5-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいね。温かい飲み物、淹れてくれる？', labelZh: '好啊。可以幫我泡熱飲嗎？', labelEn: 'Sounds good. Will you brew something warm?', replyJa: 'もちろん。二人分、淹れるね。', replyZh: '當然。我泡兩人份。', replyEn: 'Of course. I will brew for two.' },
      { id: 'haru-daily-l5-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '波の音って、聞いてると眠くなるよね。おやすみ…', labelZh: '聽海浪聲會想睡呢。晚安……', labelEn: 'Listening to the waves makes me sleepy. Good night...', replyJa: 'こら、昼寝はだめだよ。…まあ、肩は貸してあげるけど。', replyZh: '喂，不可以午睡喔。……不過，肩膀可以借你靠。', replyEn: 'Hey, no afternoon naps. ...Well, I will lend you my shoulder, though.', tsukkomiZh: 'ハル肩を寄せて：「ロマンチックな午後が、昼寝の時間になっちゃった」', tsukkomiEn: 'Haru leans a shoulder closer: "A romantic afternoon turned into nap time."' },
    ],
  },
  {
    id: 'haru-daily-l5-5', npcId: 'haru', level: 5,
    topicZh: '生活日文：好きと大好き', topicEn: 'Everyday Japanese: suki and daisuki',
    lineJa: '「好き」と「大好き」、違いが分かる？　大好きは、好きよりもっと強い気持ちだよ。…私の気持ちは、どっちだと思う？',
    lineZh: '「好き」和「大好き」的差別，你知道嗎？「大好き」是比喜歡更強烈的感情喔。……你覺得我的心情是哪一種？',
    lineEn: 'Do you know the difference between suki and daisuki? Daisuki is a stronger feeling than suki. ...Which do you think mine is?',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l5-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大好き、だと思う。だって僕も、ハルが大好きだから。', labelZh: '我覺得是「大好き」。因為我也最喜歡 Haru 了。', labelEn: 'Daisuki, I think. Because I love you too, Haru.', replyJa: '…正解。明日、ちゃんと言葉にするから、待っててね。', replyZh: '……答對了。明天我會好好說出口，等我喔。', replyEn: '...Correct. Tomorrow I will say it properly, so wait for me.' },
      { id: 'haru-daily-l5-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '好きより強いのが大好き、だね。覚えたよ。', labelZh: '比喜歡更強的是大好き，對吧。我記住了。', labelEn: 'Daisuki is stronger than suki. I memorized it.', replyJa: 'うん。…答えは、明日のお楽しみだね。', replyZh: '嗯。……答案就留到明天揭曉吧。', replyEn: 'Yes. ...The answer will be revealed tomorrow.' },
      { id: 'haru-daily-l5-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大好きって、大きい好きってこと？　体の大きい人が好きなの？', labelZh: '大好き是指很大的喜歡嗎？你喜歡身材高大的人？', labelEn: 'Does daisuki mean big liking? Do you like big people?', replyJa: '違うよ…気持ちの大きさの話だよ。', replyZh: '不是啦……是在說感情的大小。', replyEn: 'No... it is about the size of the feeling.', tsukkomiZh: 'ハル顔を覆う：「せっかくの告白前が、また単語の授業になっちゃった」', tsukkomiEn: 'Haru covers his face: "The eve of a confession turned into a vocabulary lesson again."' },
    ],
  },
  {
    id: 'haru-daily-l5-6', npcId: 'haru', level: 5,
    topicZh: '新圍裙的第一個觀眾', topicEn: 'First to see the new apron',
    lineJa: '見て、新しいエプロン。名前の刺繍入りだよ。一番最初に、{playerName}に見てほしかったんだ。どう、似合う？',
    lineZh: '你看，新圍裙。上面繡了名字喔。我想第一個給 {playerName} 看。怎麼樣，適合嗎？',
    lineEn: 'Look, a new apron with my name embroidered. I wanted you to be the first to see it, {playerName}. How is it, does it suit me?',
    emotion: 'blush',
    options: [
      { id: 'haru-daily-l5-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'すごく似合ってる。世界で一番かわいい店員さんだよ。', labelZh: '非常適合。你是世界上最可愛的店員。', labelEn: 'It suits you perfectly. You are the cutest cafe staff in the world.', replyJa: '…ありがとう。じゃあ、このエプロンで明日、大事な話をするね。', replyZh: '……謝謝。那明天，我就穿著這件圍裙，說重要的話。', replyEn: '...Thank you. Then tomorrow, wearing this apron, I will say the important thing.' },
      { id: 'haru-daily-l5-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '刺繍、きれいだね。色も似合ってる。', labelZh: '刺繡很漂亮呢。顏色也很適合你。', labelEn: 'The embroidery is lovely. The color suits you too.', replyJa: 'うん、海の色を選んだんだ。', replyZh: '嗯，我選了海的顏色。', replyEn: 'Yes, I chose the color of the sea.' },
      { id: 'haru-daily-l5-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '前のエプロンと、どこが違うの？', labelZh: '跟之前的圍裙，哪裡不一樣？', labelEn: 'How is it different from the old apron?', replyJa: '刺繍と、色と…まあ、気づかなくても仕方ないか。', replyZh: '刺繡和顏色和……算了，沒注意到也沒辦法。', replyEn: 'The embroidery, the color, and... well, I suppose it cannot be helped.', tsukkomiZh: 'ハルエプロンの裾を引っ張る：「一番に見てほしかったのに、違いが分からないなんて」', tsukkomiEn: 'Haru tugs at the apron hem: "I wanted you to see it first, and you cannot tell the difference..."' },
    ],
  },
];
```

---

# kotoha（コトハ）戀愛島新增日常對話

角色：結緣神社巫女，禮貌溫婉、用敬語。場景：結緣神社、櫻花階梯。
既有主題（不重複）：繪馬的心願、生活日文お願いします、夜裡的雙手、夜櫻與燈籠、生活日文縁、再留一會兒。
新增：開場白 8 句＋日常對話 28 組（Lv1 補 5 組 l1-4～l1-8、Lv2 補 5 組 l2-4～l2-8、Lv3／Lv4／Lv5 各 6 組）。

## 開場白（8 句）

### 早上（2 句）

1. **日文**：おはようございます、{playerName}。朝の桜は、露をまとってとても綺麗ですよ。
   **繁中**：早安，{playerName}。早晨的櫻花沾著露水，非常美麗喔。
   **英文**：Good morning, {playerName}. The morning cherry blossoms, dressed in dew, are very beautiful.
2. **日文**：おはようございます。今日も神社へ来てくださって、嬉しいです。
   **繁中**：早安。今天你也來神社了，我很高興。
   **英文**：Good morning. I am glad you came to the shrine again today.

### 白天（2 句）

3. **日文**：こんにちは、{playerName}。昼の境内は木漏れ日がきれいで、少しだけ特別な時間ですね。
   **繁中**：你好，{playerName}。白天的神社境內，穿過樹葉的陽光很美，是有點特別的時光呢。
   **英文**：Hello, {playerName}. Sunlight through the trees makes the shrine grounds feel a little special in the daytime.
4. **日文**：こんにちは。午後の光で、{playerName}のお顔がよく見えます。
   **繁中**：你好。藉著午後的陽光，我能清楚看見 {playerName} 的臉呢。
   **英文**：Hello. In the afternoon light, I can see your face clearly, {playerName}.

### 隔天回來（2 句）

5. **日文**：{playerName}、昨日ぶりですね。……ふふ、なんだか懐かしい気持ちがします。
   **繁中**：{playerName}，昨天才見過呢。……呵呵，總覺得有種懷念的感覺。
   **英文**：{playerName}, it has only been since yesterday. ...Hehe, somehow it already feels nostalgic.
6. **日文**：また来てくださったのですね。桜の階段で、ずっと待っていたような気がします。
   **繁中**：你又來了呢。感覺我好像一直在櫻花階梯等著你。
   **英文**：You came again. It feels as if I had been waiting for you on the cherry-blossom steps all along.

### 久未回來（3 天以上，2 句）

7. **日文**：{playerName}……お久しぶりです。少し心配しておりました。お元気でしたか？
   **繁中**：{playerName}……好久不見。我有點擔心你。你還好嗎？
   **英文**：{playerName}... it has been a while. I was a little worried. Have you been well?
8. **日文**：やっと会えましたね。桜は散っても、{playerName}の帰る場所はここにありますよ。
   **繁中**：終於見到你了。即使櫻花凋落，{playerName} 回來的地方也一直都在這裡喔。
   **英文**：At last we meet again. Even when the blossoms fall, your place to return to is here, {playerName}.

## 日常對話組（28 組）

```ts
  // ===== Lv1（客氣試探）補 5 組：l1-4 ～ l1-8 =====
  {
    id: 'kotoha-daily-l1-4', npcId: 'kotoha', level: 1,
    topicZh: '櫻花階梯的落花', topicEn: 'Fallen petals on the steps',
    lineJa: '桜の階段、花びらで滑りやすくなっています。{playerName}、足元にお気をつけくださいね。',
    lineZh: '櫻花階梯上滿是花瓣，變得很滑。{playerName}，請小心腳下喔。',
    lineEn: 'The cherry-blossom steps are slippery with petals. Please watch your step, {playerName}.',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l1-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんが一緒なら、転んでも大丈夫そうです。', labelZh: '有 Kotoha 在身邊，就算跌倒好像也沒關係。', labelEn: 'With you beside me, Kotoha, even falling would be all right.', replyJa: 'まあ……では、転ばないように、そばを歩きますね。', replyZh: '哎呀……那麼，為了不讓你跌倒，我走在你身邊吧。', replyEn: 'Oh my... then I shall walk beside you, so you do not fall.' },
      { id: 'kotoha-daily-l1-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。ゆっくり下ります。', labelZh: '謝謝你，我會慢慢走下去。', labelEn: 'Thank you. I will go down slowly.', replyJa: 'はい。花びらの絨毯、綺麗ですけど油断は禁物ですよ。', replyZh: '好。花瓣地毯雖然漂亮，但不能大意喔。', replyEn: 'Yes. The carpet of petals is pretty, but do not let your guard down.' },
      { id: 'kotoha-daily-l1-4-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '滑って下りたほうが速いですよね。', labelZh: '滑下去比較快吧。', labelEn: 'Sliding down would be faster, right?', replyJa: 'えっ……それは、神様もびっくりなさいますよ。', replyZh: '咦……那樣連神明都會嚇一跳喔。', replyEn: 'Eh... even the gods would be startled by that.', tsukkomiZh: 'コトハ慌忙伸手攔你：「請走樓梯，拜託了……」', tsukkomiEn: 'Kotoha hurriedly reaches out to stop you: "Please use the steps, I beg you..."' },
    ],
  },
  {
    id: 'kotoha-daily-l1-5', npcId: 'kotoha', level: 1,
    topicZh: '生活日文：おはようございます', topicEn: 'Everyday Japanese: ohayou gozaimasu',
    lineJa: '朝の挨拶は「おはようございます」。丁寧な言い方です。{playerName}も言ってみますか？',
    lineZh: '早上的問候是「おはようございます」，是很禮貌的說法。{playerName} 也說說看嗎？',
    lineEn: 'The morning greeting is "ohayou gozaimasu", the polite form. Would you like to try it, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l1-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'おはようございます、コトハさん。今日も綺麗ですね。', labelZh: '早安，Kotoha。你今天也很美。', labelEn: 'Good morning, Kotoha. You look beautiful today as well.', replyJa: '……ありがとうございます。朝から、少し照れてしまいます。', replyZh: '……謝謝你。一大早就讓我有點害羞了。', replyEn: '...Thank you. You make me blush first thing in the morning.' },
      { id: 'kotoha-daily-l1-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おはようございます。覚えました。', labelZh: 'おはようございます。我記住了。', labelEn: 'Ohayou gozaimasu. I have memorized it.', replyJa: 'はい、とても丁寧に言えましたね。', replyZh: '嗯，說得非常禮貌呢。', replyEn: 'Yes, that was said very politely.' },
      { id: 'kotoha-daily-l1-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'おはよう！　それで十分ですよね。', labelZh: '早！這樣就夠了吧。', labelEn: 'Morning! That is enough, right?', replyJa: '……友達同士なら、それでも大丈夫ですけど。', replyZh: '……朋友之間的話，那樣也可以啦。', replyEn: '...Between friends, that is fine too, I suppose.', tsukkomiZh: 'コトハ小小聲補了一句：「可是，我想聽你用敬語跟我說……」', tsukkomiEn: 'Kotoha adds in a small voice: "But I wanted to hear you say it politely to me..."' },
    ],
  },
  {
    id: 'kotoha-daily-l1-6', npcId: 'kotoha', level: 1,
    topicZh: '神社裡的貓', topicEn: 'The shrine cat',
    lineJa: '境内に住む猫が、{playerName}の足元で丸くなっています。珍しいですね、この子は人見知りなのに。',
    lineZh: '住在神社裡的貓，在 {playerName} 腳邊蜷成一團。真稀奇，這孩子明明很怕生。',
    lineEn: 'The shrine cat is curled up at your feet, {playerName}. How unusual — she is shy with strangers.',
    emotion: 'surprise',
    options: [
      { id: 'kotoha-daily-l1-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんに似て、優しい子なんですね。', labelZh: '和 Kotoha 一樣，是溫柔的孩子呢。', labelEn: 'She is gentle, just like you, Kotoha.', replyJa: 'ふふ、私に似ている、ですか。……なんだか嬉しいです。', replyZh: '呵呵，像我嗎。……不知為何有點開心。', replyEn: 'Hehe, like me? ...Somehow that makes me happy.' },
      { id: 'kotoha-daily-l1-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '可愛いですね。名前はありますか？', labelZh: '好可愛。有名字嗎？', labelEn: 'She is cute. Does she have a name?', replyJa: '「さくら」と呼んでいます。桜の木の下で見つけた子なんです。', replyZh: '我們叫她「小櫻」。她是在櫻花樹下被發現的孩子。', replyEn: 'We call her Sakura. She was found beneath the cherry tree.' },
      { id: 'kotoha-daily-l1-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '猫は苦手です。どいてください。', labelZh: '我不喜歡貓。請她走開。', labelEn: 'I do not like cats. Please move her away.', replyJa: '……さくら、こちらへ。ごめんなさいね。', replyZh: '……小櫻，過來這邊。對不起喔。', replyEn: '...Sakura, come here. I am sorry.', tsukkomiZh: 'コトハ抱起小櫻，貓和她一起用寂寞的眼神看你。', tsukkomiEn: 'Kotoha picks up Sakura, and both look at you with lonely eyes.' },
    ],
  },
  {
    id: 'kotoha-daily-l1-7', npcId: 'kotoha', level: 1,
    topicZh: '生活日文：おみくじ', topicEn: 'Everyday Japanese: omikuji',
    lineJa: '「おみくじ」は、神様からのお手紙のようなものです。{playerName}、一枚引いてみますか？',
    lineZh: '「おみくじ」就像是神明寄來的信。{playerName}，要抽一張看看嗎？',
    lineEn: 'An "omikuji" is like a letter from the gods. Would you like to draw one, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l1-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '引く前に聞きます。恋愛運、良くなりますか？', labelZh: '抽之前先問一下。我的戀愛運會變好嗎？', labelEn: 'Before I draw — will my luck in love improve?', replyJa: 'ふふ、それは神様だけが知っています。……でも、私は良い結果を願っていますよ。', replyZh: '呵呵，那只有神明知道。……不過，我希望是好結果喔。', replyEn: 'Hehe, only the gods know. ...But I am wishing for a good result for you.' },
      { id: 'kotoha-daily-l1-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、一枚お願いします。', labelZh: '好，請給我一張。', labelEn: 'Yes, one please.', replyJa: 'どうぞ。悪い結果でも、結んで帰れば大丈夫ですからね。', replyZh: '請。就算結果不好，綁在這裡回去就沒事了喔。', replyEn: 'Here you are. Even a bad result is fine if you tie it here before leaving.' },
      { id: 'kotoha-daily-l1-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '凶が出たら、引き直せばいいですよね。', labelZh: '抽到凶的話，重抽就好了吧。', labelEn: 'If I draw bad luck, I can just draw again, right?', replyJa: '……神様からのお手紙は、一度だけ受け取るものですよ。', replyZh: '……神明的信，是只收一次的喔。', replyEn: '...A letter from the gods is received only once.', tsukkomiZh: 'コトハ把籤筒輕輕抱緊：「重抽是不行的喔，{playerName}。」', tsukkomiEn: 'Kotoha hugs the fortune box gently: "No redrawing, {playerName}."' },
    ],
  },
  {
    id: 'kotoha-daily-l1-8', npcId: 'kotoha', level: 1,
    topicZh: '神樂鈴的聲音', topicEn: 'The sound of the kagura bells',
    lineJa: '巫女の舞で使う鈴の音、聞こえますか？　清らかな音は、悪いものを遠ざけるんです。',
    lineZh: '巫女舞蹈用的鈴聲，你聽得見嗎？清澈的聲音能讓不好的東西遠離喔。',
    lineEn: 'Can you hear the bells used in the shrine maiden dance? Their clear sound keeps ill things away.',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l1-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんの舞、いつか見てみたいです。', labelZh: '我想有一天能看 Kotoha 跳舞。', labelEn: 'I would love to see you dance someday, Kotoha.', replyJa: '……いつか、{playerName}だけのために踊れる日が来るかもしれませんね。', replyZh: '……說不定有一天，我能只為 {playerName} 一個人跳舞呢。', replyEn: '...Someday, perhaps, I may dance for you alone, {playerName}.' },
      { id: 'kotoha-daily-l1-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '綺麗な音ですね。心が落ち着きます。', labelZh: '好美的聲音。心都平靜下來了。', labelEn: 'What a beautiful sound. It calms my heart.', replyJa: 'ふふ、それが鈴の役目です。', replyZh: '呵呵，這就是鈴的任務喔。', replyEn: 'Hehe, that is exactly the purpose of the bells.' },
      { id: 'kotoha-daily-l1-8-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'その鈴、売っていますか？　お土産に。', labelZh: '那個鈴有賣嗎？想當伴手禮。', labelEn: 'Are those bells for sale? As a souvenir.', replyJa: 'えっ……これは神様にお仕えする道具ですので。', replyZh: '咦……這是侍奉神明的道具，所以不行喔。', replyEn: 'Eh... these are tools for serving the gods, so no.', tsukkomiZh: 'コトハ把鈴藏到背後：「伴手禮的話，御守比較好喔。」', tsukkomiEn: 'Kotoha hides the bells behind her back: "For a souvenir, a charm would be better."' },
    ],
  },
```

### Lv2（熟悉）補 5 組：l2-4 ～ l2-8

```ts
  {
    id: 'kotoha-daily-l2-4', npcId: 'kotoha', level: 2,
    topicZh: '雨天的神社', topicEn: 'The shrine on a rainy day',
    lineJa: '雨の日は参拝の方が少なくて、境内がとても静かです。{playerName}は、雨の音は好きですか？',
    lineZh: '雨天參拜的人少，境內非常安靜。{playerName} 喜歡雨聲嗎？',
    lineEn: 'On rainy days few people visit, and the grounds are very quiet. Do you like the sound of rain, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l2-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんと聞く雨の音は、特別に好きです。', labelZh: '和 Kotoha 一起聽的雨聲，我特別喜歡。', labelEn: 'Rain heard together with you is something I especially love, Kotoha.', replyJa: '……私もです。雨の日が、少し楽しみになってしまいました。', replyZh: '……我也是。我開始有點期待雨天了。', replyEn: '...Me too. I have begun to look forward to rainy days a little.' },
      { id: 'kotoha-daily-l2-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '好きです。落ち着きますね。', labelZh: '喜歡。很讓人平靜呢。', labelEn: 'I do. It is calming.', replyJa: 'はい。桜の葉に落ちる音が、私は一番好きです。', replyZh: '嗯。雨落在櫻花葉子上的聲音，是我最喜歡的。', replyEn: 'Yes. The sound of rain on the cherry leaves is my favorite.' },
      { id: 'kotoha-daily-l2-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '雨の日は、家で寝るのが一番です。', labelZh: '雨天在家睡覺最棒了。', labelEn: 'On rainy days, sleeping at home is best.', replyJa: '……そうですね。それも、大切な過ごし方です。', replyZh: '……也是呢。那也是重要的度過方式。', replyEn: '...I suppose so. That is an important way to spend the day too.', tsukkomiZh: 'コトハ望著雨幕小聲說：「那……雨天就見不到你了呢。」', tsukkomiEn: 'Kotoha gazes at the rain and murmurs: "Then... I would not see you on rainy days."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-5', npcId: 'kotoha', level: 2,
    topicZh: '生活日文：お疲れ様です', topicEn: 'Everyday Japanese: otsukaresama desu',
    lineJa: '掃除を終えた私に、{playerName}が「お疲れ様です」と言ってくださいましたね。とても嬉しかったです。',
    lineZh: '我打掃完時，{playerName} 對我說了「お疲れ様です」呢。我非常開心。',
    lineEn: 'When I finished sweeping, you said "otsukaresama desu" to me, {playerName}. It made me very happy.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l2-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '毎日言います。コトハさん、お疲れ様です。', labelZh: '我每天都會說。Kotoha，辛苦了。', labelEn: 'I will say it every day. Thank you for your hard work, Kotoha.', replyJa: '毎日、ですか。……ふふ、では私も毎日、待ってしまいますね。', replyZh: '每天嗎。……呵呵，那我也會每天等你了呢。', replyEn: 'Every day? ...Hehe, then I will find myself waiting every day too.' },
      { id: 'kotoha-daily-l2-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '使い方、合っていましたか？', labelZh: '我的用法對嗎？', labelEn: 'Did I use it correctly?', replyJa: 'はい、完璧です。労いの言葉は、心に届きますね。', replyZh: '嗯，完美。慰勞的話語，能傳到心裡呢。', replyEn: 'Yes, perfectly. Words of appreciation reach the heart.' },
      { id: 'kotoha-daily-l2-5-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'お疲れ様です。……掃除、まだ終わってないんですか？', labelZh: '辛苦了。……打掃還沒結束嗎？', labelEn: 'Thank you for your work. ...You are not done sweeping yet?', replyJa: 'あ……階段の上まで、まだ少し残っています。', replyZh: '啊……階梯上面還剩一點。', replyEn: 'Ah... a little remains at the top of the steps.', tsukkomiZh: 'コトハ握緊掃帚：「慰勞的話，要等真的結束再說喔。」', tsukkomiEn: 'Kotoha grips her broom: "Words of appreciation should wait until the work is truly done."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-6', npcId: 'kotoha', level: 2,
    topicZh: '熱甘酒', topicEn: 'Warm amazake',
    lineJa: '寒い日は甘酒を振る舞っています。{playerName}、一杯いかがですか？　私が温めました。',
    lineZh: '寒冷的日子我們會招待甘酒。{playerName}，要來一杯嗎？是我溫好的。',
    lineEn: 'On cold days we serve amazake. Would you like a cup, {playerName}? I warmed it myself.',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l2-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんが温めた甘酒なら、何杯でも飲めます。', labelZh: '如果是 Kotoha 溫的甘酒，幾杯我都喝得下。', labelEn: 'If you warmed it, Kotoha, I could drink cup after cup.', replyJa: 'ふふ、飲み過ぎは体に良くありませんよ。……でも、嬉しいです。', replyZh: '呵呵，喝太多對身體不好喔。……不過，我很開心。', replyEn: 'Hehe, too much is not good for you. ...But I am happy to hear it.' },
      { id: 'kotoha-daily-l2-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いただきます。ほっとしますね。', labelZh: '我開動了。好暖和、好放鬆。', labelEn: 'Thank you. This is so soothing.', replyJa: '良かったです。生姜を少し入れているんですよ。', replyZh: '太好了。我有加一點薑喔。', replyEn: 'I am glad. I added a little ginger to it.' },
      { id: 'kotoha-daily-l2-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '甘酒って、お酒ですよね。酔いませんか？', labelZh: '甘酒是酒吧。喝了不會醉嗎？', labelEn: 'Amazake is alcohol, right? Will I get drunk?', replyJa: 'こちらは酒粕ではなく麹で作っていますので、大丈夫ですよ。', replyZh: '這個不是用酒粕、是用麴做的，所以沒問題喔。', replyEn: 'This one is made with koji, not sake lees, so you will be fine.', tsukkomiZh: 'コトハ有點失落地收回杯子：「我特地為你溫的呢……」', tsukkomiEn: 'Kotoha withdraws the cup, a little downcast: "I warmed it especially for you..."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-7', npcId: 'kotoha', level: 2,
    topicZh: '數階梯的傳說', topicEn: 'The legend of counting steps',
    lineJa: 'この桜の階段、数えながら上ると願いが叶うという言い伝えがあります。{playerName}は数えたことがありますか？',
    lineZh: '這座櫻花階梯，傳說邊數邊爬的話願望會實現。{playerName} 數過嗎？',
    lineEn: 'Legend says a wish comes true if you count these cherry-blossom steps as you climb. Have you ever counted them, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l2-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '今度、一緒に数えましょう。願いは二人で決めます。', labelZh: '下次一起數吧。願望由我們兩個人決定。', labelEn: 'Let us count together next time. We will decide the wish together.', replyJa: '二人で、ですか。……はい、約束ですよ。', replyZh: '兩個人一起嗎。……好，約好了喔。', replyEn: 'Together? ...Yes, it is a promise.' },
      { id: 'kotoha-daily-l2-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'まだです。何段あるんですか？', labelZh: '還沒有。總共有幾階？', labelEn: 'Not yet. How many steps are there?', replyJa: 'ふふ、それは数えてからのお楽しみです。', replyZh: '呵呵，那要等你數完才知道喔。', replyEn: 'Hehe, that is a pleasure for after you count.' },
      { id: 'kotoha-daily-l2-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '数えるの、面倒です。エレベーターはありますか？', labelZh: '數階梯好麻煩。有電梯嗎？', labelEn: 'Counting sounds tedious. Is there an elevator?', replyJa: '……神社に、エレベーターはございません。', replyZh: '……神社裡沒有電梯。', replyEn: '...There is no elevator at the shrine.', tsukkomiZh: 'コトハ指著階梯：「願望，要用自己的腳一步步走上去喔。」', tsukkomiEn: 'Kotoha points at the steps: "A wish must be climbed toward, one step at a time."' },
    ],
  },
  {
    id: 'kotoha-daily-l2-8', npcId: 'kotoha', level: 2,
    topicZh: '生活日文：気をつけて', topicEn: 'Everyday Japanese: ki wo tsukete',
    lineJa: '帰り際の「気をつけて」は、相手を思う言葉です。{playerName}、今日も気をつけて帰ってくださいね。',
    lineZh: '道別時的「気をつけて」，是為對方著想的話。{playerName}，今天也請小心回家喔。',
    lineEn: '"Ki wo tsukete" at parting is a phrase that cares for the other person. Please get home safely today too, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l2-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんも気をつけて。明日、また会いましょう。', labelZh: 'Kotoha 也要小心。明天再見吧。', labelEn: 'You take care too, Kotoha. Let us meet again tomorrow.', replyJa: 'はい。……その言葉で、明日まで頑張れます。', replyZh: '好。……有這句話，我能努力到明天了。', replyEn: 'Yes. ...With those words, I can do my best until tomorrow.' },
      { id: 'kotoha-daily-l2-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。気をつけて帰ります。', labelZh: '謝謝你。我會小心回家的。', labelEn: 'Thank you. I will get home safely.', replyJa: 'はい。桜の階段の下まで、見送りますから。', replyZh: '好。我會送你到櫻花階梯下面喔。', replyEn: 'Yes. I will see you to the foot of the cherry-blossom steps.' },
      { id: 'kotoha-daily-l2-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大丈夫です。何があっても自己責任ですから。', labelZh: '沒事的。發生什麼都是我自己的責任。', labelEn: 'I will be fine. Whatever happens is my own responsibility.', replyJa: '……自己責任、ですか。少し寂しい言葉ですね。', replyZh: '……自己的責任嗎。聽起來有點寂寞呢。', replyEn: '...Your own responsibility? That is a lonely way to put it.', tsukkomiZh: 'コトハ垂下眼：「心配させてほしい、というのも我儘でしょうか。」', tsukkomiEn: 'Kotoha lowers her eyes: "Is it selfish of me to want to worry about you?"' },
    ],
  },
```

### Lv3（開始在意）6 組：l3-1 ～ l3-6

```ts
  {
    id: 'kotoha-daily-l3-1', npcId: 'kotoha', level: 3,
    topicZh: '偷偷練習的神樂舞', topicEn: 'Practicing the kagura dance in secret',
    lineJa: 'あ、{playerName}……見ていましたか？　神楽舞の練習、まだ下手で恥ずかしいです。',
    lineZh: '啊，{playerName}……你看到了嗎？我練習神樂舞還很不熟練，好害羞。',
    lineEn: 'Ah, {playerName}... were you watching? My kagura dance practice is still clumsy — how embarrassing.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l3-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '下手なんかじゃありません。見惚れてしまいました。', labelZh: '一點都不差。我看得入迷了。', labelEn: 'Not clumsy at all. I was mesmerized.', replyJa: '……そんなふうに言われたら、もっと練習したくなります。{playerName}に見てもらうために。', replyZh: '……被你這樣說，我會更想練習。為了讓 {playerName} 看。', replyEn: '...Hearing that makes me want to practice more. So that you will watch me, {playerName}.' },
      { id: 'kotoha-daily-l3-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '頑張っていますね。応援しています。', labelZh: '你很努力呢。我支持你。', labelEn: 'You are working hard. I am rooting for you.', replyJa: 'ありがとうございます。本番の日、来てくださると嬉しいです。', replyZh: '謝謝你。正式表演那天，你能來我會很開心。', replyEn: 'Thank you. I would be glad if you came on the day of the performance.' },
      { id: 'kotoha-daily-l3-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '確かに、少しぎこちなかったですね。', labelZh: '確實有點僵硬呢。', labelEn: 'True, it was a little stiff.', replyJa: '……はい。もっと精進します。', replyZh: '……是。我會更努力精進的。', replyEn: '...Yes. I will devote myself further.', tsukkomiZh: 'コトハ把鈴抱在胸前，耳朵紅紅的：「正直すぎます、{playerName}……」', tsukkomiEn: 'Kotoha clutches the bells to her chest, ears red: "You are too honest, {playerName}..."' },
    ],
  },
  {
    id: 'kotoha-daily-l3-2', npcId: 'kotoha', level: 3,
    topicZh: '生活日文：〜てもいいですか', topicEn: 'Everyday Japanese: may I...?',
    lineJa: '「〜てもいいですか」は、許可をお願いする言い方です。……{playerName}、隣に座ってもいいですか？',
    lineZh: '「〜てもいいですか」是請求許可的說法。……{playerName}，我可以坐在你旁邊嗎？',
    lineEn: '"...te mo ii desu ka" is how we ask permission. ...{playerName}, may I sit beside you?',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l3-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろんです。ずっと隣にいてもいいですよ。', labelZh: '當然可以。你一直待在我旁邊也可以喔。', labelEn: 'Of course. You may stay beside me always.', replyJa: 'ずっと、ですか。……では、言葉に甘えてしまいますね。', replyZh: '一直嗎。……那我就不客氣地接受這句話了。', replyEn: 'Always? ...Then I shall take you at your word.' },
      { id: 'kotoha-daily-l3-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'どうぞ、座ってください。', labelZh: '請坐吧。', labelEn: 'Please, have a seat.', replyJa: 'ありがとうございます。桜がよく見える場所ですね。', replyZh: '謝謝你。這裡看櫻花看得很清楚呢。', replyEn: 'Thank you. The blossoms are lovely from here.' },
      { id: 'kotoha-daily-l3-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '隣は荷物を置いているので……。', labelZh: '旁邊放了我的行李，所以……', labelEn: 'My bag is on the seat beside me, so...', replyJa: 'あ、そうでしたか。では、向かい側に座りますね。', replyZh: '啊，這樣啊。那我坐對面吧。', replyEn: 'Ah, I see. Then I will sit across from you.', tsukkomiZh: 'コトハ看著你的包包，小聲說：「荷物さん、羨ましいです。」', tsukkomiEn: 'Kotoha looks at your bag and murmurs: "I envy you, bag-san."' },
    ],
  },
  {
    id: 'kotoha-daily-l3-3', npcId: 'kotoha', level: 3,
    topicZh: '親手縫的御守', topicEn: 'A hand-sewn charm',
    lineJa: 'この御守、私が縫いました。縫い目が少し曲がっていますけど、心は込めましたよ。',
    lineZh: '這個御守是我縫的。針腳有點歪，不過我放進了滿滿的心意喔。',
    lineEn: 'I sewed this charm myself. The stitches are a little crooked, but I put my heart into it.',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l3-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '曲がった縫い目が、一番の宝物です。', labelZh: '歪歪的針腳，是最珍貴的寶物。', labelEn: 'The crooked stitches are the greatest treasure of all.', replyJa: '……{playerName}は、時々胸がきゅっとなることを言いますね。', replyZh: '……{playerName} 偶爾會說讓人心頭一緊的話呢。', replyEn: '...You sometimes say things that make my chest tighten, {playerName}.' },
      { id: 'kotoha-daily-l3-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '上手ですね。大切にします。', labelZh: '縫得很好呢。我會珍惜的。', labelEn: 'You sewed it well. I will treasure it.', replyJa: 'ありがとうございます。神様のご加護がありますように。', replyZh: '謝謝你。願神明保佑你。', replyEn: 'Thank you. May the gods watch over you.' },
      { id: 'kotoha-daily-l3-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '確かに曲がっていますね。売り物にはなりませんね。', labelZh: '確實歪了呢。不能拿來賣吧。', labelEn: 'It is crooked. You could not sell this.', replyJa: '……売るためではなく、{playerName}のために縫ったんですけど。', replyZh: '……我不是為了賣才縫的，是為了 {playerName} 縫的。', replyEn: '...I did not sew it to sell. I sewed it for you, {playerName}.', tsukkomiZh: 'コトハ指尖捏著針線：「心は、値段では測れませんよ。」', tsukkomiEn: 'Kotoha pinches her needle and thread: "A heart cannot be measured by price."' },
    ],
  },
  {
    id: 'kotoha-daily-l3-4', npcId: 'kotoha', level: 3,
    topicZh: '頭髮上的花瓣', topicEn: 'A petal in her hair',
    lineJa: 'あれ、{playerName}の肩に花びらが。……取ってもいいですか？　じっとしてくださいね。',
    lineZh: '咦，{playerName} 肩膀上有花瓣。……我可以幫你拿掉嗎？請不要動喔。',
    lineEn: 'Oh, there is a petal on your shoulder, {playerName}. ...May I take it off? Please hold still.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l3-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'コトハさんの髪にも、花びらがついていますよ。', labelZh: 'Kotoha 的頭髮上也有花瓣喔。', labelEn: 'There is a petal in your hair too, Kotoha.', replyJa: 'えっ……ふふ、お揃いですね。なんだか、嬉しいです。', replyZh: '咦……呵呵，我們一樣呢。不知為何好開心。', replyEn: 'Eh... hehe, we match. Somehow that makes me happy.' },
      { id: 'kotoha-daily-l3-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。助かりました。', labelZh: '謝謝你，幫了大忙。', labelEn: 'Thank you, that helps.', replyJa: 'どういたしまして。桜は、いたずら好きですね。', replyZh: '不客氣。櫻花真愛惡作劇呢。', replyEn: 'You are welcome. The cherry blossoms love their mischief.' },
      { id: 'kotoha-daily-l3-4-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '花びらくらい、自分で取れます。', labelZh: '花瓣而已，我自己拿得掉。', labelEn: 'It is just a petal. I can get it myself.', replyJa: 'あ……そうですよね。失礼しました。', replyZh: '啊……也是呢。失禮了。', replyEn: 'Ah... of course. Excuse me.', tsukkomiZh: 'コトハ伸到一半的手停在空中，悄悄收了回去。', tsukkomiEn: 'The hand Kotoha had reached out stops mid-air, then quietly withdraws.' },
    ],
  },
  {
    id: 'kotoha-daily-l3-5', npcId: 'kotoha', level: 3,
    topicZh: '生活日文：夢', topicEn: 'Everyday Japanese: yume',
    lineJa: '「夢」は眠っているときに見るものです。……実は昨夜、{playerName}の夢を見ました。',
    lineZh: '「夢」是睡覺時看見的東西。……其實昨晚，我夢見了 {playerName}。',
    lineEn: '"Yume" is what we see while sleeping. ...Actually, last night, I dreamed of you, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l3-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '夢の中でも会えて、嬉しいです。どんな夢でしたか？', labelZh: '能在夢裡也見到你，好開心。是怎樣的夢？', labelEn: 'I am glad we met even in a dream. What was it like?', replyJa: '桜の階段を、二人で上る夢です。……続きは、今度話しますね。', replyZh: '是我們兩個人一起爬櫻花階梯的夢。……後續下次再告訴你。', replyEn: 'A dream of the two of us climbing the cherry-blossom steps. ...I will tell you the rest next time.' },
      { id: 'kotoha-daily-l3-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '夢、ですね。覚えました。', labelZh: '「夢」，對吧。我記住了。', labelEn: 'Yume, right. I have memorized it.', replyJa: 'はい。良い夢が見られますように。', replyZh: '嗯。願你能做個好夢。', replyEn: 'Yes. May you have good dreams.' },
      { id: 'kotoha-daily-l3-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '夢の話は、あまり信じないんです。', labelZh: '夢的話，我不太相信。', labelEn: 'I do not really believe in dreams.', replyJa: '……そうですか。でも、私は嬉しかったんですよ。', replyZh: '……這樣啊。可是，我很開心喔。', replyEn: '...I see. But it made me happy, you know.', tsukkomiZh: 'コトハ輕聲說：「夢の中の{playerName}は、もっと優しかったです。」', tsukkomiEn: 'Kotoha says softly: "The {playerName} in my dream was kinder."' },
    ],
  },
  {
    id: 'kotoha-daily-l3-6', npcId: 'kotoha', level: 3,
    topicZh: '小小的醋意', topicEn: 'A little jealousy',
    lineJa: '先ほど、他の参拝の方と楽しそうに話していましたね。……いえ、なんでもありません。',
    lineZh: '剛才，你和別的參拜客聊得很開心呢。……不，沒什麼。',
    lineEn: 'Earlier, you seemed to be enjoying a chat with another visitor. ...No, it is nothing.',
    emotion: 'sad',
    options: [
      { id: 'kotoha-daily-l3-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '道を聞かれただけです。話したいのはコトハさんです。', labelZh: '只是被問路而已。我想聊天的人是 Kotoha。', labelEn: 'They only asked for directions. The one I want to talk with is you, Kotoha.', replyJa: '……そうでしたか。ごめんなさい、変なことを言って。でも、嬉しいです。', replyZh: '……原來是這樣。對不起，說了奇怪的話。不過，我很開心。', replyEn: '...I see. Forgive me for saying something strange. But I am happy.' },
      { id: 'kotoha-daily-l3-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '神社の場所を教えていたんです。', labelZh: '我是在告訴他神社的位置。', labelEn: 'I was telling them where the shrine is.', replyJa: 'ああ、そうだったんですね。ありがとうございます。', replyZh: '啊，原來如此。謝謝你。', replyEn: 'Ah, that is what it was. Thank you.' },
      { id: 'kotoha-daily-l3-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '誰と話しても自由ですよね。', labelZh: '我和誰聊天都是我的自由吧。', labelEn: 'I am free to talk with anyone, right?', replyJa: '……はい、その通りです。申し訳ありません。', replyZh: '……是，你說得對。非常抱歉。', replyEn: '...Yes, you are right. I apologize.', tsukkomiZh: 'コトハ低下頭：「自由、ですよね。……分かっているんですけど。」', tsukkomiEn: 'Kotoha bows her head: "Free, of course. ...I know that, and yet."' },
    ],
  },
```

### Lv4（親近依賴）6 組：l4-1 ～ l4-6

```ts
  {
    id: 'kotoha-daily-l4-1', npcId: 'kotoha', level: 4,
    topicZh: '累的時候想聽的聲音', topicEn: 'The voice she wants to hear when tired',
    lineJa: '今日は少し疲れてしまいました。……{playerName}の声を聞くと、ほっとします。',
    lineZh: '今天有點累了。……聽到 {playerName} 的聲音，就覺得安心。',
    lineEn: 'I am a little tired today. ...Hearing your voice puts me at ease, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l4-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'いくらでも話します。コトハさんが休めるまで。', labelZh: '我說多久都可以。直到 Kotoha 休息好為止。', labelEn: 'I will talk as long as you like. Until you have rested, Kotoha.', replyJa: '……ありがとうございます。では、もう少しだけ甘えさせてください。', replyZh: '……謝謝你。那麼，請讓我再撒嬌一下下。', replyEn: '...Thank you. Then please let me lean on you a little longer.' },
      { id: 'kotoha-daily-l4-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '無理しないで、休んでくださいね。', labelZh: '別勉強，好好休息喔。', labelEn: 'Do not push yourself. Please rest.', replyJa: 'はい。{playerName}も、今日はゆっくりしてくださいね。', replyZh: '好。{playerName} 今天也請慢慢休息喔。', replyEn: 'Yes. Please take it easy today as well, {playerName}.' },
      { id: 'kotoha-daily-l4-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '疲れているなら、木陰で休んだほうがいいですよ。', labelZh: '累的話，在樹蔭下休息比較好喔。', labelEn: 'If you are tired, you should rest in the shade.', replyJa: '……はい。そうします。少しだけ、ここで。', replyZh: '……好。我會的。就稍微在這裡休息。', replyEn: '...Yes. I will. Just here, for a little while.', tsukkomiZh: 'コトハ小小聲說：「休む前に、もう少しだけ話したかったんですけど……」', tsukkomiEn: 'Kotoha murmurs: "I wanted to talk a little more before resting, though..."' },
    ],
  },
  {
    id: 'kotoha-daily-l4-2', npcId: 'kotoha', level: 4,
    topicZh: '生活日文：そばにいてください', topicEn: 'Everyday Japanese: soba ni ite kudasai',
    lineJa: '「そばにいてください」は、大切な人にお願いする言葉です。……{playerName}、そばにいてください。',
    lineZh: '「そばにいてください」是對重要的人說的請求。……{playerName}，請待在我身邊。',
    lineEn: '"Soba ni ite kudasai" is a request we make of someone dear. ...{playerName}, please stay by my side.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l4-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい。コトハさんのそばが、私の帰る場所です。', labelZh: '好。Kotoha 的身邊，就是我回來的地方。', labelEn: 'Yes. By your side is the place I return to, Kotoha.', replyJa: '……そんなことを言われたら、離れられなくなります。', replyZh: '……被你這樣說，我就離不開你了。', replyEn: '...If you say that, I will never be able to leave your side.' },
      { id: 'kotoha-daily-l4-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、ここにいますよ。', labelZh: '好，我在這裡喔。', labelEn: 'Yes, I am right here.', replyJa: 'ありがとうございます。心強いです。', replyZh: '謝謝你。讓人很安心。', replyEn: 'Thank you. That gives me strength.' },
      { id: 'kotoha-daily-l4-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そば……お蕎麦が食べたいんですか？', labelZh: 'そば……你想吃蕎麥麵嗎？', labelEn: 'Soba... you want to eat soba noodles?', replyJa: '……違います。「そば」は、隣という意味です。', replyZh: '……不是的。「そば」是身邊的意思。', replyEn: '...No. "Soba" here means beside someone.', tsukkomiZh: 'コトハ紅著臉糾正你：「食べ物じゃありません、{playerName}……」', tsukkomiEn: 'Kotoha corrects you, blushing: "It is not food, {playerName}..."' },
    ],
  },
  {
    id: 'kotoha-daily-l4-3', npcId: 'kotoha', level: 4,
    topicZh: '共撐一把傘', topicEn: 'Sharing an umbrella',
    lineJa: '雨が強くなってきました。{playerName}、傘に入ってください。肩が濡れてしまいますよ。',
    lineZh: '雨變大了。{playerName}，請進來傘下。肩膀會淋濕喔。',
    lineEn: 'The rain is getting heavier. Please come under the umbrella, {playerName}. Your shoulder will get wet.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l4-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'では、失礼します。……近いですね、コトハさん。', labelZh: '那我不客氣了。……好近呢，Kotoha。', labelEn: 'Then excuse me. ...We are close, Kotoha.', replyJa: 'はい。……心臓の音、聞こえてしまいそうです。', replyZh: '嗯。……心跳聲好像會被你聽見。', replyEn: 'Yes. ...I feel as if you might hear my heartbeat.' },
      { id: 'kotoha-daily-l4-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。助かります。', labelZh: '謝謝你，幫了大忙。', labelEn: 'Thank you, that is a great help.', replyJa: 'どういたしまして。階段、滑らないようにしましょうね。', replyZh: '不客氣。階梯要小心別滑倒喔。', replyEn: 'You are welcome. Let us be careful not to slip on the steps.' },
      { id: 'kotoha-daily-l4-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大丈夫です。走って帰ります。', labelZh: '沒關係，我跑回去就好。', labelEn: 'I am fine. I will run home.', replyJa: '……風邪を引いてしまいますよ。', replyZh: '……你會感冒的喔。', replyEn: '...You will catch a cold.', tsukkomiZh: 'コトハ握著傘站在原地：「一緒に帰りたかっただけなのに……」', tsukkomiEn: 'Kotoha stands still, holding the umbrella: "I only wanted to walk home together..."' },
    ],
  },
  {
    id: 'kotoha-daily-l4-4', npcId: 'kotoha', level: 4,
    topicZh: '為什麼成為巫女', topicEn: 'Why she became a shrine maiden',
    lineJa: '私が巫女になったのは、祖母の背中を見て育ったからです。……{playerName}にだけ、話しました。',
    lineZh: '我成為巫女，是因為看著祖母的背影長大。……這件事我只告訴 {playerName}。',
    lineEn: 'I became a shrine maiden because I grew up watching my grandmother. ...I have told only you this, {playerName}.',
    emotion: 'normal',
    options: [
      { id: 'kotoha-daily-l4-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '話してくれてありがとう。大切に覚えておきます。', labelZh: '謝謝你告訴我。我會好好記在心裡。', labelEn: 'Thank you for telling me. I will keep it carefully in my heart.', replyJa: '……{playerName}になら、何でも話せてしまいます。不思議ですね。', replyZh: '……如果是 {playerName}，我什麼都說得出口。真不可思議。', replyEn: '...With you, I find I can say anything, {playerName}. How strange.' },
      { id: 'kotoha-daily-l4-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '素敵なお祖母様だったんですね。', labelZh: '你的祖母一定是位很棒的人。', labelEn: 'Your grandmother must have been a wonderful person.', replyJa: 'はい。桜のように、優しくて強い人でした。', replyZh: '嗯。她像櫻花一樣，溫柔又堅強。', replyEn: 'Yes. Like the cherry blossoms — gentle and strong.' },
      { id: 'kotoha-daily-l4-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '巫女って、給料はいいんですか？', labelZh: '巫女的薪水好嗎？', labelEn: 'Does being a shrine maiden pay well?', replyJa: '……お金のためではありませんよ。', replyZh: '……我不是為了錢喔。', replyEn: '...It is not for the money.', tsukkomiZh: 'コトハ輕輕嘆氣：「祖母が聞いたら、笑ってしまうでしょうね。」', tsukkomiEn: 'Kotoha sighs softly: "If my grandmother heard that, she would laugh."' },
    ],
  },
  {
    id: 'kotoha-daily-l4-5', npcId: 'kotoha', level: 4,
    topicZh: '生活日文：約束', topicEn: 'Everyday Japanese: yakusoku',
    lineJa: '「約束」は、守るためにするものです。{playerName}、来週の祭り、一緒に行く約束をしてもいいですか？',
    lineZh: '「約束」是為了遵守而做的。{playerName}，可以和我約好下週一起去祭典嗎？',
    lineEn: 'A "yakusoku" is made to be kept. {playerName}, may we promise to go to the festival together next week?',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l4-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '約束します。指切りしましょう、コトハさん。', labelZh: '我答應。我們打勾勾吧，Kotoha。', labelEn: 'I promise. Let us link pinkies, Kotoha.', replyJa: '指切り、ですね。……嘘ついたら、神様に叱られますよ。', replyZh: '打勾勾呢。……說謊的話，會被神明罵喔。', replyEn: 'A pinky promise. ...If you lie, the gods will scold you.' },
      { id: 'kotoha-daily-l4-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、約束です。楽しみですね。', labelZh: '好，約好了。真期待。', labelEn: 'Yes, it is a promise. I look forward to it.', replyJa: '私も楽しみです。浴衣、着ていきましょうか。', replyZh: '我也很期待。要不要穿浴衣去呢。', replyEn: 'I look forward to it too. Shall I wear a yukata?' },
      { id: 'kotoha-daily-l4-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '約束は、破るためにあるものですよね。', labelZh: '約定就是拿來打破的吧。', labelEn: 'Promises are made to be broken, right?', replyJa: '……そんな約束は、私はしません。', replyZh: '……那樣的約定，我不會做。', replyEn: '...That is not a promise I would make.', tsukkomiZh: 'コトハ認真地看著你：「{playerName}との約束は、全部守りたいんです。」', tsukkomiEn: 'Kotoha looks at you seriously: "I want to keep every promise I make with you, {playerName}."' },
    ],
  },
  {
    id: 'kotoha-daily-l4-6', npcId: 'kotoha', level: 4,
    topicZh: '神社的午後陽光與肩膀', topicEn: 'Afternoon light at the shrine',
    lineJa: '午後の光で桜が金色に光っています。……{playerName}、少しだけ、肩を貸してもらえますか？',
    lineZh: '午後的陽光把櫻花照成金色。……{playerName}，可以借我靠一下肩膀嗎？',
    lineEn: 'The afternoon light turns the blossoms gold. ...{playerName}, may I borrow your shoulder for a little while?',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l4-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'いくらでもどうぞ。光がやわらぐまで、ここにいます。', labelZh: '靠多久都可以。陽光變柔和之前，我都在這裡。', labelEn: 'As long as you like. I will stay here until the light softens.', replyJa: '……ありがとうございます。今日の午後は、一生忘れません。', replyZh: '……謝謝你。今天的午後，我一輩子都不會忘。', replyEn: '...Thank you. I will never forget this afternoon.' },
      { id: 'kotoha-daily-l4-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'どうぞ。少し休みましょう。', labelZh: '請靠吧。稍微休息一下。', labelEn: 'Go ahead. Let us rest a little.', replyJa: 'はい。……あたたかいですね、{playerName}の肩は。', replyZh: '好。……{playerName} 的肩膀好溫暖。', replyEn: 'Yes. ...Your shoulder is warm, {playerName}.' },
      { id: 'kotoha-daily-l4-6-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '肩が凝っているので、やめておきましょう。', labelZh: '我肩膀很僵，還是算了吧。', labelEn: 'My shoulder is stiff, so let us not.', replyJa: 'あ……そうでしたか。無理を言ってごめんなさい。', replyZh: '啊……這樣啊。對不起，提出了任性的要求。', replyEn: 'Ah... I see. Forgive me for asking too much.', tsukkomiZh: 'コトハ把頭靠向柱子：「柱さん、少しだけお願いします……」', tsukkomiEn: 'Kotoha leans her head against a pillar: "Pillar-san, just for a little while..."' },
    ],
  },
```

### Lv5（告白前的親密）6 組：l5-1 ～ l5-6

```ts
  {
    id: 'kotoha-daily-l5-1', npcId: 'kotoha', level: 5,
    topicZh: '明天想說的話', topicEn: 'What she wants to say tomorrow',
    lineJa: '{playerName}、明日、大切な話があります。……今夜は眠れそうにありません。',
    lineZh: '{playerName}，明天我有重要的話想說。……今晚我大概睡不著了。',
    lineEn: '{playerName}, tomorrow I have something important to tell you. ...I do not think I will sleep tonight.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l5-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私も、明日言いたいことがあります。同じ気持ちだといいな。', labelZh: '我明天也有話想說。希望我們的心意一樣。', labelEn: 'I have something to say tomorrow too. I hope our feelings are the same.', replyJa: '……同じ、ですか。神様、どうか明日を早く連れてきてください。', replyZh: '……一樣嗎。神明啊，請讓明天快點到來。', replyEn: '...The same? Gods, please bring tomorrow quickly.' },
      { id: 'kotoha-daily-l5-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、明日必ず来ます。ゆっくり休んでください。', labelZh: '好，我明天一定來。請好好休息。', labelEn: 'Yes, I will surely come tomorrow. Please rest well.', replyJa: 'ありがとうございます。……{playerName}の夢が見られますように。', replyZh: '謝謝你。……願我能夢見 {playerName}。', replyEn: 'Thank you. ...May I dream of you, {playerName}.' },
      { id: 'kotoha-daily-l5-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大切な話なら、今言えばいいじゃないですか。', labelZh: '重要的話，現在說不就好了。', labelEn: 'If it is important, why not say it now?', replyJa: '……今は、まだ心の準備ができていないんです。', replyZh: '……現在，我還沒做好心理準備。', replyEn: '...Right now, my heart is not ready yet.', tsukkomiZh: 'コトハ両手で頬を押さえて：「明日まで待ってください、{playerName}……」', tsukkomiEn: 'Kotoha presses her cheeks with both hands: "Please wait until tomorrow, {playerName}..."' },
    ],
  },
  {
    id: 'kotoha-daily-l5-2', npcId: 'kotoha', level: 5,
    topicZh: '生活日文：好きです', topicEn: 'Everyday Japanese: suki desu',
    lineJa: '「好きです」は、心が相手に向かう言葉です。……練習で、言ってみてもいいですか？　好きです、{playerName}。',
    lineZh: '「好きです」是心向著對方的話。……我可以練習說說看嗎？喜歡你，{playerName}。',
    lineEn: '"Suki desu" is a phrase where the heart turns toward someone. ...May I practice saying it? I like you, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l5-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '練習じゃなくても、受け取ります。私も好きです、コトハさん。', labelZh: '就算不是練習，我也接受。我也喜歡你，Kotoha。', labelEn: 'Even if it is not practice, I accept it. I like you too, Kotoha.', replyJa: '……えっ。あの、明日言うつもりだったのに。でも、嬉しくて泣きそうです。', replyZh: '……咦。那個，我本來打算明天說的。可是我開心得快哭了。', replyEn: '...Eh? I meant to say it tomorrow. But I am so happy I might cry.' },
      { id: 'kotoha-daily-l5-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '上手に言えましたね。覚えました。', labelZh: '說得很好呢。我記住了。', labelEn: 'You said it well. I have memorized it.', replyJa: '……はい。明日、本当の気持ちで言いますからね。', replyZh: '……嗯。明天，我會用真心說的喔。', replyEn: '...Yes. Tomorrow, I will say it with my true feelings.' },
      { id: 'kotoha-daily-l5-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '好きです……桜が、ですよね？', labelZh: '好きです……是指櫻花吧？', labelEn: 'Suki desu... you mean the cherry blossoms, right?', replyJa: '……桜も好きですけど、今のは違います。', replyZh: '……櫻花我也喜歡，但剛才不是那個意思。', replyEn: '...I do like the blossoms, but that is not what I meant just now.', tsukkomiZh: 'コトハ真っ赤になって俯く：「{playerName}の、鈍感……」', tsukkomiEn: 'Kotoha turns bright red and looks down: "You are so dense, {playerName}..."' },
    ],
  },
  {
    id: 'kotoha-daily-l5-3', npcId: 'kotoha', level: 5,
    topicZh: '櫻花樹下的約定', topicEn: 'A promise beneath the cherry tree',
    lineJa: '明日、桜の木の下で待っています。花びらが全部散る前に、来てくださいね。',
    lineZh: '明天，我會在櫻花樹下等你。請在花瓣全部凋落之前來喔。',
    lineEn: 'Tomorrow, I will wait beneath the cherry tree. Please come before all the petals fall.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l5-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '花びらより先に着きます。走ってでも行きます。', labelZh: '我會比花瓣先到。就算用跑的也會去。', labelEn: 'I will arrive before the petals fall. Even if I have to run.', replyJa: 'ふふ、走らなくて大丈夫です。……でも、その気持ちが嬉しいです。', replyZh: '呵呵，不用跑也沒關係。……不過，這份心意讓我很開心。', replyEn: 'Hehe, there is no need to run. ...But that feeling makes me happy.' },
      { id: 'kotoha-daily-l5-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、必ず行きます。', labelZh: '好，我一定會去。', labelEn: 'Yes, I will surely come.', replyJa: '約束ですよ、{playerName}。', replyZh: '約好了喔，{playerName}。', replyEn: 'It is a promise, {playerName}.' },
      { id: 'kotoha-daily-l5-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '明日は忙しいかもしれません。', labelZh: '明天我可能很忙。', labelEn: 'I might be busy tomorrow.', replyJa: '……そうですか。では、花びらと一緒に待ちます。', replyZh: '……這樣啊。那麼，我會和花瓣一起等你。', replyEn: '...I see. Then I will wait together with the petals.', tsukkomiZh: 'コトハ寂しそうに桜を見上げる：「散ってしまっても、待っていますから。」', tsukkomiEn: 'Kotoha looks up at the blossoms wistfully: "Even if they fall, I will be waiting."' },
    ],
  },
  {
    id: 'kotoha-daily-l5-4', npcId: 'kotoha', level: 5,
    topicZh: '生活日文：一緒に', topicEn: 'Everyday Japanese: issho ni',
    lineJa: '「一緒に」は、二人の時間を結ぶ言葉です。……これからも、一緒にいてください、{playerName}。',
    lineZh: '「一緒に」是把兩個人的時間繫在一起的詞。……今後也請和我在一起，{playerName}。',
    lineEn: '"Issho ni" is a phrase that binds two people time together. ...Please stay with me from now on, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l5-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい。一緒に、ずっと一緒にいましょう。', labelZh: '好。一起，我們一直在一起吧。', labelEn: 'Yes. Together — let us stay together always.', replyJa: 'ずっと、ですね。……神様、この言葉を覚えていてください。', replyZh: '一直呢。……神明啊，請記住這句話。', replyEn: 'Always. ...Gods, please remember these words.' },
      { id: 'kotoha-daily-l5-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、一緒にいましょう。', labelZh: '好，我們在一起吧。', labelEn: 'Yes, let us be together.', replyJa: 'ありがとうございます。心があたたかいです。', replyZh: '謝謝你。心裡暖暖的。', replyEn: 'Thank you. My heart feels warm.' },
      { id: 'kotoha-daily-l5-4-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '一緒に……何をしますか？', labelZh: '一起……要做什麼？', labelEn: 'Together... doing what?', replyJa: 'えっ……一緒にいること自体が、大切なんですけど。', replyZh: '咦……在一起這件事本身，就很重要啊。', replyEn: 'Eh... being together itself is what matters.', tsukkomiZh: 'コトハ少し膨れて：「{playerName}、今日は意地悪ですね。」', tsukkomiEn: 'Kotoha pouts a little: "You are being mean today, {playerName}."' },
    ],
  },
  {
    id: 'kotoha-daily-l5-5', npcId: 'kotoha', level: 5,
    topicZh: '她自己的御守', topicEn: 'Her own charm',
    lineJa: 'これは、私がずっと持っていた御守です。……{playerName}に預けてもいいですか？　私の心ごと。',
    lineZh: '這是我一直帶著的御守。……可以託付給 {playerName} 嗎？連同我的心一起。',
    lineEn: 'This is the charm I have always carried. ...May I entrust it to you, {playerName}? Together with my heart.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l5-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大切に預かります。私の心も、コトハさんに預けます。', labelZh: '我會好好保管。我的心，也託付給 Kotoha。', labelEn: 'I will keep it safe. And I entrust my heart to you, Kotoha.', replyJa: '……交換、ですね。では私たちは、もう離れられませんね。', replyZh: '……是交換呢。那麼我們，已經分不開了。', replyEn: '...An exchange. Then we can never be parted now.' },
      { id: 'kotoha-daily-l5-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。大切にします。', labelZh: '謝謝你。我會珍惜的。', labelEn: 'Thank you. I will treasure it.', replyJa: 'はい。神様も、きっと見守ってくださいます。', replyZh: '嗯。神明也一定會守護我們的。', replyEn: 'Yes. The gods will surely watch over us.' },
      { id: 'kotoha-daily-l5-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '預かるだけなら、返さないといけませんね。', labelZh: '只是保管的話，就得還你呢。', labelEn: 'If I am only holding it, I will have to return it.', replyJa: '……返さなくて、いいんですよ。ずっと持っていてください。', replyZh: '……不用還喔。請你一直帶著。', replyEn: '...You do not have to return it. Please keep it always.', tsukkomiZh: 'コトハ御守をあなたの手にそっと握らせる：「返品は受け付けませんから。」', tsukkomiEn: 'Kotoha gently closes your hand around the charm: "No returns accepted."' },
    ],
  },
  {
    id: 'kotoha-daily-l5-6', npcId: 'kotoha', level: 5,
    topicZh: '告白前的心跳', topicEn: 'Heartbeat before the confession',
    lineJa: '聞こえますか、{playerName}。私の心臓、こんなに速く鳴るのは初めてです。……明日が、待ち遠しいです。',
    lineZh: '聽得見嗎，{playerName}。我的心跳這麼快，是第一次。……我好期待明天。',
    lineEn: 'Can you hear it, {playerName}? My heart has never beaten this fast. ...I cannot wait for tomorrow.',
    emotion: 'blush',
    options: [
      { id: 'kotoha-daily-l5-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私の心臓も同じです。明日、桜の下で会いましょう。', labelZh: '我的心跳也一樣。明天，在櫻花樹下見吧。', labelEn: 'My heart is the same. Tomorrow, let us meet beneath the blossoms.', replyJa: 'はい。……{playerName}、大好きです。あ、明日言うはずだったのに。', replyZh: '好。……{playerName}，我好喜歡你。啊，本來打算明天說的。', replyEn: 'Yes. ...{playerName}, I love you. Ah, I was supposed to say that tomorrow.' },
      { id: 'kotoha-daily-l5-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '私も明日が楽しみです。', labelZh: '我也期待明天。', labelEn: 'I look forward to tomorrow too.', replyJa: 'ふふ、では今夜は良い夢を見ましょうね。', replyZh: '呵呵，那麼今晚我們都做個好夢吧。', replyEn: 'Hehe, then let us both have good dreams tonight.' },
      { id: 'kotoha-daily-l5-6-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '心臓が速いなら、病院に行ったほうが……。', labelZh: '心跳快的話，要不要去醫院……', labelEn: 'If your heart is racing, perhaps a hospital...', replyJa: '病気じゃありません。……{playerName}のせいですよ。', replyZh: '不是生病。……是 {playerName} 的錯喔。', replyEn: 'It is not an illness. ...It is your fault, {playerName}.', tsukkomiZh: 'コトハ頬を膨らませて：「責任、取ってくださいね。」', tsukkomiEn: 'Kotoha puffs her cheeks: "Please take responsibility."' },
    ],
  },
```

## 統計

- 開場白：8 句（早上／白天／隔天回來／久未回來各 2 句）
- 日常對話組：28 組（Lv1 5 組、Lv2 5 組、Lv3 6 組、Lv4 6 組、Lv5 6 組）
- 生活日文學習點：10 組（おはようございます、おみくじ、お疲れ様です、気をつけて、〜てもいいですか、夢、そばにいてください、約束、好きです、一緒に——約每 3 組 1 個）
- 總句數估計：開場白 8 句＋每組 8 行（line 1＋option label/reply 6＋tsukkomi 1）× 28 組 ＝ 232 行對話（每行含日／繁中／英三語版）

---

# 戀愛島 momo 新增日常對話

角色：粉色雙馬尾，活潑元氣、愛帶路導覽，語尾常帶感嘆。場景：心動廣場、紅橋。
本檔為新增內容：開場白 8 句、日常對話組 28 組（Lv1 補 5 組、Lv2 補 5 組、Lv3 6 組、Lv4 6 組、Lv5 6 組），格式比照 `src/data/love/dailyChats/momo.ts` 既有物件寫法，可直接併入 `MOMO_DAILY_CHATS` 陣列。

## 開場白（8 句）

### 早上

1. **日文**：おはよう、{playerName}！　今日も心動広場の案内、モモに任せてねっ！
   **繁中**：早安，{playerName}！今天心動廣場的導覽也交給 Momo 喔！
   **英文**：Good morning, {playerName}! Leave the plaza tour to me again today!
2. **日文**：あっ、{playerName}だ！　朝の紅い橋、空気がきらきらしてて気持ちいいよー！
   **繁中**：啊，是 {playerName}！早上的紅橋空氣亮晶晶的，好舒服喔——！
   **英文**：Oh, {playerName}! The morning air on the red bridge sparkles — it feels so nice!

### 白天

1. **日文**：こんにちは、{playerName}！　昼の広場は噴水が虹色に光るんだよ、見に行こっ！
   **繁中**：你好，{playerName}！白天的廣場噴水會閃著彩虹色的光喔，去看吧！
   **英文**：Hello, {playerName}! The plaza fountain sparkles with rainbows in the daytime — let us go see!
2. **日文**：わあ、{playerName}！　午後の案内もモモに任せてね！　うれしくて跳んじゃう！
   **繁中**：哇，{playerName}！下午的導覽也交給 Momo 喔！開心得要跳起來了！
   **英文**：Wow, {playerName}! Leave the afternoon tour to me too! I am so happy I could jump!

### 隔天回來

1. **日文**：{playerName}、おかえり！　昨日言ってた場所、今日こそ案内するねっ！
   **繁中**：{playerName}，歡迎回來！昨天說好的地方，今天一定要帶你去喔！
   **英文**：{playerName}, welcome back! Today I will finally show you the place I mentioned yesterday!
2. **日文**：やったー、{playerName}だ！　モモね、朝からずっと広場で待ってたんだよ！
   **繁中**：太好了，是 {playerName}！Momo 從早上就一直在廣場等你喔！
   **英文**：Yay, it is {playerName}! I have been waiting in the plaza since morning!

### 久未回來（3 天以上）

1. **日文**：{playerName}……！？　久しぶり！　モモ、毎日橋の上で探してたんだからねっ！
   **繁中**：{playerName}……！？好久不見！Momo 每天都在橋上找你喔！
   **英文**：{playerName}...!? Long time no see! I looked for you on the bridge every day!
2. **日文**：わーん、{playerName}だぁ！　会えなくて寂しかったよぉ……今日は絶対、離さないからね！
   **繁中**：哇啊，是 {playerName}！見不到你好寂寞喔……今天絕對不放你走！
   **英文**：Waaah, {playerName}! I missed you so much... Today I am not letting you go!

## 日常對話組（28 組）

```ts
  {
    id: 'momo-daily-l1-4', npcId: 'momo', level: 1,
    topicZh: '噴水池的許願硬幣', topicEn: 'A wish coin in the fountain',
    lineJa: 'ねえ{playerName}、噴水池にコインを投げると願いが叶うって知ってる？',
    lineZh: '欸 {playerName}，你知道往噴水池丟硬幣許願會成真嗎？',
    lineEn: 'Hey {playerName}, did you know tossing a coin into the fountain makes wishes come true?',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l1-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモと一緒に願い事をしたいです。', labelZh: '我想和 Momo 一起許願。', labelEn: 'I want to make a wish together with you.', replyJa: 'えっ、モモと……？　じゃあせーので投げよっ！　願いは内緒ね！', replyZh: '咦，和 Momo……？那一起數一二三丟喔！願望要保密喔！', replyEn: 'With me...? Then let us toss on three! Keep the wish secret!' },
      { id: 'momo-daily-l1-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'へえ、試してみます。', labelZh: '喔，我試試看。', labelEn: 'Oh, I will give it a try.', replyJa: 'うんうん！　真ん中を狙うと叶いやすいんだって！', replyZh: '嗯嗯！聽說瞄準正中央比較容易實現喔！', replyEn: 'Yes! Aim for the center and it works better, they say!' },
      { id: 'momo-daily-l1-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'コイン、拾って帰ってもいいですか？', labelZh: '硬幣可以撿回家嗎？', labelEn: 'Can I fish the coins out and take them home?', replyJa: 'だめだよーっ！　それはみんなの願いなんだから！', replyZh: '不行啦——！那是大家的願望耶！', replyEn: 'No way! Those are everyone wishes!', tsukkomiZh: 'モモ張開雙手擋在噴水池前：「モモの願いも入ってるんだから、絶対ダメ！」', tsukkomiEn: 'Momo spreads her arms in front of the fountain: "My wish is in there too, so absolutely not!"' },
    ],
  },
  {
    id: 'momo-daily-l1-5', npcId: 'momo', level: 1,
    topicZh: '生活日文：あっち・こっち', topicEn: 'Everyday Japanese: acchi and kocchi',
    lineJa: '案内のコツ教えるね！　「あっち」はあちら、「こっち」はこちらだよっ！',
    lineZh: '教你帶路的小訣竅喔！「あっち」是那邊、「こっち」是這邊喔！',
    lineEn: 'A guiding tip for you! "Acchi" means over there, and "kocchi" means over here!',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l1-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、モモはこっちに来てください。', labelZh: '那 Momo 請到這邊來。', labelEn: 'Then please come over here, Momo.', replyJa: 'はーい、こっちこっち！　……あれ、モモが案内されちゃった！', replyZh: '好——的，這邊這邊！……咦，變成 Momo 被帶路了！', replyEn: 'Okay, over here! ...Wait, now I am the one being guided!' },
      { id: 'momo-daily-l1-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'あっちとこっち、覚えました。', labelZh: '那邊和這邊，我記住了。', labelEn: 'Over there and over here — memorized.', replyJa: 'その調子！　これで迷子になっても大丈夫だね！', replyZh: '就是這樣！這樣就算迷路也沒問題了！', replyEn: 'That is the spirit! Now you will be fine even if you get lost!' },
      { id: 'momo-daily-l1-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'あっち…って、熱いってことですか？', labelZh: '「あっち」……是「好燙」的意思嗎？', labelEn: 'Acchi... does it mean hot?', replyJa: 'ぶーっ、それは「あつい」！　音が似てるだけだよー！', replyZh: '噗——那是「あつい（燙）」！只是發音很像啦！', replyEn: 'Bzzt, that is "atsui"! They only sound alike!', tsukkomiZh: 'モモ指著紅橋：「あっちは橋！熱くないよ、たぶん！」', tsukkomiEn: 'Momo points at the red bridge: "Over there is the bridge! It is not hot, probably!"' },
    ],
  },
  {
    id: 'momo-daily-l1-6', npcId: 'momo', level: 1,
    topicZh: '歪掉的雙馬尾緞帶', topicEn: 'The crooked twin-tail ribbon',
    lineJa: 'あれれ、モモのリボン、今日も元気に跳ねてる？　朝から走り回っちゃって！',
    lineZh: '咦咦，Momo 的緞帶今天也很有精神地翹著嗎？從早上就跑來跑去的！',
    lineEn: 'Huh, is my ribbon bouncing around again today? I have been running around since morning!',
    emotion: 'surprise',
    options: [
      { id: 'momo-daily-l1-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '少し曲がってます。直してあげましょうか？', labelZh: '有一點歪。我幫你調整好嗎？', labelEn: 'It is a little crooked. Shall I fix it for you?', replyJa: 'えっ……う、うん。お願い。……近いね、えへへ。', replyZh: '咦……嗯、嗯。拜託你了。……好近喔，嘿嘿。', replyEn: 'Oh... o-okay. Please. ...You are close, hehe.' },
      { id: 'momo-daily-l1-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '元気でモモらしいですよ。', labelZh: '很有精神，很有 Momo 的風格喔。', labelEn: 'It is lively, very much like you.', replyJa: 'でしょでしょ！　リボンもモモも元気いっぱいだよっ！', replyZh: '對吧對吧！緞帶和 Momo 都元氣滿滿喔！', replyEn: 'Right, right! Both my ribbon and I are full of energy!' },
      { id: 'momo-daily-l1-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そのリボン、触角みたいですね。', labelZh: '那個緞帶好像觸角喔。', labelEn: 'That ribbon looks like antennae.', replyJa: 'しょ、触角！？　モモは虫じゃないよーっ！', replyZh: '觸、觸角！？Momo 不是蟲啦——！', replyEn: 'A-antennae!? I am not a bug!', tsukkomiZh: 'モモ按住雙馬尾：「這是可愛的雙馬尾！不是用來探路的啦！」', tsukkomiEn: 'Momo holds down her twin tails: "These are cute twin tails! They are not for sensing the road!"' },
    ],
  },
  {
    id: 'momo-daily-l1-7', npcId: 'momo', level: 1,
    topicZh: '生活日文：おなかすいた', topicEn: 'Everyday Japanese: onaka suita',
    lineJa: 'ぐぅ〜……あっ、今の聞こえた？　「おなかすいた」って、お腹が空いたってことだよ。',
    lineZh: '咕嚕——……啊，你聽到了嗎？「おなかすいた」就是肚子餓了的意思喔。',
    lineEn: 'Grrr... Oh, did you hear that? "Onaka suita" means I am hungry.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l1-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、広場の屋台に一緒に行きましょう。', labelZh: '那一起去廣場的攤販吧。', labelEn: 'Then let us go to the plaza food stalls together.', replyJa: 'やったー！　モモおすすめのクレープ屋さん、案内するねっ！', replyZh: '太好了！Momo 帶你去推薦的可麗餅攤喔！', replyEn: 'Yay! I will guide you to my favorite crepe stall!' },
      { id: 'momo-daily-l1-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'おなかすいた、ですね。覚えました。', labelZh: '肚子餓了，對吧。我記住了。', labelEn: 'Hungry, right. Memorized.', replyJa: 'うん！　でも覚えるだけじゃお腹は膨れないよー！', replyZh: '嗯！不過光記住肚子不會飽喔——！', replyEn: 'Yes! But memorizing alone will not fill your stomach!' },
      { id: 'momo-daily-l1-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'お腹の音、演奏みたいでしたね。', labelZh: '肚子的聲音好像在演奏喔。', labelEn: 'Your stomach sounded like a performance.', replyJa: 'もーっ、聞かなかったことにしてよー！', replyZh: '吼——當作沒聽到啦！', replyEn: 'Geez, pretend you did not hear it!', tsukkomiZh: 'モモ抱著肚子：「アンコールはなし！早く屋台行こ！」', tsukkomiEn: 'Momo hugs her stomach: "No encore! Let us hurry to the stalls!"' },
    ],
  },
  {
    id: 'momo-daily-l1-8', npcId: 'momo', level: 1,
    topicZh: '紅橋欄杆上的小鳥', topicEn: 'The little bird on the bridge railing',
    lineJa: 'しーっ、{playerName}。紅い橋の手すりに小鳥が止まってるよ。かわいいでしょ？',
    lineZh: '噓——，{playerName}。紅橋的欄杆上停著一隻小鳥。很可愛吧？',
    lineEn: 'Shh, {playerName}. A little bird is perched on the red bridge railing. Cute, right?',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l1-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモみたいに元気な小鳥ですね。', labelZh: '是跟 Momo 一樣有精神的小鳥呢。', labelEn: 'It is a lively little bird, just like you.', replyJa: 'えへへ、モモもあんなふうに跳ね回ってる？　……否定できない！', replyZh: '嘿嘿，Momo 也像那樣蹦蹦跳跳的嗎？……無法否認！', replyEn: 'Hehe, do I hop around like that too? ...I cannot deny it!' },
      { id: 'momo-daily-l1-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '本当だ。写真を撮りましょうか。', labelZh: '真的耶。要拍照嗎？', labelEn: 'You are right. Shall we take a photo?', replyJa: 'うん！　でもフラッシュはなしだよ、びっくりしちゃうからね。', replyZh: '嗯！不過不能開閃光燈喔，會嚇到牠的。', replyEn: 'Yes! But no flash — it would startle the bird.' },
      { id: 'momo-daily-l1-8-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'わーっ！　鳥だー！', labelZh: '哇——！是鳥耶——！', labelEn: 'Waaah! A bird!', replyJa: 'あーっ、逃げちゃった！　しーって言ったのにー！', replyZh: '啊——飛走了！人家明明說了噓——！', replyEn: 'Ah, it flew away! I said shh!', tsukkomiZh: 'モモ看著天空揮手：「バイバーイ！次は{playerName}を置いて来てねー！」', tsukkomiEn: 'Momo waves at the sky: "Bye-bye! Next time I will come without {playerName}!"' },
    ],
  },
  {
    id: 'momo-daily-l2-4', npcId: 'momo', level: 2,
    topicZh: '迷路的客人', topicEn: 'The lost visitor',
    lineJa: 'さっきね、迷子の子を案内したんだ。泣いてたけど、最後は笑ってくれたよ！',
    lineZh: '剛剛啊，我帶了一個迷路的孩子。本來在哭，最後笑了喔！',
    lineEn: 'Earlier I guided a lost kid. The kid was crying, but smiled at the end!',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l2-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモの案内なら、誰でも笑顔になりますね。', labelZh: '只要是 Momo 帶路，誰都會笑出來呢。', labelEn: 'With your guidance, anyone ends up smiling.', replyJa: 'えへへ……{playerName}の笑顔も、モモが守るからねっ！', replyZh: '嘿嘿……{playerName} 的笑容，Momo 也會守護喔！', replyEn: 'Hehe... I will protect your smile too, {playerName}!' },
      { id: 'momo-daily-l2-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'よかったですね。お疲れさまです。', labelZh: '太好了。辛苦你了。', labelEn: 'That is good to hear. Nice work.', replyJa: 'ありがとう！　案内係のやりがいってやつだね！', replyZh: '謝謝！這就是導覽員的成就感呢！', replyEn: 'Thank you! That is the joy of being a guide!' },
      { id: 'momo-daily-l2-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'モモが迷子になったんじゃないですか？', labelZh: '該不會是 Momo 自己迷路了吧？', labelEn: 'Were you the one who got lost?', replyJa: 'ち、違うよ！　モモはこの島の地図、全部頭に入ってるもん！', replyZh: '才、才不是！Momo 把這座島的地圖全記在腦子裡了！', replyEn: 'N-no! I have the whole island map memorized!', tsukkomiZh: 'モモ叉腰：「……たまに近道で迷うけど、それは内緒！」', tsukkomiEn: 'Momo puts her hands on her hips: "...I do get lost on shortcuts sometimes, but that is a secret!"' },
    ],
  },
  {
    id: 'momo-daily-l2-5', npcId: 'momo', level: 2,
    topicZh: '生活日文：きをつけて', topicEn: 'Everyday Japanese: ki wo tsukete',
    lineJa: '橋の段差、気をつけてね！　「きをつけて」は、注意してって意味だよ。',
    lineZh: '橋上的階梯小心喔！「きをつけて」是「小心、注意」的意思喔。',
    lineEn: 'Watch the step on the bridge! "Ki wo tsukete" means be careful.',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l2-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ありがとう。モモも、きをつけてね。', labelZh: '謝謝。Momo 也要小心喔。', labelEn: 'Thank you. You be careful too, Momo.', replyJa: 'うん！　お互いに言い合うの、なんかいいね。えへへ。', replyZh: '嗯！互相這樣說，感覺真好。嘿嘿。', replyEn: 'Yes! Saying it to each other feels nice. Hehe.' },
      { id: 'momo-daily-l2-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、気をつけます。', labelZh: '好，我會小心的。', labelEn: 'Okay, I will be careful.', replyJa: 'よしよし！　転んだらモモが起こしてあげるからね。', replyZh: '乖乖！跌倒的話 Momo 會扶你起來喔。', replyEn: 'Good! If you fall, I will help you up.' },
      { id: 'momo-daily-l2-5-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'きをつけて…木をつけて？　木を付けますか？', labelZh: '「きをつけて」……是把木頭裝上去嗎？', labelEn: 'Ki wo tsukete... attach a tree?', replyJa: 'ぶーっ！　木は付けないよ！　気を付けるの、気！', replyZh: '噗——！不是裝木頭啦！是「気」，注意的「気」！', replyEn: 'Bzzt! No trees! It is "ki", as in pay attention!', tsukkomiZh: 'モモ指著階梯：「木を付ける前に、足元見て！」', tsukkomiEn: 'Momo points at the step: "Before attaching any trees, watch your feet!"' },
    ],
  },
  {
    id: 'momo-daily-l2-6', npcId: 'momo', level: 2,
    topicZh: '廣場的街頭藝人', topicEn: 'The plaza street performer',
    lineJa: '見て見て{playerName}！　広場で大道芸やってる！　ジャグリングすごーい！',
    lineZh: '你看你看 {playerName}！廣場有人在街頭表演！雜耍好厲害——！',
    lineEn: 'Look look, {playerName}! A street performer in the plaza! The juggling is amazing!',
    emotion: 'surprise',
    options: [
      { id: 'momo-daily-l2-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモの笑顔のほうが、ずっと見ていたいです。', labelZh: '比起表演，我更想一直看 Momo 的笑容。', labelEn: 'I would rather keep watching your smile.', replyJa: 'えっ……そ、そんなこと言われたら、芸が見れないよぉ。', replyZh: '咦……被、被這樣說，就沒辦法專心看表演了啦。', replyEn: 'Oh... if you say that, I cannot focus on the show.' },
      { id: 'momo-daily-l2-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'すごいですね。近くで見ましょう。', labelZh: '好厲害。去近一點看吧。', labelEn: 'Amazing. Let us watch from closer up.', replyJa: 'うん！　あっちの場所、よく見えるんだ。ついてきて！', replyZh: '嗯！那邊的位置看得很清楚。跟我來！', replyEn: 'Yes! That spot has a great view. Follow me!' },
      { id: 'momo-daily-l2-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'モモもあれくらいできるんじゃないですか？', labelZh: 'Momo 應該也做得到那種程度吧？', labelEn: 'You could probably do that too, right?', replyJa: 'む、無理だよ！　モモはボールを三つとも落とす自信がある！', replyZh: '做、做不到啦！Momo 有信心三顆球全部掉地上！', replyEn: 'N-no way! I am confident I would drop all three balls!', tsukkomiZh: 'モモ比著雙馬尾：「モモの芸は案内！ジャグリングは専門家に任せよ！」', tsukkomiEn: 'Momo gestures at her twin tails: "My act is guiding! Leave juggling to the professionals!"' },
    ],
  },
  {
    id: 'momo-daily-l2-7', npcId: 'momo', level: 2,
    topicZh: '生活日文：だいじょうぶ？', topicEn: 'Everyday Japanese: daijoubu?',
    lineJa: 'ねえ{playerName}、顔色よくないよ？　「だいじょうぶ？」って聞かれたら、なんて答える？',
    lineZh: '欸 {playerName}，你臉色不太好喔？被問「だいじょうぶ？（沒事吧？）」要怎麼回答？',
    lineEn: 'Hey {playerName}, you look pale. If someone asks "daijoubu?", how do you answer?',
    emotion: 'sad',
    options: [
      { id: 'momo-daily-l2-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモが心配してくれるなら、もう大丈夫です。', labelZh: '有 Momo 擔心我，我已經沒事了。', labelEn: 'If you are worried about me, I am already fine.', replyJa: 'もーっ、心配して損した……ううん、よかった。ほんとによかった。', replyZh: '吼——白擔心了……不對，太好了。真的太好了。', replyEn: 'Geez, worrying for nothing... no, I am glad. Really glad.' },
      { id: 'momo-daily-l2-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '大丈夫です。少し疲れただけです。', labelZh: '沒事，只是有一點累。', labelEn: 'I am fine. Just a little tired.', replyJa: 'そっか。じゃあベンチで休も！　モモが隣にいるからね。', replyZh: '這樣啊。那去長椅休息吧！Momo 會在旁邊喔。', replyEn: 'I see. Then let us rest on the bench! I will be right beside you.' },
      { id: 'momo-daily-l2-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'だいじょうぶ…って、大丈夫なふりですか？', labelZh: '「だいじょうぶ」……是假裝沒事的意思嗎？', labelEn: 'Daijoubu... means pretending to be fine?', replyJa: '違うよー！　無理してるなら、ちゃんと言ってよね！', replyZh: '不是啦——！如果你在逞強，要好好說出來喔！', replyEn: 'No! If you are pushing yourself, say so properly!', tsukkomiZh: 'モモ拉著你的袖子：「モモの前では、ふりしなくていいんだから！」', tsukkomiEn: 'Momo tugs your sleeve: "You do not have to pretend in front of me!"' },
    ],
  },
  {
    id: 'momo-daily-l2-8', npcId: 'momo', level: 2,
    topicZh: '雨天的小傘', topicEn: 'A small umbrella on a rainy day',
    lineJa: 'あっ、雨だ！　{playerName}、モモの傘に入って！　ちょっと小さいけどねっ！',
    lineZh: '啊，下雨了！{playerName}，進來 Momo 的傘裡！雖然有點小啦！',
    lineEn: 'Oh, rain! {playerName}, get under my umbrella! It is a bit small though!',
    emotion: 'surprise',
    options: [
      { id: 'momo-daily-l2-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ありがとう。……モモの肩、濡れてますよ。', labelZh: '謝謝。……Momo 的肩膀濕了喔。', labelEn: 'Thank you. ...Your shoulder is getting wet.', replyJa: 'えっ、ほんとだ。……じゃあ、もっとくっついていい？', replyZh: '咦，真的耶。……那可以再靠過來一點嗎？', replyEn: 'Oh, you are right. ...Then can I come a little closer?' },
      { id: 'momo-daily-l2-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '助かります。ありがとう。', labelZh: '幫大忙了，謝謝。', labelEn: 'That helps a lot. Thank you.', replyJa: 'どういたしまして！　雨の日案内もモモにお任せ！', replyZh: '不客氣！雨天的導覽也交給 Momo！', replyEn: 'You are welcome! Rainy-day guiding is my specialty too!' },
      { id: 'momo-daily-l2-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '小さい傘ですね。もっと大きいのはないですか？', labelZh: '傘好小喔。沒有大一點的嗎？', labelEn: 'What a small umbrella. Do you have a bigger one?', replyJa: 'むーっ！　せっかく入れてあげたのにー！', replyZh: '哼——！人家特地讓你進來的說——！', replyEn: 'Hmph! And I let you in, too!', tsukkomiZh: 'モモ把傘往自己那邊挪：「じゃあ半分だけ！肩は自分で守って！」', tsukkomiEn: 'Momo shifts the umbrella toward herself: "Then only half! Protect your own shoulder!"' },
    ],
  },
  {
    id: 'momo-daily-l3-1', npcId: 'momo', level: 3,
    topicZh: '今天會不會來', topicEn: 'Wondering if you will come today',
    lineJa: 'ねえ{playerName}……モモね、朝起きるとまず「今日来てくれるかな」って考えちゃうの。',
    lineZh: '欸 {playerName}……Momo 啊，早上起床第一件事就是想「今天你會來嗎」。',
    lineEn: 'Hey {playerName}... When I wake up, the first thing I think is "will you come today?"',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l3-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '毎日来ます。モモに会いに。', labelZh: '我每天都會來。為了見 Momo。', labelEn: 'I will come every day. To see you.', replyJa: '……ほんと？　じゃあモモ、毎朝リボンを一番かわいく結ぶねっ！', replyZh: '……真的嗎？那 Momo 每天早上都要把緞帶綁得最可愛喔！', replyEn: '...Really? Then I will tie my ribbon the cutest way every morning!' },
      { id: 'momo-daily-l3-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'できるだけ来ますね。', labelZh: '我會盡量來喔。', labelEn: 'I will come as much as I can.', replyJa: 'うん、無理はしないでね。でも、待ってるから。', replyZh: '嗯，不要勉強喔。不過，我會等你的。', replyEn: 'Okay, do not push yourself. But I will be waiting.' },
      { id: 'momo-daily-l3-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '来るかどうかは、その日の気分です。', labelZh: '來不來要看當天的心情。', labelEn: 'Whether I come depends on my mood that day.', replyJa: 'えーっ、気分！？　モモの朝の楽しみなのにー！', replyZh: '咦——心情！？那可是 Momo 早上的期待耶——！', replyEn: 'What, your mood!? That is my morning joy!', tsukkomiZh: 'モモ鼓起臉頰：「じゃあモモが毎朝、気分を良くする魔法をかけるから！」', tsukkomiEn: 'Momo puffs her cheeks: "Then I will cast a good-mood spell on you every morning!"' },
    ],
  },
  {
    id: 'momo-daily-l3-2', npcId: 'momo', level: 3,
    topicZh: '生活日文：まってたよ', topicEn: 'Everyday Japanese: matteta yo',
    lineJa: '「まってたよ」って、待ってたって意味。モモ、{playerName}には毎日言いたいの。',
    lineZh: '「まってたよ」是「我一直在等你」的意思。Momo 每天都想對 {playerName} 說。',
    lineEn: '"Matteta yo" means I was waiting for you. I want to say it to you every day, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l3-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ただいま、モモ。待っててくれてありがとう。', labelZh: '我回來了，Momo。謝謝你等我。', labelEn: 'I am back, Momo. Thank you for waiting.', replyJa: 'おかえり！　……このやりとり、すごく好き。毎日しよ？', replyZh: '歡迎回來！……我好喜歡這樣的對話。每天都這樣好嗎？', replyEn: 'Welcome back! ...I love this exchange. Shall we do it every day?' },
      { id: 'momo-daily-l3-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'まってたよ、ですね。覚えました。', labelZh: '「まってたよ」，對吧。我記住了。', labelEn: 'Matteta yo, right. Memorized.', replyJa: 'うん！　次は{playerName}がモモに言ってね？', replyZh: '嗯！下次換 {playerName} 對 Momo 說喔？', replyEn: 'Yes! Next time you say it to me, okay?' },
      { id: 'momo-daily-l3-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'まってたよ…って、待たせた謝りですか？', labelZh: '「まってたよ」……是讓人久等的道歉嗎？', labelEn: 'Matteta yo... is that an apology for making someone wait?', replyJa: '逆だよ逆！　待ってたのはモモのほう！', replyZh: '相反啦相反！在等的是 Momo 這邊！', replyEn: 'It is the opposite! I am the one who waited!', tsukkomiZh: 'モモ跺腳：「もう、ロマンチックな場面だったのに！」', tsukkomiEn: 'Momo stomps her foot: "Geez, that was supposed to be a romantic moment!"' },
    ],
  },
  {
    id: 'momo-daily-l3-3', npcId: 'momo', level: 3,
    topicZh: '第一個想告訴的人', topicEn: 'The first person I want to tell',
    lineJa: '紅い橋の夕日がすごくきれいな日ね、真っ先に{playerName}に教えたくなるの。なんでだろう？',
    lineZh: '紅橋夕陽特別漂亮的日子，我第一個就想告訴 {playerName}。為什麼呢？',
    lineEn: 'On days when the sunset from the red bridge is extra pretty, you are the first person I want to tell. Why is that?',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l3-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕も、きれいなものを見るとモモを思い出します。', labelZh: '我也是，看到漂亮的東西就會想起 Momo。', labelEn: 'Me too — beautiful things remind me of you.', replyJa: '……っ！　それ、すごくうれしい。じゃあ夕日、今日も一緒に見よ？', replyZh: '……！這句話讓我好開心。那夕陽，今天也一起看好嗎？', replyEn: '...! That makes me so happy. Then let us watch the sunset together today too.' },
      { id: 'momo-daily-l3-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '案内係の職業病じゃないですか？', labelZh: '是不是導覽員的職業病啊？', labelEn: 'Maybe it is a guide occupational habit?', replyJa: 'うーん、他の人には思わないんだけどなぁ……', replyZh: '嗯——可是對其他人不會這樣想耶……', replyEn: 'Hmm, I do not feel that way about anyone else though...' },
      { id: 'momo-daily-l3-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '夕日は毎日見れますよ。', labelZh: '夕陽每天都看得到喔。', labelEn: 'You can see the sunset every day.', replyJa: 'もう！　そういうことじゃないのにー！', replyZh: '吼！人家不是那個意思啦——！', replyEn: 'Geez! That is not what I mean!', tsukkomiZh: 'モモ小聲說：「毎日見れる夕日でも、あなたと見たい日があるの……」', tsukkomiEn: 'Momo murmurs: "Even if the sunset is there every day, some days I want to see it with you..."' },
    ],
  },
  {
    id: 'momo-daily-l3-4', npcId: 'momo', level: 3,
    topicZh: '跟其他導覽員聊天', topicEn: 'Chatting with another guide',
    lineJa: '……さっき、他の案内係の子と楽しそうに話してたね。モモの案内、飽きちゃった？',
    lineZh: '……剛剛你跟其他導覽員聊得很開心呢。Momo 的導覽，你膩了嗎？',
    lineEn: '...You looked like you were having fun chatting with another guide earlier. Are you bored of my tours?',
    emotion: 'sad',
    options: [
      { id: 'momo-daily-l3-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '道を聞いただけです。案内はモモが一番です。', labelZh: '我只是問路而已。導覽還是 Momo 最棒。', labelEn: 'I was only asking for directions. You are the best guide.', replyJa: 'ほ、ほんと？　……えへへ、じゃあ許してあげる！', replyZh: '真、真的嗎？……嘿嘿，那原諒你！', replyEn: 'R-really? ...Hehe, then I forgive you!' },
      { id: 'momo-daily-l3-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '少し話しただけですよ。', labelZh: '只是聊了一下而已喔。', labelEn: 'We only talked a little.', replyJa: 'ふーん……まあ、いいけど。モモのことも忘れないでね。', replyZh: '哼嗯……好啦，可以啦。不過不要忘記 Momo 喔。', replyEn: 'Hmm... fine, I guess. Just do not forget about me.' },
      { id: 'momo-daily-l3-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'あの子の案内も面白かったですよ。', labelZh: '那個孩子的導覽也很有趣喔。', labelEn: 'Her tour was interesting too.', replyJa: '……へえ。そうなんだ。モモはもういいんだね。', replyZh: '……喔。是這樣啊。那 Momo 就不需要了呢。', replyEn: '...Oh. I see. So you do not need me anymore.', tsukkomiZh: 'モモ轉身就走，雙馬尾垂了下來：「……嘘、置いていかないで。すぐ戻ってきて謝って！」', tsukkomiEn: 'Momo turns away, twin tails drooping: "...Just kidding, do not leave me. Come back and apologize right now!"' },
    ],
  },
  {
    id: 'momo-daily-l3-5', npcId: 'momo', level: 3,
    topicZh: '生活日文：やきもち', topicEn: 'Everyday Japanese: yakimochi',
    lineJa: '「やきもち」って知ってる？　好きな人が他の人と仲良くしてると、もやもやすることだよ。',
    lineZh: '你知道「やきもち」嗎？就是喜歡的人跟別人很要好時，心裡悶悶的感覺喔。',
    lineEn: 'Do you know "yakimochi"? It is that uneasy feeling when someone you like gets close to another person.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l3-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'モモがやきもちを焼く相手は、僕ですか？', labelZh: '讓 Momo 吃醋的對象，是我嗎？', labelEn: 'Am I the one you get jealous over?', replyJa: '……っ、ち、違うし！　言葉の説明をしてるだけだし！', replyZh: '……才、才不是！人家只是在解釋詞彙而已！', replyEn: '...N-no! I am just explaining the word!' },
      { id: 'momo-daily-l3-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'やきもち、焼き餅みたいな言葉ですね。', labelZh: '「やきもち」，聽起來像烤年糕的詞呢。', labelEn: 'Yakimochi sounds like grilled rice cake.', replyJa: 'あはは、確かに！　でも食べられないやきもちだよ。', replyZh: '哈哈，確實！不過這是不能吃的醋喔。', replyEn: 'Haha, true! But this yakimochi is not edible.' },
      { id: 'momo-daily-l3-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'じゃあ、やきもちを一つください。', labelZh: '那給我一份烤年糕。', labelEn: 'Then one grilled rice cake, please.', replyJa: 'もーっ！　屋台じゃないよ！　モモの気持ちの話だよ！', replyZh: '吼——！這裡不是攤販！是在講 Momo 的心情啦！', replyEn: 'Geez! This is not a food stall! I am talking about my feelings!', tsukkomiZh: 'モモ鼓起臉頰：「……ほら、今まさに焼いてるところ。気づいてよぉ。」', tsukkomiEn: 'Momo puffs her cheeks: "...See, I am jealous right now. Notice it already."' },
    ],
  },
  {
    id: 'momo-daily-l3-6', npcId: 'momo', level: 3,
    topicZh: '秘密手帳的名字', topicEn: 'The name in the secret notebook',
    lineJa: 'モモの案内手帳ね、大事な人の名前を書くページがあるの。……誰の名前か、当ててみて？',
    lineZh: 'Momo 的導覽手帳啊，有一頁是寫重要的人的名字。……猜猜看是誰的名字？',
    lineEn: 'My guide notebook has a page for writing the name of someone important. ...Guess whose name it is?',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l3-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕の名前だったら、うれしいです。', labelZh: '如果是我名字，我會很開心。', labelEn: 'I would be happy if it were my name.', replyJa: '……正解。しかもね、ハートマーク付きだよ。内緒ねっ！', replyZh: '……答對了。而且還畫了愛心喔。要保密喔！', replyEn: '...Correct. And it has a heart mark next to it. Keep it secret!' },
      { id: 'momo-daily-l3-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '島の偉い人の名前ですか？', labelZh: '是島上大人物的名字嗎？', labelEn: 'Is it the name of someone important on the island?', replyJa: 'ぶーっ、違うよ！　もっと身近な人！　……目の前にいる人！', replyZh: '噗——，不是啦！是更親近的人！……就在眼前的人！', replyEn: 'Bzzt, no! Someone much closer! ...Right in front of me!' },
      { id: 'momo-daily-l3-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '手帳、見せてください。', labelZh: '手帳給我看一下。', labelEn: 'Show me the notebook.', replyJa: 'だ、だめーっ！　秘密のページは見せられないの！', replyZh: '不、不行——！秘密的那一頁不能給人看！', replyEn: 'N-no! The secret page is off limits!', tsukkomiZh: 'モモ把手帳抱在胸前：「いつか見せてあげるから、今は想像してて！」', tsukkomiEn: 'Momo hugs the notebook to her chest: "I will show you someday, so just imagine it for now!"' },
    ],
  },
  {
    id: 'momo-daily-l4-1', npcId: 'momo', level: 4,
    topicZh: '累了靠一下', topicEn: 'Leaning on you when tired',
    lineJa: 'ふぁ〜……今日は案内いっぱいしたから眠い。{playerName}、少しだけ肩、貸して？',
    lineZh: '哈啊——……今天導覽了好多，好睏。{playerName}，肩膀借我靠一下下好嗎？',
    lineEn: 'Yaaawn... I guided so many people today, I am sleepy. {playerName}, can I borrow your shoulder for a bit?',
    emotion: 'normal',
    options: [
      { id: 'momo-daily-l4-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'いいですよ。ゆっくり休んでください。', labelZh: '好喔。慢慢休息吧。', labelEn: 'Of course. Rest as long as you like.', replyJa: '……ありがとう。{playerName}の肩、あったかい。……すぅ。', replyZh: '……謝謝。{playerName} 的肩膀好溫暖。……呼。', replyEn: '...Thank you. Your shoulder is warm. ...Zzz.' },
      { id: 'momo-daily-l4-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ベンチで休みましょうか。', labelZh: '去長椅休息好嗎？', labelEn: 'Shall we rest on the bench?', replyJa: 'うん……でもベンチより、こっちがいいなぁ。', replyZh: '嗯……可是比起長椅，這邊比較好。', replyEn: 'Okay... but I like it here better than the bench.' },
      { id: 'momo-daily-l4-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '肩は貸し出し中です。', labelZh: '肩膀目前外借中。', labelEn: 'My shoulder is currently on loan.', replyJa: 'えーっ、誰に貸してるの！？　モモが一番乗りのはずなのに！', replyZh: '咦——借給誰了！？Momo 明明應該是第一個的！', replyEn: 'What, who did you lend it to!? I was supposed to be first!', tsukkomiZh: 'モモ睡意全消：「返してもらって！モモ専用にして！」', tsukkomiEn: 'Momo wakes right up: "Get it back! Make it mine exclusively!"' },
    ],
  },
  {
    id: 'momo-daily-l4-2', npcId: 'momo', level: 4,
    topicZh: '生活日文：そばにいて', topicEn: 'Everyday Japanese: soba ni ite',
    lineJa: '「そばにいて」って、近くにいてってこと。……ねえ{playerName}、そばにいて？',
    lineZh: '「そばにいて」是「待在我身邊」的意思。……欸 {playerName}，待在我身邊好嗎？',
    lineEn: '"Soba ni ite" means stay by my side. ...Hey {playerName}, stay by my side?',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l4-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'うん、ずっとそばにいるよ。', labelZh: '嗯，我會一直待在你身邊。', labelEn: 'Yes, I will always stay by your side.', replyJa: '……やった。じゃあ手、つないでもいい？　離れないように。', replyZh: '……太好了。那可以牽手嗎？這樣就不會分開了。', replyEn: '...Yay. Then can we hold hands? So we do not get separated.' },
      { id: 'momo-daily-l4-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'そばにいて、ですね。いい言葉です。', labelZh: '「そばにいて」，對吧。真是好詞。', labelEn: 'Soba ni ite. What a nice phrase.', replyJa: 'でしょ？　モモの一番好きな言葉なの。……今、言えた。', replyZh: '對吧？這是 Momo 最喜歡的話。……剛剛，說出口了。', replyEn: 'Right? It is my favorite phrase. ...And I just said it to you.' },
      { id: 'momo-daily-l4-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そば…蕎麦屋に行くんですか？', labelZh: '「そば」……是要去蕎麥麵店嗎？', labelEn: 'Soba... are we going to a soba noodle shop?', replyJa: 'もーっ、麺じゃないよ！　モモのそばだよ、そば！', replyZh: '吼——不是麵啦！是 Momo 的身邊，身邊！', replyEn: 'Geez, not noodles! By my side, my side!', tsukkomiZh: 'モモ拉住你的袖子：「ほら、これが『そば』。覚えた？」', tsukkomiEn: 'Momo grabs your sleeve: "See, this is soba — by my side. Got it?"' },
    ],
  },
  {
    id: 'momo-daily-l4-3', npcId: 'momo', level: 4,
    topicZh: '害怕打雷', topicEn: 'Afraid of thunder',
    lineJa: 'ごろごろ……ひっ！　{playerName}、モモね、実は雷がすっごく苦手なの……',
    lineZh: '轟隆轟隆……咿！{playerName}，Momo 其實超級怕打雷的……',
    lineEn: 'Rumble rumble... Eek! {playerName}, I am actually really bad with thunder...',
    emotion: 'surprise',
    options: [
      { id: 'momo-daily-l4-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大丈夫。雷が止むまで、ここにいます。', labelZh: '沒事的。雷停之前，我都在這裡。', labelEn: 'It is okay. I will stay here until the thunder stops.', replyJa: '……ほんと？　じゃあ、袖つかんでてもいい？　ありがとう……', replyZh: '……真的嗎？那可以抓著你的袖子嗎？謝謝……', replyEn: '...Really? Then can I hold your sleeve? Thank you...' },
      { id: 'momo-daily-l4-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '屋根のある場所に行きましょう。', labelZh: '去有屋簷的地方吧。', labelEn: 'Let us go somewhere with a roof.', replyJa: 'うん……ついてく。離れないでね？', replyZh: '嗯……我跟著你。不要離開喔？', replyEn: 'Okay... I will follow you. Do not leave me, okay?' },
      { id: 'momo-daily-l4-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '雷なんて、ただの音ですよ。', labelZh: '打雷只是聲音而已喔。', labelEn: 'Thunder is just a sound.', replyJa: 'わかってるけど怖いのー！　そういう問題じゃないのー！', replyZh: '我知道但就是怕嘛——！不是那個問題啦——！', replyEn: 'I know that, but it is still scary! That is not the point!', tsukkomiZh: 'モモ躲到你背後：「理屈より、そばにいてよぉ……」', tsukkomiEn: 'Momo hides behind you: "Less logic, more staying by my side..."' },
    ],
  },
  {
    id: 'momo-daily-l4-4', npcId: 'momo', level: 4,
    topicZh: '只為你揮的導覽旗', topicEn: 'The guide flag waved only for you',
    lineJa: 'この案内旗ね、普段はお客さん用。でも{playerName}が来ると、つい振っちゃうの。',
    lineZh: '這面導覽旗啊，平常是給客人用的。可是 {playerName} 一來，我就忍不住揮起來。',
    lineEn: 'This guide flag is normally for visitors. But when you come, {playerName}, I cannot help waving it.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l4-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'その旗が見えると、すぐモモだとわかります。', labelZh: '看到那面旗，我馬上就知道是 Momo。', labelEn: 'When I see that flag, I know it is you right away.', replyJa: 'えへへ。じゃあモモ、ずっと振ってるね。見つけてね？', replyZh: '嘿嘿。那 Momo 會一直揮喔。要找到我喔？', replyEn: 'Hehe. Then I will keep waving it. Come find me, okay?' },
      { id: 'momo-daily-l4-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '目立って、いい旗ですね。', labelZh: '很醒目，是面好旗呢。', labelEn: 'It stands out — a good flag.', replyJa: 'でしょ！　モモの元気の旗印だよっ！', replyZh: '對吧！這是 Momo 元氣的旗幟喔！', replyEn: 'Right! It is the banner of my energy!' },
      { id: 'momo-daily-l4-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '旗、ちょっとうるさいですね。', labelZh: '旗子有點吵呢。', labelEn: 'The flag is a bit noisy.', replyJa: 'う、うるさい！？　モモの愛情表現なのにー！', replyZh: '吵、吵！？這可是 Momo 表達愛意的方式耶——！', replyEn: 'N-noisy!? This is how I show my affection!', tsukkomiZh: 'モモ把旗子抱緊：「じゃあ心の中で振る。……ほら、今振ってる。」', tsukkomiEn: 'Momo hugs the flag: "Then I will wave it in my heart. ...See, waving now."' },
    ],
  },
  {
    id: 'momo-daily-l4-5', npcId: 'momo', level: 4,
    topicZh: '生活日文：たよりにしてる', topicEn: 'Everyday Japanese: tayori ni shiteru',
    lineJa: '「たよりにしてる」って、頼りにしてるってこと。モモ、{playerName}のこと、すごく頼りにしてるの。',
    lineZh: '「たよりにしてる」是「我很依靠你」的意思。Momo 非常依靠 {playerName} 喔。',
    lineEn: '"Tayori ni shiteru" means I rely on you. I really rely on you, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l4-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕もモモを頼りにしてます。お互いさまですね。', labelZh: '我也很依靠 Momo。彼此彼此呢。', labelEn: 'I rely on you too. We are even.', replyJa: '……うん！　じゃあ二人で一つの案内チームだねっ！', replyZh: '……嗯！那我們兩個就是一個導覽團隊了！', replyEn: '...Yes! Then the two of us are one guide team!' },
      { id: 'momo-daily-l4-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '任せてください。', labelZh: '交給我吧。', labelEn: 'Leave it to me.', replyJa: 'やったー！　頼もしい！　じゃあ重い荷物、お願いね？', replyZh: '太好了！好可靠！那重的行李就拜託你囉？', replyEn: 'Yay! So reliable! Then the heavy bags are yours, okay?' },
      { id: 'momo-daily-l4-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'たより…お便りですか？　手紙？', labelZh: '「たより」……是信件嗎？', labelEn: 'Tayori... a letter?', replyJa: 'ぶーっ、それは「おたより」！　気持ちのほうだよ！', replyZh: '噗——那是「おたより（來信）」！這邊是心情啦！', replyEn: 'Bzzt, that is "otayori"! This one is about feelings!', tsukkomiZh: 'モモ嘟嘴：「手紙より、目の前のモモを頼ってよぉ。」', tsukkomiEn: 'Momo pouts: "Rely on the Momo in front of you, not on letters."' },
    ],
  },
  {
    id: 'momo-daily-l4-6', npcId: 'momo', level: 4,
    topicZh: '紅橋陽光下的手', topicEn: 'Hands on the sunny bridge',
    lineJa: '昼の紅い橋、風が気持ちいい……ねえ{playerName}、橋の真ん中は少し怖いから、手、いい？',
    lineZh: '白天的紅橋，風好舒服……欸 {playerName}，橋中央有點可怕，可以牽手嗎？',
    lineEn: 'The breeze on the red bridge feels so nice in the daytime... Hey {playerName}, the middle of the bridge is a little scary — can I hold your hand?',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l4-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'もちろん。橋を渡り終わっても、離しませんよ。', labelZh: '當然。就算走完橋，我也不會放開喔。', labelEn: 'Of course. And I will not let go even after the bridge.', replyJa: '……っ！　じゃあ、ゆっくり歩こ？　ずっとこのままでいたいな。', replyZh: '……！那慢慢走好嗎？想一直這樣下去。', replyEn: '...! Then let us walk slowly. I want to stay like this forever.' },
      { id: 'momo-daily-l4-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、気をつけて歩きましょう。', labelZh: '好，小心走吧。', labelEn: 'Okay, let us walk carefully.', replyJa: 'うん。……えへへ、手、あったかいね。', replyZh: '嗯。……嘿嘿，你的手好溫暖。', replyEn: 'Okay. ...Hehe, your hand is warm.' },
      { id: 'momo-daily-l4-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '欄干につかまったほうが安全ですよ。', labelZh: '扶著欄杆比較安全喔。', labelEn: 'Holding the railing would be safer.', replyJa: 'もーっ！　安全の話じゃないの！　気持ちの話なのー！', replyZh: '吼——！不是安全的問題！是心情的問題啦——！', replyEn: 'Geez! It is not about safety! It is about feelings!', tsukkomiZh: 'モモ伸出手：「欄干じゃ、心は支えられないんだからねっ！」', tsukkomiEn: 'Momo holds out her hand: "A railing cannot hold up a heart, you know!"' },
    ],
  },
  {
    id: 'momo-daily-l5-1', npcId: 'momo', level: 5,
    topicZh: '睡不著的夜晚', topicEn: 'A sleepless night',
    lineJa: 'ねえ{playerName}、モモね、昨日の夜ぜんぜん眠れなかったの。……あなたのこと考えてて。',
    lineZh: '欸 {playerName}，Momo 昨晚完全睡不著。……因為一直在想你。',
    lineEn: 'Hey {playerName}, I could not sleep at all last night. ...Because I kept thinking about you.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l5-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕もです。モモの声が、頭から離れなくて。', labelZh: '我也是。Momo 的聲音一直在腦海裡揮之不去。', labelEn: 'Me too. Your voice would not leave my head.', replyJa: '……っ！　じゃあ二人とも寝不足だね。今日は一緒に、のんびりしよ？', replyZh: '……！那我們兩個都睡眠不足呢。今天一起悠閒地過好嗎？', replyEn: '...! Then we are both sleep-deprived. Let us take it easy together today.' },
      { id: 'momo-daily-l5-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '無理しないで、今日は早く休んでください。', labelZh: '不要勉強，今天早點休息喔。', labelEn: 'Do not push yourself — rest early today.', replyJa: 'うん。でもね、眠れない理由がうれしい理由なの。えへへ。', replyZh: '嗯。不過睡不著的理由，是開心的理由喔。嘿嘿。', replyEn: 'Okay. But the reason I cannot sleep is a happy one. Hehe.' },
      { id: 'momo-daily-l5-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '羊を数えるといいですよ。', labelZh: '數羊應該有效喔。', labelEn: 'Counting sheep might help.', replyJa: '数えたよ！　百匹目で{playerName}の顔になったの！', replyZh: '我數了啦！數到第一百隻變成 {playerName} 的臉了！', replyEn: 'I did count! The hundredth sheep turned into your face!', tsukkomiZh: 'モモ抱頭：「羊まであなたなんだもん、眠れるわけないよぉ……」', tsukkomiEn: 'Momo clutches her head: "Even the sheep are you — how could I ever sleep..."' },
    ],
  },
  {
    id: 'momo-daily-l5-2', npcId: 'momo', level: 5,
    topicZh: '生活日文：ずっと一緒にいたい', topicEn: 'Everyday Japanese: zutto issho ni itai',
    lineJa: '今日の言葉はね、「ずっと一緒にいたい」。……モモの本当の気持ちだよ、{playerName}。',
    lineZh: '今天的句子是「ずっと一緒にいたい（想一直在一起）」。……這是 Momo 真正的心情喔，{playerName}。',
    lineEn: 'Today phrase is "zutto issho ni itai" — I want to be with you forever. ...That is how I truly feel, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l5-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '僕も、ずっと一緒にいたいです。', labelZh: '我也想一直在一起。', labelEn: 'I want to be with you forever too.', replyJa: '……うん。うん……！　じゃあ約束。指切りしよっ！', replyZh: '……嗯。嗯……！那說好了。來打勾勾！', replyEn: '...Yes. Yes...! Then it is a promise. Pinky swear!' },
      { id: 'momo-daily-l5-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '素敵な言葉ですね。大事に覚えます。', labelZh: '真是美好的句子。我會好好記住。', labelEn: 'What a lovely phrase. I will treasure it.', replyJa: 'うん、大事にしてね。モモの気持ちごと、ね？', replyZh: '嗯，要珍惜喔。連同 Momo 的心情一起，好嗎？', replyEn: 'Yes, treasure it. Together with my feelings, okay?' },
      { id: 'momo-daily-l5-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ずっと…って、どれくらいですか？', labelZh: '「一直」……是多久呢？', labelEn: 'Forever... how long is that exactly?', replyJa: 'もーっ、数字じゃないの！　気持ちの大きさなのー！', replyZh: '吼——不是數字啦！是心情的大小啦——！', replyEn: 'Geez, it is not a number! It is the size of my feelings!', tsukkomiZh: 'モモ張開雙手：「このくらい！いや、もっともっと大きいからねっ！」', tsukkomiEn: 'Momo spreads her arms wide: "This big! No — even bigger than that!"' },
    ],
  },
  {
    id: 'momo-daily-l5-3', npcId: 'momo', level: 5,
    topicZh: '最重要秘密景點', topicEn: 'The most important secret spot',
    lineJa: 'モモの一番の秘密スポット、まだ誰にも教えてないの。……{playerName}にだけ、案内したいな。',
    lineZh: 'Momo 最重要的秘密景點，還沒有告訴任何人。……只想帶 {playerName} 去。',
    lineEn: 'My number-one secret spot — I have never told anyone. ...I want to take only you there, {playerName}.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l5-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '光栄です。モモの秘密、大事にします。', labelZh: '很榮幸。Momo 的秘密，我會好好珍惜。', labelEn: 'I am honored. I will treasure your secret.', replyJa: 'うん……じゃあ明日、午後の橋で待ち合わせ。絶対来てね？', replyZh: '嗯……那明天下午在橋上碰面。一定要來喔？', replyEn: 'Okay... then tomorrow, meet me on the bridge in the afternoon. You have to come, okay?' },
      { id: 'momo-daily-l5-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '楽しみにしてます。', labelZh: '我很期待。', labelEn: 'I look forward to it.', replyJa: 'えへへ。モモもね、ずっと楽しみにしてたんだ。', replyZh: '嘿嘿。Momo 也一直很期待喔。', replyEn: 'Hehe. I have been looking forward to it too.' },
      { id: 'momo-daily-l5-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '秘密スポット、地図に載せたら人気出ますよ。', labelZh: '秘密景點標在地圖上會受歡迎喔。', labelEn: 'Put the secret spot on the map and it will be popular.', replyJa: 'だめーっ！　二人だけの場所にしたいのにー！', replyZh: '不行——！人家想變成只有我們兩個的地方——！', replyEn: 'No! I want it to be a place for just the two of us!', tsukkomiZh: 'モモ雙手比叉：「地図には載せない！モモの心の地図にだけ載せるの！」', tsukkomiEn: 'Momo crosses her arms in an X: "It goes on no map! Only on the map of my heart!"' },
    ],
  },
  {
    id: 'momo-daily-l5-4', npcId: 'momo', level: 5,
    topicZh: '緞帶的一半', topicEn: 'Half of the ribbon',
    lineJa: 'ねえ{playerName}、モモのリボン、片方あげようか？　お守りみたいに持っててほしいの。',
    lineZh: '欸 {playerName}，Momo 的緞帶，給你一邊好嗎？希望你像護身符一樣帶著。',
    lineEn: 'Hey {playerName}, shall I give you one of my ribbons? I want you to keep it like a charm.',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l5-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ありがとう。大事に、ずっと持ってます。', labelZh: '謝謝。我會好好珍惜，一直帶著。', labelEn: 'Thank you. I will treasure it and keep it always.', replyJa: '……うん。じゃあモモも、もう片方を大事にするね。おそろいだねっ！', replyZh: '……嗯。那 Momo 也會珍惜另一邊喔。我們是一對的呢！', replyEn: '...Yes. Then I will treasure the other one too. We match!' },
      { id: 'momo-daily-l5-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいんですか？　大事なものなのに。', labelZh: '可以嗎？明明是重要的東西。', labelEn: 'Are you sure? It is precious to you.', replyJa: 'いいの。大事な人には、大事なものをあげたいの。', replyZh: '沒關係。重要的東西，想給重要的人。', replyEn: 'It is fine. I want to give precious things to precious people.' },
      { id: 'momo-daily-l5-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'リボン、僕には似合わないですよ。', labelZh: '緞帶不適合我喔。', labelEn: 'A ribbon would not suit me.', replyJa: '付けるんじゃないよ！　持っててほしいだけなのにー！', replyZh: '不是要你戴啦！只是希望你帶著而已——！', replyEn: 'You do not have to wear it! I just want you to keep it!', tsukkomiZh: 'モモ把緞帶塞進你手裡：「はい、決定！ポケットに入れておいて！」', tsukkomiEn: 'Momo presses the ribbon into your hand: "There, decided! Keep it in your pocket!"' },
    ],
  },
  {
    id: 'momo-daily-l5-5', npcId: 'momo', level: 5,
    topicZh: '生活日文：てをつなごう', topicEn: 'Everyday Japanese: te wo tsunagou',
    lineJa: '「てをつなごう」は、手をつなごうってこと。……ねえ{playerName}、てをつなごう？',
    lineZh: '「てをつなごう」是「牽手吧」的意思。……欸 {playerName}，牽手好嗎？',
    lineEn: '"Te wo tsunagou" means let us hold hands. ...Hey {playerName}, shall we hold hands?',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l5-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'うん、てをつなごう。今日はずっとこのままで。', labelZh: '嗯，牽手吧。今天就一直這樣。', labelEn: 'Yes, let us hold hands. All day today.', replyJa: '……やった。じゃあ案内もこのまま！　離さないでねっ！', replyZh: '……太好了。那導覽也這樣牽著！不要放開喔！', replyEn: '...Yay. Then we tour like this too! Do not let go!' },
      { id: 'momo-daily-l5-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、どうぞ。', labelZh: '好，請。', labelEn: 'Okay, here is my hand.', replyJa: 'えへへ。……ドキドキする。モモの手、震えてない？', replyZh: '嘿嘿。……心跳好快。Momo 的手有在抖嗎？', replyEn: 'Hehe. ...My heart is pounding. Is my hand shaking?' },
      { id: 'momo-daily-l5-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'てをつなごう…綱引きですか？', labelZh: '「てをつなごう」……是拔河嗎？', labelEn: 'Te wo tsunagou... tug of war?', replyJa: '違うよー！　綱じゃなくて手！　モモの手だよー！', replyZh: '不是啦——！不是繩子是手！Momo 的手啦——！', replyEn: 'No! Not a rope — a hand! My hand!', tsukkomiZh: 'モモ伸出雙手：「ほら、綱引きじゃなくて、こっち。ぎゅってして？」', tsukkomiEn: 'Momo holds out both hands: "See, not tug of war — this. Hold tight, okay?"' },
    ],
  },
  {
    id: 'momo-daily-l5-6', npcId: 'momo', level: 5,
    topicZh: '明天紅橋見', topicEn: 'Tomorrow on the red bridge',
    lineJa: '{playerName}、明日ね、紅い橋の真ん中で待ってる。……大事な話があるの。絶対来てね？',
    lineZh: '{playerName}，明天我在紅橋正中央等你。……有重要的話要說。一定要來喔？',
    lineEn: '{playerName}, tomorrow I will be waiting in the middle of the red bridge. ...I have something important to say. You have to come, okay?',
    emotion: 'blush',
    options: [
      { id: 'momo-daily-l5-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '必ず行きます。僕も、伝えたいことがあります。', labelZh: '我一定會去。我也有想傳達的話。', labelEn: 'I will definitely come. I have something to tell you too.', replyJa: '……っ！　うん、うん！　じゃあ明日、橋の真ん中で。約束だよっ！', replyZh: '……！嗯，嗯！那明天，橋的正中央。說好了喔！', replyEn: '...! Yes, yes! Then tomorrow, in the middle of the bridge. It is a promise!' },
      { id: 'momo-daily-l5-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'わかりました。楽しみにしてます。', labelZh: '知道了。我很期待。', labelEn: 'Understood. I look forward to it.', replyJa: 'えへへ。モモね、今日は早く寝る。明日のためにねっ！', replyZh: '嘿嘿。Momo 今天要早點睡。為了明天喔！', replyEn: 'Hehe. I will sleep early tonight. For tomorrow!' },
      { id: 'momo-daily-l5-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大事な話って、案内の料金ですか？', labelZh: '重要的話是導覽費用嗎？', labelEn: 'Is the important talk about the tour fee?', replyJa: 'ち、違うよーっ！　お金の話じゃないの！　心の話なのー！', replyZh: '才、才不是——！不是錢的事！是心意的事啦——！', replyEn: 'N-no! It is not about money! It is about my heart!', tsukkomiZh: 'モモ雙手握拳：「明日、絶対来て。来なかったら橋の上で泣くからねっ！」', tsukkomiEn: 'Momo clenches her fists: "Come tomorrow, no matter what. If you do not, I will cry on the bridge!"' },
    ],
  },
```

---

# 戀愛島 ren 新增日常對話

角色：護目鏡＋作務衣的玻璃工坊職人，粗獷傲嬌、嘴硬心軟。場景：運河商店街、玻璃工坊、風鈴。
既有主題（風鈴的聲音／きれいな音／工坊的熱與安全／為你挑的玻璃顏色／手伝って／夜風與外套）不重複。

## 開場白（8 句）

### 晚上
1. 日：夜の工房は静かだろ。風鈴の音だけが残る。……もう少し、ここにいろよ。
   中：夜晚的工坊很安靜吧，只剩下風鈴的聲音。……再多待一下嘛。
   En: The workshop is quiet at night, right? Only the wind chimes remain. ...Stay a little longer.
2. 日：商店街の明かり、もう消える時間だ。送ってやる。……一人で帰すと、気になるんだよ。
   中：商店街的燈快熄了。我送你。……讓你一個人回去，我會掛心。
   En: The shopping street lights will go out soon. I will walk you back. ...I would worry if you went alone.

### 深夜
3. 日：おう、{playerName}。こんな深夜に運河沿いか。……工房、まだ開けてるぞ。入ってこい。
   中：喔，{playerName}。這麼深夜還沿著運河散步啊。……工坊還開著，進來吧。
   En: Hey, {playerName}. Out by the canal this late? ...The workshop is still open. Come in.
4. 日：深夜のガラスは正直だ。今日の失敗作、全部見えちまう。……お前は、まあ、見てもいい。
   中：深夜的玻璃很誠實，今天的失敗作全都看得一清二楚。……你嘛，看了也沒關係。
   En: Late-night glass is honest. It shows every failure from today. ...You can look, though. I do not mind.

### 隔天回來
5. 日：おう、昨日ぶりだな。……別に、待ってたわけじゃねえ。風鈴が勝手に鳴ってただけだ。
   中：喔，昨天才見過。……我才不是在等你，只是風鈴自己在響而已。
   En: Hey, it has only been a day. ...I was not waiting or anything. The chimes were ringing on their own.
6. 日：昨日の続き、見に来たのか。ちょうど焼き上がったところだ。最初に見るのは、お前だな。
   中：來看昨天的後續嗎？剛好燒好了。第一個看到的人，是你喔。
   En: Here to see how yesterday turned out? It just came out of the kiln. You get to see it first.

### 久未回來（3 天以上）
7. 日：……三日も来なかったな。何かあったのか。……いや、無事なら、それでいい。
   中：……你三天沒來了。發生什麼事了嗎？……不，沒事就好。
   En: ...You were gone for three days. Did something happen? ...No, as long as you are safe, that is enough.
8. 日：久しぶりだな、{playerName}。風鈴がうるさかったぞ。……お前の足音がしないと、余計にな。
   中：好久不見，{playerName}。風鈴吵得很。……聽不到你的腳步聲，就更吵了。
   En: Long time no see, {playerName}. The chimes were loud. ...Even louder without your footsteps.

## 日常對話組（28 組）

```ts
  {
    id: 'ren-daily-l1-4', npcId: 'ren', level: 1,
    topicZh: '春季祭典', topicEn: 'The spring festival',
    lineJa: 'この町の祭り、もう回ったか？　春祭りは一年で一番でかい行事だ。夜の商店街は、昼とは別物だぞ。',
    lineZh: '你逛過這裡的祭典了嗎？戀愛小鎮的春季祭典是我們一年中最大的活動，晚上的商店街跟白天完全不一樣喔。',
    lineEn: 'Have you been to the festival here yet? The spring festival is our town\'s biggest event of the year, and the street at night is a different place.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'まだです。レンさん、案内してください。', labelZh: '還沒。Ren，請帶我去逛。', labelEn: 'Not yet. Ren, please show me around.', replyJa: '……しょうがねえな。ついてこい、屋台のうまいとこだけ回ってやる。', replyZh: '……真拿你沒辦法。跟我來，只帶你去好吃的攤位。', replyEn: '...Fine. Follow me, I will only take you to the good stalls.' },
      { id: 'ren-daily-l1-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '少し回りました。にぎやかですね。', labelZh: '逛了一點。很熱鬧呢。', labelEn: 'A little. It is lively.', replyJa: 'ああ。この音が、春の始まりだ。', replyZh: '嗯。這聲音就是春天的開始。', replyEn: 'Yeah. That noise is the start of spring.' },
      { id: 'ren-daily-l1-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '祭りは、うるさいから苦手です。', labelZh: '祭典很吵，我不擅長。', labelEn: 'Festivals are noisy, not my thing.', replyJa: '……そうか。じゃあ、静かなとこ行くか。', replyZh: '……這樣啊。那去安靜的地方吧。', replyEn: '...I see. Then let us go somewhere quiet.', tsukkomiZh: 'レンは少し寂しそうに、祭りの提灯を見上げた。', tsukkomiEn: 'Ren looks up at the festival lanterns, a little lonely.' },
    ],
  },
  {
    id: 'ren-daily-l1-5', npcId: 'ren', level: 1,
    topicZh: '生活日文：いくらですか', topicEn: 'Everyday Japanese: ikura desu ka',
    lineJa: '商店街で買い物するなら、「いくらですか」だけ覚えとけ。値段を聞く言葉だ。',
    lineZh: '要在商店街買東西，記住「いくらですか（多少錢？）」就好。這是問價錢的話。',
    lineEn: 'If you shop on this street, just remember "ikura desu ka". It asks the price.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'すみません、この風鈴はいくらですか？　レンさんの手作りですよね。', labelZh: '不好意思，這個風鈴多少錢？這是 Ren 手作的吧。', labelEn: 'Excuse me, how much is this wind chime? You made it by hand, right?', replyJa: '……お前には、売らねえ。欲しいなら、作ってやる。', replyZh: '……不賣你。你想要的話，我做給你。', replyEn: '...I will not sell it to you. If you want one, I will make you one.' },
      { id: 'ren-daily-l1-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いくらですか、ですね。覚えました。', labelZh: '「いくらですか」，對吧。我記住了。', labelEn: 'Ikura desu ka. I have got it.', replyJa: 'ああ。値切る時は、俺を呼べ。', replyZh: '嗯。要殺價的時候叫我。', replyEn: 'Good. Call me when you want to haggle.' },
      { id: 'ren-daily-l1-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'いくら…ですか？　タダでください。', labelZh: '多少錢……？請免費給我。', labelEn: 'How much...? Please give it to me for free.', replyJa: 'おい、商店街の人間にそれ言うな。俺が謝ることになる。', replyZh: '喂，不要對商店街的人說那種話。會變成我要去道歉。', replyEn: 'Hey, do not say that to people on this street. I will end up apologizing.', tsukkomiZh: 'レン扶額：「你這傢伙，臉皮比窯壁還厚。」', tsukkomiEn: 'Ren rubs his forehead: "Your nerve is thicker than the kiln wall."' },
    ],
  },
  {
    id: 'ren-daily-l1-6', npcId: 'ren', level: 1,
    topicZh: '磨圓的玻璃碎片', topicEn: 'Sea glass with softened edges',
    lineJa: '運河の岸で拾ったガラスの欠片だ。角が取れて、丸くなってる。……捨てるには惜しいだろ。',
    lineZh: '這是在運河岸邊撿到的玻璃碎片，稜角被磨掉、變圓了。……丟掉很可惜吧。',
    lineEn: 'I picked this glass shard up by the canal. Its edges are worn smooth. ...Too good to throw away, right?',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '丸くなったガラス、レンさんみたいで好きです。', labelZh: '變圓的玻璃，跟 Ren 一樣，我喜歡。', labelEn: 'This rounded glass is like you. I like it.', replyJa: '……俺は丸くなってねえ。……まあ、昔よりは、な。', replyZh: '……我才沒有變圓。……嘛，跟以前比是有一點啦。', replyEn: '...I have not gone soft. ...Well, maybe a little, compared to before.' },
      { id: 'ren-daily-l1-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'きれいですね。何かに使えますか？', labelZh: '很漂亮呢。能拿來做什麼嗎？', labelEn: 'It is pretty. Can you use it for something?', replyJa: '風鈴の舌にでもするさ。いい音がするかもな。', replyZh: '拿來當風鈴的舌片吧，說不定聲音很好。', replyEn: 'Maybe as a wind chime clapper. It might sound nice.' },
      { id: 'ren-daily-l1-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ただのゴミじゃないですか。', labelZh: '這不就是垃圾嗎？', labelEn: 'Is that not just trash?', replyJa: '……ゴミかどうかは、拾った人間が決めるんだよ。', replyZh: '……是不是垃圾，由撿的人決定。', replyEn: '...Whether it is trash is for the person who picked it up to decide.', tsukkomiZh: 'レン把碎片收進口袋：「算了，你不懂這種浪漫。」', tsukkomiEn: 'Ren pockets the shard: "Forget it. You do not get this kind of romance."' },
    ],
  },
  {
    id: 'ren-daily-l1-7', npcId: 'ren', level: 1,
    topicZh: '護目鏡的痕跡', topicEn: 'Goggle marks',
    lineJa: '何見てんだ、{playerName}。ゴーグルの跡か？　職人の勲章みたいなもんだ。笑うなよ。',
    lineZh: '看什麼看，{playerName}。護目鏡的痕跡嗎？那是職人的勳章啦。不准笑。',
    lineEn: 'What are you looking at, {playerName}? The goggle marks? They are like a craftsman medal. Do not laugh.',
    emotion: 'surprise',
    options: [
      { id: 'ren-daily-l1-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '笑ってません。かっこいいなって思ってました。', labelZh: '我沒笑。我覺得很帥。', labelEn: 'I am not laughing. I was thinking you look cool.', replyJa: 'っ……かっこいい、か。お前、目が悪いんじゃねえか。……ありがとよ。', replyZh: '唔……帥嗎。你眼睛是不是不好。……謝啦。', replyEn: 'Ugh... cool, huh. Maybe your eyes are bad. ...Thanks.' },
      { id: 'ren-daily-l1-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'すみません。目、疲れてませんか？', labelZh: '抱歉。眼睛不累嗎？', labelEn: 'Sorry. Are your eyes not tired?', replyJa: '平気だ。……気にかけてくれて、悪いな。', replyZh: '沒事。……謝謝你關心。', replyEn: 'I am fine. ...Thanks for asking.' },
      { id: 'ren-daily-l1-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'パンダみたいですね。', labelZh: '好像熊貓喔。', labelEn: 'You look like a panda.', replyJa: '……パンダはガラス吹かねえだろ。', replyZh: '……熊貓才不會吹玻璃咧。', replyEn: '...Pandas do not blow glass.', tsukkomiZh: 'レン默默戴回護目鏡：「今天不給你看臉了。」', tsukkomiEn: 'Ren silently puts his goggles back on: "No more face for you today."' },
    ],
  },
  {
    id: 'ren-daily-l1-8', npcId: 'ren', level: 1,
    topicZh: '生活日文：ありがとうございました', topicEn: 'Everyday Japanese: arigatou gozaimashita',
    lineJa: '商店街を出る時は、「ありがとうございました」だ。過去形で、丁寧に締めるんだ。',
    lineZh: '離開商店街的時候要說「ありがとうございました（謝謝您的惠顧）」。用過去式，禮貌地收尾。',
    lineEn: 'When you leave a shop, say "arigatou gozaimashita". Past tense, a polite way to close.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l1-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '今日はありがとうございました。レンさんと歩けて楽しかったです。', labelZh: '今天謝謝你。能跟 Ren 一起走，我很開心。', labelEn: 'Thank you for today. Walking with you was fun.', replyJa: '……俺もだ。……また来いよ、{playerName}。', replyZh: '……我也是。……再來喔，{playerName}。', replyEn: '...Me too. ...Come again, {playerName}.' },
      { id: 'ren-daily-l1-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございました。練習します。', labelZh: '「ありがとうございました」。我會練習。', labelEn: 'Arigatou gozaimashita. I will practice.', replyJa: 'ああ。その調子だ。', replyZh: '嗯，就是這樣。', replyEn: 'Yeah. That is the way.' },
      { id: 'ren-daily-l1-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ありがとうございました、さようなら、もう来ません。', labelZh: '謝謝，再見，我不會再來了。', labelEn: 'Thank you, goodbye, I will not come again.', replyJa: '……最後のは、余計だろ。', replyZh: '……最後那句是多餘的吧。', replyEn: '...That last part was unnecessary.', tsukkomiZh: 'レン別過臉：「……來不來隨你。風鈴は置いとくけど。」', tsukkomiEn: 'Ren looks away: "...Come or not, up to you. I will keep the chimes out, though."' },
    ],
  },
```

```ts
  {
    id: 'ren-daily-l2-4', npcId: 'ren', level: 2,
    topicZh: '失敗作的玻璃珠', topicEn: 'A failed glass marble',
    lineJa: 'この玉、気泡が入りすぎて売り物にならねえ。……でも、お前なら「星みたい」って言うんだろ。',
    lineZh: '這顆玻璃珠氣泡太多，不能賣。……不過你一定會說「好像星星」吧。',
    lineEn: 'This marble has too many bubbles to sell. ...But you would say it looks like stars, right?',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l2-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '本当に星みたいです。私にください、大切にします。', labelZh: '真的好像星星。給我吧，我會珍惜。', labelEn: 'It really looks like stars. Give it to me, I will treasure it.', replyJa: '……ほらよ。失敗作を宝物にするのは、お前くらいだ。', replyZh: '……拿去。會把失敗作當寶物的，只有你了。', replyEn: '...Here. You are the only one who treasures my failures.' },
      { id: 'ren-daily-l2-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '気泡も、味がありますね。', labelZh: '氣泡也有它的味道呢。', labelEn: 'The bubbles have their own charm.', replyJa: '職人としては悔しいけどな。……まあ、悪くねえ。', replyZh: '身為職人是不甘心啦。……嘛，也不壞。', replyEn: 'As a craftsman it stings. ...But it is not bad.' },
      { id: 'ren-daily-l2-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '失敗作なら、捨てればいいのに。', labelZh: '失敗作的話，丟掉就好了啊。', labelEn: 'If it failed, why not throw it away?', replyJa: '……お前、たまに容赦ねえな。', replyZh: '……你偶爾真是不留情。', replyEn: '...You can be merciless sometimes.', tsukkomiZh: 'レン把玻璃珠收好：「它比你溫柔多了。」', tsukkomiEn: 'Ren puts the marble away: "It is gentler than you."' },
    ],
  },
  {
    id: 'ren-daily-l2-5', npcId: 'ren', level: 2,
    topicZh: '自動販賣機的飲料', topicEn: 'A drink from the vending machine',
    lineJa: '喉乾いたろ。自動販売機で何か買ってやる。……いつものやつでいいか、{playerName}。',
    lineZh: '口渴了吧。我去自動販賣機買點什麼給你。……老樣子可以嗎，{playerName}？',
    lineEn: 'You must be thirsty. I will get you something from the vending machine. ...The usual, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l2-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私の好み、覚えててくれたんですか。嬉しいです。', labelZh: '你記得我的喜好啊。好開心。', labelEn: 'You remembered what I like. That makes me happy.', replyJa: '……毎日来るやつの好みくらい、覚えるだろ。普通だ。', replyZh: '……每天來的人的喜好，記得也是應該的吧。很普通。', replyEn: '...Of course I remember what a daily visitor likes. It is normal.' },
      { id: 'ren-daily-l2-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。いつものでお願いします。', labelZh: '謝謝，老樣子就好。', labelEn: 'Thank you. The usual, please.', replyJa: 'おう。ちょっと待ってろ。', replyZh: '喔，等一下。', replyEn: 'Right. Wait here.' },
      { id: 'ren-daily-l2-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'え、私の好みって何でしたっけ。適当でいいです。', labelZh: '欸，我的喜好是什麼來著。隨便就好。', labelEn: 'Huh, what do I like again? Anything is fine.', replyJa: '……適当、か。俺は真剣に覚えてたのにな。', replyZh: '……隨便啊。我可是認真記著的說。', replyEn: '...Anything, huh. And I memorized it seriously.', tsukkomiZh: 'レン買了最苦的茶：「懲罰だ。飲め。」', tsukkomiEn: 'Ren buys the bitterest tea: "Punishment. Drink it."' },
    ],
  },
  {
    id: 'ren-daily-l2-6', npcId: 'ren', level: 2,
    topicZh: '生活日文：ちょっと休もう', topicEn: 'Everyday Japanese: chotto yasumou',
    lineJa: '「ちょっと休もう」。疲れた時に使う言葉だ。……今の俺に、言ってくれてもいいんだぞ。',
    lineZh: '「ちょっと休もう（休息一下吧）」，累的時候用的話。……你現在對我說也可以喔。',
    lineEn: '"Chotto yasumou" means let us rest a bit. ...You can say it to me right now, you know.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l2-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レンさん、ちょっと休もう。隣に座ってもいいですか？', labelZh: 'Ren，休息一下吧。我可以坐在旁邊嗎？', labelEn: 'Ren, let us rest a bit. May I sit next to you?', replyJa: '……ああ。そこ、空いてる。……近いな、お前。', replyZh: '……嗯。那邊空著。……你靠很近耶。', replyEn: '...Yeah. That spot is free. ...You are close.' },
      { id: 'ren-daily-l2-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ちょっと休もう、ですね。休憩しましょう。', labelZh: '「ちょっと休もう」，對吧。休息吧。', labelEn: 'Chotto yasumou. Let us take a break.', replyJa: 'おう。五分だけな。……いや、十分でいい。', replyZh: '喔。五分鐘就好。……不，十分鐘也可以。', replyEn: 'Right. Five minutes. ...No, ten is fine.' },
      { id: 'ren-daily-l2-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '休む暇があったら、もっと作ってください。', labelZh: '有時間休息的話，請多做一點。', labelEn: 'If you have time to rest, please make more.', replyJa: '……お前は鬼か。職人は機械じゃねえぞ。', replyZh: '……你是魔鬼嗎。職人不是機器耶。', replyEn: '...Are you a demon? Craftsmen are not machines.', tsukkomiZh: 'レン躺倒在長椅上：「抗議の休憩に入る。」', tsukkomiEn: 'Ren flops onto the bench: "I am entering protest rest."' },
    ],
  },
  {
    id: 'ren-daily-l2-7', npcId: 'ren', level: 2,
    topicZh: '運河的夕陽倒影', topicEn: 'Sunset reflected in the canal',
    lineJa: '見ろ、運河に夕日が映ってる。ガラスみたいだろ。……こういう景色、誰かと見るのは久しぶりだ。',
    lineZh: '看，夕陽映在運河上，像玻璃一樣吧。……這種景色，好久沒跟誰一起看了。',
    lineEn: 'Look, the sunset is reflected in the canal, like glass. ...It has been a while since I watched this with anyone.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l2-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、これからも一緒に見ましょう。約束です。', labelZh: '那以後也一起看吧。說好了。', labelEn: 'Then let us watch it together from now on. It is a promise.', replyJa: '……約束、か。破ったら風鈴全部鳴らすからな。', replyZh: '……約定啊。打破的話，我就把風鈴全部敲響喔。', replyEn: '...A promise, huh. Break it and I will ring every chime I own.' },
      { id: 'ren-daily-l2-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '本当にきれいですね。写真に撮りたいです。', labelZh: '真的很漂亮。好想拍照。', labelEn: 'It is really beautiful. I want a photo.', replyJa: '撮れ撮れ。……俺は写すなよ。', replyZh: '拍吧拍吧。……不要拍到我喔。', replyEn: 'Go ahead. ...Just leave me out of it.' },
      { id: 'ren-daily-l2-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '夕日より、スマホのほうがきれいです。', labelZh: '比起夕陽，手機比較漂亮。', labelEn: 'My phone is prettier than the sunset.', replyJa: '……お前の目は、ガラスで作り直したほうがいいな。', replyZh: '……你的眼睛，還是用玻璃重做比較好。', replyEn: '...Your eyes should be remade out of glass.', tsukkomiZh: 'レン嘆氣：「浪漫の欠片もねえ…」', tsukkomiEn: 'Ren sighs: "Not a shard of romance in you..."' },
    ],
  },
  {
    id: 'ren-daily-l2-8', npcId: 'ren', level: 2,
    topicZh: '商店街老闆娘的傳話', topicEn: 'A message from the shopkeeper',
    lineJa: '商店街のおばちゃんが言ってたぞ。「あの子、今日も来るのかい」って。……お前、人気者だな。',
    lineZh: '商店街的老闆娘說：「那孩子今天也會來嗎？」……你很受歡迎嘛。',
    lineEn: 'The shopkeeper on the street asked if you were coming today. ...You are popular, huh.',
    emotion: 'surprise',
    options: [
      { id: 'ren-daily-l2-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私は、レンさんに会いに来てるんですけどね。', labelZh: '我可是來見 Ren 的喔。', labelEn: 'I come here to see you, though.', replyJa: 'っ……それ、おばちゃんに言ったら大騒ぎだぞ。……俺だけに言え。', replyZh: '唔……那句話被老闆娘聽到會大騷動的。……只對我說就好。', replyEn: 'Ugh... say that to her and it will cause a scene. ...Say it only to me.' },
      { id: 'ren-daily-l2-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '嬉しいです。今度挨拶に行きます。', labelZh: '好開心。下次去打招呼。', labelEn: 'That is nice. I will go say hello next time.', replyJa: 'ああ、喜ぶぞ。お菓子くれるかもな。', replyZh: '嗯，她會很高興的。說不定會給你點心。', replyEn: 'Yeah, she will be glad. She might give you sweets.' },
      { id: 'ren-daily-l2-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'おばちゃんのほうが、レンさんより優しいですもんね。', labelZh: '老闆娘比 Ren 還溫柔嘛。', labelEn: 'She is kinder than you, after all.', replyJa: '……比べるな。俺は俺のやり方で…なんだよ。', replyZh: '……不要比。我有我的方式……怎樣啦。', replyEn: '...Do not compare us. I have my own way... of, you know.', tsukkomiZh: 'レン小聲嘀咕：「優しさの在庫、増やしとくか…」', tsukkomiEn: 'Ren mutters: "Maybe I should stock up on kindness..."' },
    ],
  },
```

```ts
  {
    id: 'ren-daily-l3-1', npcId: 'ren', level: 3,
    topicZh: '熬夜趕訂單', topicEn: 'Staying up for an order',
    lineJa: '昨夜は注文の風鈴で徹夜した。……お前の顔見たら、眠気が吹っ飛んだ。なんでだろうな。',
    lineZh: '昨晚為了訂單的風鈴熬夜了。……看到你的臉，睡意就飛了。為什麼呢。',
    lineEn: 'I stayed up all night for a wind chime order. ...Seeing your face blew the sleepiness away. Wonder why.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l3-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '無理しないでください。私が来る日は、早く寝てほしいです。', labelZh: '不要勉強。我來的日子，希望你早點睡。', labelEn: 'Do not push yourself. On days I visit, I want you to sleep early.', replyJa: '……お前が来る日は、逆に眠れねえんだよ。楽しみでな。', replyZh: '……你來的日子，我反而睡不著。因為太期待了。', replyEn: '...On days you visit, I cannot sleep. Because I look forward to it.' },
      { id: 'ren-daily-l3-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'お疲れさまです。少し休んでください。', labelZh: '辛苦了。請休息一下。', labelEn: 'Good work. Please rest a little.', replyJa: 'ああ。お前がいる間は、目を閉じててもいいか。', replyZh: '嗯。你在的時候，我閉一下眼睛可以嗎？', replyEn: 'Yeah. While you are here, may I close my eyes a bit?' },
      { id: 'ren-daily-l3-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '徹夜なんて、若くないのに大丈夫ですか？', labelZh: '熬夜啊，你也不年輕了，沒問題嗎？', labelEn: 'An all-nighter? At your age, are you sure?', replyJa: '……お前、俺を何歳だと思ってんだ。', replyZh: '……你以為我幾歲啊。', replyEn: '...How old do you think I am?', tsukkomiZh: 'レン的黑眼圈更深了：「心に刺さった。ガラスより鋭い。」', tsukkomiEn: 'His dark circles deepen: "That pierced my heart. Sharper than glass."' },
    ],
  },
  {
    id: 'ren-daily-l3-2', npcId: 'ren', level: 3,
    topicZh: '生活日文：無理しないで', topicEn: 'Everyday Japanese: muri shinaide',
    lineJa: '「無理しないで」。心配な時に言う言葉だ。……お前が疲れてる顔してると、俺が言いたくなる。',
    lineZh: '「無理しないで（不要勉強）」，擔心對方的時候說的話。……你露出疲憊的臉，我就想說這句。',
    lineEn: '"Muri shinaide" means do not push yourself. ...When you look tired, I want to say it.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l3-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レンさんも、無理しないで。約束ですよ。', labelZh: 'Ren 也不要勉強。說好了喔。', labelEn: 'You too, Ren. Do not push yourself. Promise.', replyJa: '……ああ、約束だ。お互いにな、{playerName}。', replyZh: '……嗯，約好了。彼此都是，{playerName}。', replyEn: '...Yeah, promise. Both of us, {playerName}.' },
      { id: 'ren-daily-l3-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '無理しないで、ですね。優しい言葉です。', labelZh: '「無理しないで」，對吧。好溫柔的話。', labelEn: 'Muri shinaide. That is a kind phrase.', replyJa: 'だろ。使う相手は、選べよ。', replyZh: '對吧。要對誰說，自己選喔。', replyEn: 'Right? Choose who you say it to.' },
      { id: 'ren-daily-l3-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '無理は、するものですよ。', labelZh: '勉強這種事，就是要做的啊。', labelEn: 'Pushing yourself is just what people do.', replyJa: '……お前が倒れたら、俺が運ぶことになるんだぞ。', replyZh: '……你倒下的話，是我要背你耶。', replyEn: '...If you collapse, I am the one who has to carry you.', tsukkomiZh: 'レン皺眉：「背負う覚悟はあるけど、倒れるな。」', tsukkomiEn: 'Ren frowns: "I am ready to carry you, but do not collapse."' },
    ],
  },
  {
    id: 'ren-daily-l3-3', npcId: 'ren', level: 3,
    topicZh: '只有你看過的試作品', topicEn: 'A prototype only you have seen',
    lineJa: 'この試作品、店には出さねえ。見たのはお前だけだ。……感想、聞かせてくれ。嘘はなしでな。',
    lineZh: '這個試作品不會放到店裡。看過的只有你。……告訴我感想，不准說謊喔。',
    lineEn: 'This prototype will not go in the shop. You are the only one who has seen it. ...Tell me what you think. No lies.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l3-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '一番好きです。レンさんの本気が、伝わってきます。', labelZh: '我最喜歡這個。能感受到 Ren 的認真。', labelEn: 'It is my favorite. I can feel how serious you were making it.', replyJa: '……本気、か。お前にだけは、伝わってほしいと思ってた。', replyZh: '……認真啊。我本來就希望，至少能傳達給你。', replyEn: '...Serious, huh. I hoped it would reach you, at least.' },
      { id: 'ren-daily-l3-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '形が面白いですね。色も好きです。', labelZh: '形狀很有趣，顏色我也喜歡。', labelEn: 'The shape is interesting. I like the color too.', replyJa: 'そうか。……じゃあ、もう少し磨いてみるか。', replyZh: '這樣啊。……那我再磨一下好了。', replyEn: 'I see. ...Then maybe I will polish it a bit more.' },
      { id: 'ren-daily-l3-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'えっと…普通、ですかね。', labelZh: '那個……普通，吧。', labelEn: 'Um... it is kind of ordinary, I guess.', replyJa: '……普通。そうか、普通か。', replyZh: '……普通。這樣啊，普通啊。', replyEn: '...Ordinary. I see, ordinary.', tsukkomiZh: 'レン把試作品蓋上布：「普通の男の普通の作品だ。忘れてくれ。」', tsukkomiEn: 'Ren covers the prototype: "An ordinary work by an ordinary man. Forget it."' },
    ],
  },
  {
    id: 'ren-daily-l3-4', npcId: 'ren', level: 3,
    topicZh: '雨天在工坊躲雨', topicEn: 'Sheltering from rain in the workshop',
    lineJa: '雨、強くなってきたな。工房の軒下で待て。……濡れたら、俺の作務衣貸してやるから。',
    lineZh: '雨變大了。在工坊屋簷下等吧。……淋濕的話，我把作務衣借你。',
    lineEn: 'The rain is getting stronger. Wait under the workshop eaves. ...If you get wet, I will lend you my work clothes.',
    emotion: 'normal',
    options: [
      { id: 'ren-daily-l3-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '雨が止むまで、ここにいていいですか。レンさんの隣が落ち着きます。', labelZh: '雨停之前，我可以待在這裡嗎？在 Ren 旁邊很安心。', labelEn: 'May I stay until the rain stops? I feel calm next to you.', replyJa: '……雨、もっと降れって思っちまった。悪いな。', replyZh: '……我剛剛想著「雨再下大一點吧」。抱歉啊。', replyEn: '...I just wished for more rain. Sorry about that.' },
      { id: 'ren-daily-l3-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。少し待たせてください。', labelZh: '謝謝，請讓我等一下。', labelEn: 'Thank you. Let me wait a little.', replyJa: 'ああ。温かいお茶でも淹れるか。', replyZh: '嗯。泡杯熱茶給你吧。', replyEn: 'Yeah. Shall I make some hot tea?' },
      { id: 'ren-daily-l3-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '雨くらい、走って帰ります。', labelZh: '這點雨，我跑回去就好。', labelEn: 'It is just rain. I will run home.', replyJa: '走るな。運河沿いは滑るんだぞ。', replyZh: '不要跑。運河邊很滑的。', replyEn: 'Do not run. The canal path is slippery.', tsukkomiZh: 'レン抓住你的袖子：「心配させるな、この…」', tsukkomiEn: 'Ren grabs your sleeve: "Do not make me worry, you..."' },
    ],
  },
  {
    id: 'ren-daily-l3-5', npcId: 'ren', level: 3,
    topicZh: '手上的小傷口', topicEn: 'A small cut on his hand',
    lineJa: 'ああ、この傷か。ガラスで切っただけだ。職人には日常茶飯事だ。……そんな顔するなよ。',
    lineZh: '啊，這個傷啊。只是被玻璃割到，職人家常便飯。……不要露出那種表情啦。',
    lineEn: 'Oh, this cut? Just glass. Everyday stuff for a craftsman. ...Do not make that face.',
    emotion: 'surprise',
    options: [
      { id: 'ren-daily-l3-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '絆創膏、貼りますね。レンさんの手は、大切なんです。', labelZh: '我幫你貼 OK 繃。Ren 的手，很重要。', labelEn: 'Let me put a bandage on it. Your hands are precious.', replyJa: '……大切、か。お前に触られると、傷より心臓がうるさい。', replyZh: '……重要啊。被你碰到，心臟比傷口還吵。', replyEn: '...Precious, huh. When you touch me, my heart is louder than the cut.' },
      { id: 'ren-daily-l3-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '消毒しましたか？　気をつけてください。', labelZh: '消毒了嗎？請小心。', labelEn: 'Did you disinfect it? Please be careful.', replyJa: 'ああ、した。……ありがとよ。', replyZh: '嗯，做了。……謝啦。', replyEn: 'Yeah, I did. ...Thanks.' },
      { id: 'ren-daily-l3-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '職人なのに、ドジですね。', labelZh: '明明是職人，卻很笨拙呢。', labelEn: 'For a craftsman, you are pretty clumsy.', replyJa: '……ドジはお前だろ。昨日コップ倒したのは誰だ。', replyZh: '……笨拙的是你吧。昨天打翻杯子的是誰？', replyEn: '...You are the clumsy one. Who knocked over a cup yesterday?', tsukkomiZh: 'レン把手藏到背後：「もう見せねえ。」', tsukkomiEn: 'Ren hides his hand behind his back: "I am not showing you anymore."' },
    ],
  },
  {
    id: 'ren-daily-l3-6', npcId: 'ren', level: 3,
    topicZh: '生活日文：また明日', topicEn: 'Everyday Japanese: mata ashita',
    lineJa: '「また明日」。明日も会う約束の言葉だ。……お前が言うと、俺は本気で待っちまう。',
    lineZh: '「また明日（明天見）」，是約好明天也見面的話。……你說的話，我會認真等喔。',
    lineEn: '"Mata ashita" means see you tomorrow. ...If you say it, I will truly wait.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l3-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'また明日、レンさん。明日も一番に来ます。', labelZh: '明天見，Ren。明天我也會第一個來。', labelEn: 'See you tomorrow, Ren. I will be the first one here.', replyJa: '……ああ。また明日、{playerName}。風鈴、鳴らして待ってる。', replyZh: '……嗯。明天見，{playerName}。我會搖著風鈴等你。', replyEn: '...Yeah. See you tomorrow, {playerName}. I will ring the chimes and wait.' },
      { id: 'ren-daily-l3-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'また明日、ですね。覚えました。', labelZh: '「また明日」，對吧。我記住了。', labelEn: 'Mata ashita. I have got it.', replyJa: 'おう。忘れるなよ。', replyZh: '喔，不要忘喔。', replyEn: 'Right. Do not forget it.' },
      { id: 'ren-daily-l3-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'また明日…来れるか分かりませんけど。', labelZh: '明天見……不過我不確定能不能來。', labelEn: 'See you tomorrow... though I am not sure I can come.', replyJa: '……分からねえなら、約束すんな。期待しちまうだろ。', replyZh: '……不確定的話就不要約。我會期待的啊。', replyEn: '...If you are not sure, do not promise. I will get my hopes up.', tsukkomiZh: 'レン別過臉：「…来たら、来たでいいけどな。」', tsukkomiEn: 'Ren looks away: "...If you do come, that is fine too."' },
    ],
  },
```

```ts
  {
    id: 'ren-daily-l4-1', npcId: 'ren', level: 4,
    topicZh: '工坊的備用鑰匙', topicEn: 'The spare workshop key',
    lineJa: '工房の合鍵、預けとく。……変な意味じゃねえ。俺が留守の時、風鈴が寂しがるからだ。',
    lineZh: '工坊的備用鑰匙，交給你保管。……沒有別的意思。我不在的時候，風鈴會寂寞的。',
    lineEn: 'I am leaving you the spare workshop key. ...It does not mean anything weird. The chimes get lonely when I am out.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l4-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大切にします。風鈴も、レンさんの帰る場所も、守りますね。', labelZh: '我會珍惜。風鈴和 Ren 回來的地方，我都會守護。', labelEn: 'I will treasure it. I will protect the chimes and the place you come home to.', replyJa: '……帰る場所、か。お前がいると、そうなるな。', replyZh: '……回來的地方啊。有你在，就變成那樣了呢。', replyEn: '...A place to come home to. With you here, it becomes that.' },
      { id: 'ren-daily-l4-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。なくさないようにします。', labelZh: '謝謝，我不會弄丟的。', labelEn: 'Thank you. I will not lose it.', replyJa: 'ああ。なくしたら、作り直すけどな。', replyZh: '嗯。弄丟的話，我再做一把就是了。', replyEn: 'Yeah. If you lose it, I will just make another.' },
      { id: 'ren-daily-l4-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '鍵なんて、重いです。返します。', labelZh: '鑰匙這種東西，太沉重了。我還你。', labelEn: 'A key is too heavy. I will give it back.', replyJa: '……そうか。重かったか。悪かったな。', replyZh: '……這樣啊。太沉重了嗎。抱歉。', replyEn: '...I see. Too heavy, huh. Sorry.', tsukkomiZh: 'レン把鑰匙收回口袋，半天沒說話。', tsukkomiEn: 'Ren puts the key back in his pocket and says nothing for a long while.' },
    ],
  },
  {
    id: 'ren-daily-l4-2', npcId: 'ren', level: 4,
    topicZh: '小時候學玻璃的事', topicEn: 'Learning glass as a child',
    lineJa: 'ガラスは親父に教わった。口下手で、褒められた記憶がねえ。……だから俺も、褒めるのが下手なんだ。',
    lineZh: '玻璃是跟我爸學的。他不善言辭，我沒有被誇過的記憶。……所以我也不擅長誇人。',
    lineEn: 'My father taught me glass. He was bad with words, and I do not remember being praised. ...That is why I am bad at praising people too.',
    emotion: 'sad',
    options: [
      { id: 'ren-daily-l4-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'レンさんは、言葉より行動で伝わってます。私は分かってますよ。', labelZh: 'Ren 比起言語，行動已經傳達了。我懂的。', labelEn: 'Your actions speak more than words. I understand.', replyJa: '……お前だけだ、そう言ってくれるのは。ありがとよ、{playerName}。', replyZh: '……只有你會這樣說。謝謝你，{playerName}。', replyEn: '...You are the only one who says that. Thank you, {playerName}.' },
      { id: 'ren-daily-l4-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'お父さんも、きっと誇りに思ってますよ。', labelZh: '你爸爸一定也以你為榮。', labelEn: 'Your father must be proud of you.', replyJa: '……そうだといいな。風鈴の音、届いてるかね。', replyZh: '……希望是這樣。風鈴的聲音，傳得到嗎。', replyEn: '...I hope so. I wonder if the chimes reach him.' },
      { id: 'ren-daily-l4-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '褒められないと、やる気出ないですよね。', labelZh: '不被誇獎，就提不起勁對吧。', labelEn: 'Without praise, it is hard to stay motivated, right?', replyJa: '……俺は、褒められなくてもやってきたんだよ。', replyZh: '……我可是不被誇也一路做過來的。', replyEn: '...I kept going without praise.', tsukkomiZh: 'レン轉身去擦玻璃：「…今は、たまに褒められると嬉しいけどな。」', tsukkomiEn: 'Ren turns to polish glass: "...These days, praise now and then does make me happy."' },
    ],
  },
  {
    id: 'ren-daily-l4-3', npcId: 'ren', level: 4,
    topicZh: '生活日文：そばにいて', topicEn: 'Everyday Japanese: soba ni ite',
    lineJa: '「そばにいて」。頼み事の言葉だ。……俺が言うと、重いか？　でも、今日は言わせてくれ。',
    lineZh: '「そばにいて（陪在我身邊）」，是拜託人的話。……我說的話，會很沉重嗎？但今天讓我說吧。',
    lineEn: '"Soba ni ite" means stay by my side. ...Is it heavy coming from me? But let me say it today.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l4-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'そばにいます。レンさんが言うまで、ずっと。', labelZh: '我會陪在你身邊。直到 Ren 說不用為止，一直。', labelEn: 'I will stay by your side. Until you tell me not to, always.', replyJa: '……じゃあ、ずっとだな。俺は言わねえから。', replyZh: '……那就是一直了。我不會說不用的。', replyEn: '...Then it is forever. Because I will never say that.' },
      { id: 'ren-daily-l4-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'そばにいて、ですね。ここにいますよ。', labelZh: '「そばにいて」，對吧。我在這裡喔。', labelEn: 'Soba ni ite. I am right here.', replyJa: 'ああ。……それで十分だ。', replyZh: '嗯。……這樣就夠了。', replyEn: 'Yeah. ...That is enough.' },
      { id: 'ren-daily-l4-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そば…蕎麦が食べたいんですか？', labelZh: 'そば……你想吃蕎麥麵嗎？', labelEn: 'Soba... do you want buckwheat noodles?', replyJa: '……違う。……いや、もういい。蕎麦屋行くか。', replyZh: '……不是。……算了。去蕎麥麵店嗎？', replyEn: '...No. ...Never mind. Shall we go get soba?', tsukkomiZh: 'レン的耳根紅透：「雰囲気ぶち壊しだ、この…」', tsukkomiEn: 'His ears are bright red: "You ruined the mood, you..."' },
    ],
  },
  {
    id: 'ren-daily-l4-4', npcId: 'ren', level: 4,
    topicZh: '你不在時的風鈴聲', topicEn: 'Chimes when you are away',
    lineJa: 'お前が来ない日は、風鈴の音がやけに大きく聞こえる。……工房が、広く感じるんだよ。',
    lineZh: '你沒來的日子，風鈴聲聽起來特別大。……工坊感覺變寬了。',
    lineEn: 'On days you do not come, the chimes sound unusually loud. ...The workshop feels bigger.',
    emotion: 'sad',
    options: [
      { id: 'ren-daily-l4-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、毎日来ます。工房を狭くしに。', labelZh: '那我每天都來。來把工坊變窄。', labelEn: 'Then I will come every day. To make the workshop feel smaller.', replyJa: '……狭くしてくれ。お前の場所は、もう作ってある。', replyZh: '……來變窄吧。你的位置，我已經留好了。', replyEn: '...Please do. Your spot is already made.' },
      { id: 'ren-daily-l4-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '寂しかったんですね。', labelZh: '你寂寞了呢。', labelEn: 'You were lonely, were you not?', replyJa: '……寂しいとは言ってねえ。広いって言ったんだ。', replyZh: '……我沒說寂寞。我說的是寬。', replyEn: '...I did not say lonely. I said bigger.' },
      { id: 'ren-daily-l4-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '広いほうが、作業しやすいじゃないですか。', labelZh: '寬一點，工作比較方便不是嗎？', labelEn: 'Bigger is easier to work in, is it not?', replyJa: '……作業の話じゃねえんだよ。', replyZh: '……我不是在說工作的事。', replyEn: '...I am not talking about work.', tsukkomiZh: 'レン敲了一下風鈴：「こいつは分かってるのに。」', tsukkomiEn: 'Ren taps a chime: "Even this one understands."' },
    ],
  },
  {
    id: 'ren-daily-l4-5', npcId: 'ren', level: 4,
    topicZh: '商店街的可樂餅', topicEn: 'Croquettes from the shopping street',
    lineJa: '商店街のコロッケ、買ってきた。二人分だ。……一人で食うより、お前と食うほうがうまいからな。',
    lineZh: '買了商店街的可樂餅。兩人份。……比起一個人吃，跟你一起吃比較好吃。',
    lineEn: 'I bought croquettes from the shopping street. For two. ...They taste better with you than alone.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l4-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '半分こしましょう。レンさんの分も、私が温めますね。', labelZh: '我們分一半吧。Ren 的份我也幫你加熱。', labelEn: 'Let us share. I will warm yours up too.', replyJa: '……温めるのは窯じゃねえぞ。……でも、ありがとよ。', replyZh: '……加熱不要用窯喔。……不過，謝啦。', replyEn: '...Do not warm it in the kiln. ...But thanks.' },
      { id: 'ren-daily-l4-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。いただきます。', labelZh: '謝謝。我開動了。', labelEn: 'Thank you. Let us eat.', replyJa: 'おう。熱いから気をつけろよ。', replyZh: '喔。很燙，小心喔。', replyEn: 'Right. Careful, it is hot.' },
      { id: 'ren-daily-l4-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '二人分とも、私が食べていいですか？', labelZh: '兩人份都給我吃可以嗎？', labelEn: 'May I eat both portions?', replyJa: '……俺の分まで食う気か。欲張りだな、お前。', replyZh: '……連我的份都要吃啊。你真貪心。', replyEn: '...You want mine too? Greedy, are you not?', tsukkomiZh: 'レン把自己的那份推過去：「…食え。太ったら知らねえぞ。」', tsukkomiEn: 'Ren pushes his portion over: "...Eat. Do not blame me if you gain weight."' },
    ],
  },
  {
    id: 'ren-daily-l4-6', npcId: 'ren', level: 4,
    topicZh: '生活日文：ただいま／おかえり', topicEn: 'Everyday Japanese: tadaima and okaeri',
    lineJa: '「ただいま」は帰った時、「おかえり」は迎える時だ。……試しに、言ってみてくれ。',
    lineZh: '「ただいま（我回來了）」是回家的時候說，「おかえり（歡迎回來）」是迎接的時候說。……試著說說看。',
    lineEn: '"Tadaima" is for coming home, "okaeri" is for welcoming. ...Try saying it.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l4-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ただいま、レンさん。', labelZh: '我回來了，Ren。', labelEn: 'I am home, Ren.', replyJa: '……おかえり、{playerName}。……毎日言わせてくれよ。', replyZh: '……歡迎回來，{playerName}。……讓我每天都這樣說吧。', replyEn: '...Welcome home, {playerName}. ...Let me say that every day.' },
      { id: 'ren-daily-l4-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ただいま、おかえり。覚えました。', labelZh: '「ただいま」、「おかえり」。記住了。', labelEn: 'Tadaima, okaeri. I have got them.', replyJa: 'ああ。使う日が、来るといいな。', replyZh: '嗯。希望有用到的一天。', replyEn: 'Yeah. I hope a day comes to use them.' },
      { id: 'ren-daily-l4-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ただいま…って、ここ私の家じゃないですよ。', labelZh: '我回來了……可是這裡不是我家耶。', labelEn: 'I am home... but this is not my house.', replyJa: '……分かってる。分かってて、言わせたんだ。', replyZh: '……我知道。我就是知道，才讓你說的。', replyEn: '...I know. I knew, and I asked anyway.', tsukkomiZh: 'レン把護目鏡拉下來遮住眼睛：「…練習だ、練習。」', tsukkomiEn: 'Ren pulls his goggles down over his eyes: "...Practice. It was practice."' },
    ],
  },
```

```ts
  {
    id: 'ren-daily-l5-1', npcId: 'ren', level: 5,
    topicZh: '還沒完成的一對風鈴', topicEn: 'An unfinished pair of chimes',
    lineJa: 'この風鈴、二つで一組なんだ。片方は完成した。もう片方は…お前の答えを待ってる。',
    lineZh: '這風鈴是兩個一組。一邊完成了，另一邊……在等你的回答。',
    lineEn: 'These chimes are a pair. One is finished. The other... is waiting for your answer.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l5-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '答えは、もう決まってます。完成させてください。', labelZh: '回答早就決定了。請把它完成。', labelEn: 'My answer is already decided. Please finish it.', replyJa: '……そうか。じゃあ今夜、窯に火を入れる。お前のために。', replyZh: '……這樣啊。那今晚，我為你點窯火。', replyEn: '...I see. Then tonight, I will light the kiln. For you.' },
      { id: 'ren-daily-l5-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'もう少し、時間をください。', labelZh: '請再給我一點時間。', labelEn: 'Please give me a little more time.', replyJa: 'ああ。ガラスは待つのが得意だ。俺も、待つ。', replyZh: '嗯。玻璃很擅長等待。我也會等。', replyEn: 'Yeah. Glass is good at waiting. I will wait too.' },
      { id: 'ren-daily-l5-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '一つでも、十分きれいですよ。', labelZh: '一個也已經夠漂亮了喔。', labelEn: 'One alone is beautiful enough.', replyJa: '……一つじゃ、音が寂しいんだよ。俺みたいにな。', replyZh: '……一個的話，聲音很寂寞。就像我一樣。', replyEn: '...Alone, the sound is lonely. Like me.', tsukkomiZh: 'レン輕碰那只風鈴，聲音比平常小。', tsukkomiEn: 'Ren touches the chime lightly. It sounds smaller than usual.' },
    ],
  },
  {
    id: 'ren-daily-l5-2', npcId: 'ren', level: 5,
    topicZh: '生活日文：ずっと一緒にいたい', topicEn: 'Everyday Japanese: zutto issho ni itai',
    lineJa: '「ずっと一緒にいたい」。……教えるつもりが、俺の本音になっちまった。聞かなかったことにしてくれ。',
    lineZh: '「ずっと一緒にいたい（想一直在一起）」。……本來想教你，結果變成我的真心話。當沒聽到吧。',
    lineEn: '"Zutto issho ni itai" means I want to be with you always. ...I meant to teach you, and it became my true feelings. Pretend you did not hear.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l5-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '聞きました。私も、ずっと一緒にいたいです。', labelZh: '我聽到了。我也想一直在一起。', labelEn: 'I heard it. I want to be with you always too.', replyJa: '……お前は、本当に…。心臓、持たねえよ。', replyZh: '……你真的……。我的心臟受不了。', replyEn: '...You really... My heart cannot take this.' },
      { id: 'ren-daily-l5-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ずっと一緒にいたい、ですね。覚えました。', labelZh: '「ずっと一緒にいたい」，對吧。記住了。', labelEn: 'Zutto issho ni itai. I have got it.', replyJa: '……覚えるだけじゃなくて、な。そのうち、意味も考えてくれ。', replyZh: '……不要只是記住。之後，也想想它的意思吧。', replyEn: '...Do not just memorize it. Think about what it means, sometime.' },
      { id: 'ren-daily-l5-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'はい、聞かなかったことにします。', labelZh: '好，我當作沒聽到。', labelEn: 'Okay, I will pretend I did not hear.', replyJa: '……素直すぎるだろ。少しは抵抗しろよ。', replyZh: '……你也太聽話了吧。稍微反抗一下啊。', replyEn: '...You are too obedient. Resist a little.', tsukkomiZh: 'レン蹲下來抱頭：「俺の告白の練習が…」', tsukkomiEn: 'Ren crouches and holds his head: "My confession practice..."' },
    ],
  },
  {
    id: 'ren-daily-l5-3', npcId: 'ren', level: 5,
    topicZh: '星空下的運河散步', topicEn: 'A canal walk under the stars',
    lineJa: '今夜は星がよく見える。運河沿い、歩くか。……手、貸せ。暗いと危ないだろ。',
    lineZh: '今晚星星看得很清楚。沿著運河走走嗎？……手給我。太暗很危險吧。',
    lineEn: 'The stars are clear tonight. Shall we walk along the canal? ...Give me your hand. It is dark and dangerous.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l5-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい。離さないでくださいね。', labelZh: '好。不要放開喔。', labelEn: 'Okay. Please do not let go.', replyJa: '……離すわけねえだろ。ずっと探してた手なんだから。', replyZh: '……怎麼可能放開。這是我一直尋找的手啊。', replyEn: '...As if I would let go. This is the hand I have been looking for.' },
      { id: 'ren-daily-l5-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。星、きれいですね。', labelZh: '謝謝。星星很漂亮呢。', labelEn: 'Thank you. The stars are beautiful.', replyJa: 'ああ。……お前の横顔のほうが、まあ、その、な。', replyZh: '嗯。……你的側臉比較，嘛，那個啦。', replyEn: 'Yeah. ...Your profile is more, well, you know.' },
      { id: 'ren-daily-l5-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大丈夫です。スマホのライトがあります。', labelZh: '沒關係，我有手機手電筒。', labelEn: 'It is fine. I have my phone light.', replyJa: '……スマホか。俺より頼りになるんだな。', replyZh: '……手機啊。比我還可靠呢。', replyEn: '...Your phone, huh. More reliable than me.', tsukkomiZh: 'レン把伸出的手收回口袋：「…星、消えちまえ。」', tsukkomiEn: 'Ren puts his outstretched hand back in his pocket: "...Stars, go away."' },
    ],
  },
  {
    id: 'ren-daily-l5-4', npcId: 'ren', level: 5,
    topicZh: '職人的手與你的手', topicEn: 'A craftsman hand and yours',
    lineJa: '俺の手、傷だらけで荒れてる。……それでも、握ってくれるか、{playerName}。',
    lineZh: '我的手滿是傷、很粗糙。……即使這樣，你願意握住嗎，{playerName}？',
    lineEn: 'My hands are scarred and rough. ...Even so, will you hold them, {playerName}?',
    emotion: 'sad',
    options: [
      { id: 'ren-daily-l5-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'この手が作る音に、恋をしました。ずっと握らせてください。', labelZh: '我愛上了這雙手做出的聲音。請讓我一直握著。', labelEn: 'I fell in love with the sounds these hands make. Let me hold them always.', replyJa: '……恋、か。お前に言われると、嘘に聞こえねえのが怖い。', replyZh: '……愛啊。你說的話，聽起來不像謊言，這點很可怕。', replyEn: '...Love, huh. From you, it does not sound like a lie, and that scares me.' },
      { id: 'ren-daily-l5-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい。温かい手ですね。', labelZh: '好。好溫暖的手。', labelEn: 'Yes. Your hand is warm.', replyJa: '窯の熱が残ってるだけだ。……離すなよ。', replyZh: '只是窯的熱還留著而已。……不要放開喔。', replyEn: 'It is just leftover kiln heat. ...Do not let go.' },
      { id: 'ren-daily-l5-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ハンドクリーム、塗ったほうがいいですよ。', labelZh: '你最好擦護手霜喔。', labelEn: 'You should use hand cream.', replyJa: '……今言うことか、それ。', replyZh: '……那是現在該說的話嗎？', replyEn: '...Is that what you say right now?', tsukkomiZh: 'レン默默買了護手霜，草莓香味的。', tsukkomiEn: 'Ren silently buys hand cream. Strawberry scented.' },
    ],
  },
  {
    id: 'ren-daily-l5-5', npcId: 'ren', level: 5,
    topicZh: '明天想說重要的話', topicEn: 'Something important tomorrow',
    lineJa: '明日、夕方に工房に来てくれ。大事な話がある。……逃げるなよ、{playerName}。俺も逃げねえ。',
    lineZh: '明天傍晚來工坊。我有重要的話要說。……不要逃喔，{playerName}。我也不逃。',
    lineEn: 'Come to the workshop tomorrow evening. I have something important to say. ...Do not run, {playerName}. I will not run either.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l5-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '必ず行きます。私も、言いたいことがあります。', labelZh: '我一定去。我也有想說的話。', labelEn: 'I will definitely come. I have something to say too.', replyJa: '……そうか。じゃあ明日、風鈴の下で。約束だ。', replyZh: '……這樣啊。那明天，風鈴下面。說好了。', replyEn: '...I see. Then tomorrow, under the chimes. It is a promise.' },
      { id: 'ren-daily-l5-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '分かりました。夕方ですね。', labelZh: '知道了，傍晚對吧。', labelEn: 'Understood. Evening, right?', replyJa: 'ああ。遅れるなよ。心臓が持たねえ。', replyZh: '嗯。不要遲到喔。我的心臟受不了。', replyEn: 'Yeah. Do not be late. My heart cannot take it.' },
      { id: 'ren-daily-l5-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大事な話って、借金の話ですか？', labelZh: '重要的話，是借錢的事嗎？', labelEn: 'Something important... is it about money you owe?', replyJa: '……借金じゃねえ。俺の人生の話だ。', replyZh: '……不是借錢。是我人生的事。', replyEn: '...It is not debt. It is about my life.', tsukkomiZh: 'レン扶著門框：「明日までに心臓、鍛え直す…」', tsukkomiEn: 'Ren leans on the doorframe: "I need to retrain my heart by tomorrow..."' },
    ],
  },
  {
    id: 'ren-daily-l5-6', npcId: 'ren', level: 5,
    topicZh: '生活日文：大切な人', topicEn: 'Everyday Japanese: taisetsu na hito',
    lineJa: '「大切な人」。宝物みたいに大事な人のことだ。……俺にとっては、もう決まってる。',
    lineZh: '「大切な人（重要的人）」，像寶物一樣珍貴的人。……對我來說，已經決定了。',
    lineEn: '"Taisetsu na hito" means someone precious, like a treasure. ...For me, it is already decided.',
    emotion: 'blush',
    options: [
      { id: 'ren-daily-l5-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私にとっても、レンさんは大切な人です。', labelZh: '對我來說，Ren 也是重要的人。', labelEn: 'For me too, you are someone precious.', replyJa: '……明日、ちゃんと言う。今日は、この言葉を抱いて寝る。', replyZh: '……明天，我會好好說。今天就抱著這句話睡。', replyEn: '...Tomorrow, I will say it properly. Tonight, I will sleep holding those words.' },
      { id: 'ren-daily-l5-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '大切な人、ですね。素敵な言葉です。', labelZh: '「大切な人」，對吧。好棒的話。', labelEn: 'Taisetsu na hito. What a lovely phrase.', replyJa: 'ああ。……お前が使う日を、待ってる。', replyZh: '嗯。……我等你用到這句話的那天。', replyEn: 'Yeah. ...I am waiting for the day you use it.' },
      { id: 'ren-daily-l5-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大切な人…風鈴のことですか？', labelZh: '重要的人……是指風鈴嗎？', labelEn: 'Someone precious... do you mean the wind chimes?', replyJa: '風鈴は物だ。人だ、人。……目の前にいるだろ。', replyZh: '風鈴是東西。是人，人。……就在眼前啊。', replyEn: 'Chimes are things. A person. A person. ...Right in front of you.', tsukkomiZh: 'レン指著你，耳根通紅：「…もう、答え言っちまった。」', tsukkomiEn: 'Ren points at you, ears bright red: "...I already gave away the answer."' },
    ],
  },
```

## 統計
- 開場白 8 句（晚上 2／深夜 2／隔天回來 2／久未回來 2）
- 日常對話組 28 組：Lv1 5 組（l1-4～l1-8）、Lv2 5 組（l2-4～l2-8）、Lv3 6 組、Lv4 6 組、Lv5 6 組
- 生活日文學習點 9 組：いくらですか／ありがとうございました／ちょっと休もう／無理しないで／また明日／そばにいて／ただいま・おかえり／ずっと一緒にいたい／大切な人

---

# 紫苑 Shion — 戀愛島日常對話擴充

角色：眼鏡抱書，安靜溫柔、愛書與茶，講話慢而細膩。場景：海邊長椅、燈籠。
新增：開場白 8 句＋日常對話 28 組（Lv1 補 5 組 l1-4～l1-8、Lv2 補 5 組 l2-4～l2-8、Lv3～Lv5 各 6 組）。
不重複既有主題：燈籠下的一本書、生活日文ゆっくり、夜海的風、你喜歡的茶溫、生活日文おいしい、提燈送你回家。

## 開場白（8 句）

### 晚上

1. **日文**：こんばんは、{playerName}。燈籠の明かり、今日も君を待っていたみたいだ。
   **繁中**：晚安，{playerName}。燈籠的光，今天好像也在等你呢。
   **英文**：Good evening, {playerName}. The lantern light seems to have been waiting for you again today.
2. **日文**：こんばんは。長椅の隣、空けてあるよ。今日はどんな一日だった？
   **繁中**：晚安。長椅旁邊的位置，我空著喔。今天過得怎麼樣？
   **英文**：Good evening. I kept the seat beside me on the bench open. How was your day?

### 深夜

3. **日文**：こんな時間まで起きてるんだね、{playerName}。深夜の海は静かだね。温かいお茶、淹れようか。
   **繁中**：你到這個時間還醒著啊，{playerName}。深夜的海很安靜呢。我泡杯熱茶好嗎？
   **英文**：You are still awake at this hour, {playerName}. The sea is quiet late at night. Shall I brew some warm tea?
4. **日文**：夜霧で眼鏡が曇るくらいだね。……君の顔が見えると、少し安心する。
   **繁中**：夜霧濃到眼鏡都起霧了呢。……看見你的臉，就稍微安心了。
   **英文**：The night mist is so thick my glasses fogged up. ...Seeing your face puts me at ease.

### 隔天回來

5. **日文**：また会えたね、{playerName}。昨日の続き、聞かせてくれる？
   **繁中**：又見面了呢，{playerName}。昨天的後續，願意說給我聽嗎？
   **英文**：We meet again, {playerName}. Will you tell me what happened after yesterday?
6. **日文**：おかえり。昨日君が笑ったページに、栞を挟んでおいたよ。
   **繁中**：歡迎回來。昨天你笑出來的那一頁，我夾了書籤喔。
   **英文**：Welcome back. I placed a bookmark on the page that made you laugh yesterday.

### 久未回來（3 天以上）

7. **日文**：……{playerName}。久しぶりだね。お茶、何度か淹れ直したけど、今日はやっと君に渡せる。
   **繁中**：……{playerName}。好久不見。茶我重泡了好幾次，今天終於能遞給你了。
   **英文**：...{playerName}. It has been a while. I brewed the tea over and over, but today I can finally hand it to you.
8. **日文**：来てくれたんだね。燈籠の油が減るたび、君のことを考えていたよ。……元気だった？
   **繁中**：你來了呢。每當燈籠的油少一點，我就想起你。……你還好嗎？
   **英文**：You came. Each time the lantern oil sank a little, I thought of you. ...Have you been well?

## 日常對話組（28 組）

### Lv1（客氣試探）補 5 組

```ts
  {
    id: 'shion-daily-l1-4', npcId: 'shion', level: 1,
    topicZh: '長椅旁邊的位置', topicEn: 'The seat beside him',
    lineJa: 'あ、{playerName}。この長椅、半分空いてるよ。……よかったら、どうぞ。',
    lineZh: '啊，{playerName}。這張長椅空了一半喔。……不嫌棄的話，請坐。',
    lineEn: 'Ah, {playerName}. Half of this bench is free. ...Please, if you like.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ありがとうございます。シオンさんの隣、特等席ですね。', labelZh: '謝謝你。Shion 旁邊是特等席呢。', labelEn: 'Thank you. The seat beside you is the best seat of all.', replyJa: '特等席……か。じゃあ、明日も空けておくね。', replyZh: '特等席……嗎。那明天也幫你空著喔。', replyEn: 'The best seat... Then I will keep it open tomorrow too.' },
      { id: 'shion-daily-l1-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '失礼します。海がよく見えますね。', labelZh: '打擾了。這裡看海看得很清楚呢。', labelEn: 'Excuse me. The sea is so clear from here.', replyJa: 'うん。ここが、僕のお気に入りの場所なんだ。', replyZh: '嗯。這裡是我最喜歡的地方。', replyEn: 'Yes. This is my favorite spot.' },
      { id: 'shion-daily-l1-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '立ってる方が楽なので、大丈夫です。', labelZh: '站著比較輕鬆，沒關係。', labelEn: 'Standing is easier for me, so I am fine.', replyJa: '……そうか。じゃあ、僕も立とうかな。', replyZh: '……這樣啊。那我也站著好了。', replyEn: '...I see. Then perhaps I should stand too.', tsukkomiZh: '紫苑抱著書站起來，兩個人一起站在長椅前，氣氛有點微妙。', tsukkomiEn: 'Shion stood up with his book, and the two of you stood before the bench in an odd silence.' },
    ],
  },
  {
    id: 'shion-daily-l1-5', npcId: 'shion', level: 1,
    topicZh: '生活日文：すみません', topicEn: 'Everyday Japanese: sumimasen',
    lineJa: '「すみません」は、謝るときだけじゃないんだ。声をかけるときにも使うよ。',
    lineZh: '「すみません」不只是道歉的時候用。向人搭話時也可以用喔。',
    lineEn: '"Sumimasen" is not only for apologizing. You can also use it to get someone’s attention.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'すみません、シオンさん。隣に座ってもいいですか？', labelZh: '不好意思，Shion。我可以坐你旁邊嗎？', labelEn: 'Excuse me, Shion. May I sit beside you?', replyJa: '……上手だね。もちろん、どうぞ。少し、ドキッとしたよ。', replyZh: '……說得很好呢。當然，請坐。我稍微心跳了一下。', replyEn: '...Well said. Of course, please do. My heart skipped a little.' },
      { id: 'shion-daily-l1-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'なるほど、便利な言葉ですね。', labelZh: '原來如此，是很方便的詞呢。', labelEn: 'I see, it is a useful word.', replyJa: 'うん。困ったときは、まずこの一言だよ。', replyZh: '嗯。遇到困難時，先說這一句就對了。', replyEn: 'Yes. When in trouble, start with that one phrase.' },
      { id: 'shion-daily-l1-5-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'すみません！すみません！すみません！', labelZh: '對不起！對不起！對不起！', labelEn: 'Sorry! Sorry! Sorry!', replyJa: 'えっ、そんなに謝らなくても……何かしたの？', replyZh: '咦，不用這樣道歉啦……你做了什麼嗎？', replyEn: 'Huh, you do not need to apologize that much... Did you do something?', tsukkomiZh: '紫苑被連環道歉嚇到，眼鏡都滑下來了。', tsukkomiEn: 'Startled by the chain of apologies, Shion’s glasses slid down his nose.' },
    ],
  },
  {
    id: 'shion-daily-l1-6', npcId: 'shion', level: 1,
    topicZh: '眼鏡上的海霧', topicEn: 'Sea mist on his glasses',
    lineJa: 'ああ、また眼鏡が曇った。海の近くだと、すぐこうなるんだ。',
    lineZh: '啊，眼鏡又起霧了。在海邊馬上就會這樣。',
    lineEn: 'Ah, my glasses fogged up again. That happens so quickly by the sea.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '拭きましょうか？その間、シオンさんの顔、よく見えますね。', labelZh: '我幫你擦好嗎？這樣就能好好看清 Shion 的臉了。', labelEn: 'Shall I wipe them for you? Then I can see your face clearly.', replyJa: '……ありがとう。眼鏡なしの僕、変じゃないかな。', replyZh: '……謝謝。沒戴眼鏡的我，不會很奇怪吧。', replyEn: '...Thank you. I hope I do not look strange without my glasses.' },
      { id: 'shion-daily-l1-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ハンカチ、貸しましょうか。', labelZh: '要借你手帕嗎？', labelEn: 'Shall I lend you a handkerchief?', replyJa: '助かるよ。君は気が利くね。', replyZh: '幫大忙了。你真貼心。', replyEn: 'That helps. You are thoughtful.' },
      { id: 'shion-daily-l1-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そのままの方が、面白いですよ。', labelZh: '就這樣反而比較有趣喔。', labelEn: 'It is funnier if you leave them like that.', replyJa: '……君の顔が見えないのは、少し寂しいんだけどな。', replyZh: '……看不見你的臉，有點寂寞呢。', replyEn: '...Not being able to see your face is a little lonely, though.', tsukkomiZh: '紫苑隔著霧濛濛的鏡片，努力眯著眼看你。', tsukkomiEn: 'Shion squinted through the fogged lenses, trying hard to see you.' },
    ],
  },
  {
    id: 'shion-daily-l1-7', npcId: 'shion', level: 1,
    topicZh: '挑一張書籤', topicEn: 'Choosing a bookmark',
    lineJa: '栞を三つ持ってるんだ。貝殻と、押し花と、木の葉。{playerName}なら、どれを選ぶ？',
    lineZh: '我有三張書籤。貝殼、押花、還有樹葉。{playerName} 的話會選哪一張？',
    lineEn: 'I have three bookmarks: a shell, a pressed flower, and a leaf. Which would you choose, {playerName}?',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '貝殻です。この海の思い出を、ページに挟みたいです。', labelZh: '貝殼的。我想把這片海的回憶，夾進書頁裡。', labelEn: 'The shell. I want to tuck a memory of this sea between the pages.', replyJa: '……じゃあ、それは君にあげる。僕との思い出も、一緒に挟んでね。', replyZh: '……那那張就送你。把和我的回憶也一起夾進去喔。', replyEn: '...Then that one is yours. Tuck our memories in with it, too.' },
      { id: 'shion-daily-l1-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '押し花が綺麗ですね。', labelZh: '押花的很漂亮呢。', labelEn: 'The pressed flower is beautiful.', replyJa: '春に摘んだ花だよ。色が残ってるのが嬉しいんだ。', replyZh: '是春天摘的花。顏色還留著，我很開心。', replyEn: 'I picked it in spring. I am glad the color remained.' },
      { id: 'shion-daily-l1-7-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '栞って、折ればいらないですよね。', labelZh: '書籤這種東西，折頁就不需要了吧。', labelEn: 'You do not need a bookmark if you fold the page, right?', replyJa: '……ページを折るのは、少しだけ、胸が痛むな。', replyZh: '……折書頁這件事，會讓我有點心痛呢。', replyEn: '...Folding pages makes my heart ache, just a little.', tsukkomiZh: '紫苑默默把書抱得更緊了一點，像在保護它。', tsukkomiEn: 'Shion quietly hugged his book a little tighter, as if protecting it.' },
    ],
  },
  {
    id: 'shion-daily-l1-8', npcId: 'shion', level: 1,
    topicZh: '生活日文：〜てもいいですか', topicEn: 'Everyday Japanese: may I...?',
    lineJa: '「〜てもいいですか」は、許可をもらう言い方だよ。試しに、何か聞いてみて。',
    lineZh: '「〜てもいいですか」是請求許可的說法。試著問我一件事看看吧。',
    lineEn: '"~temo ii desu ka" is how you ask permission. Try asking me something.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l1-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '明日も、ここに来てもいいですか？', labelZh: '明天我也可以來這裡嗎？', labelEn: 'May I come here again tomorrow?', replyJa: 'もちろん。……むしろ、来てほしいな。', replyZh: '當然。……不如說，我希望你來。', replyEn: 'Of course. ...In fact, I hope you will.' },
      { id: 'shion-daily-l1-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'この本、触ってもいいですか？', labelZh: '這本書，我可以摸嗎？', labelEn: 'May I touch this book?', replyJa: 'いいよ。そっとね。', replyZh: '可以喔。輕輕的喔。', replyEn: 'You may. Gently, please.' },
      { id: 'shion-daily-l1-8-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'シオンさんの眼鏡、かけてもいいですか？', labelZh: 'Shion 的眼鏡，我可以戴戴看嗎？', labelEn: 'May I try on your glasses?', replyJa: 'えっ……度が強いから、目が回るよ。', replyZh: '咦……度數很深，你會頭暈喔。', replyEn: 'Eh... The lenses are strong, so you will get dizzy.', tsukkomiZh: '紫苑慌張地扶住眼鏡，像守護寶物一樣。', tsukkomiEn: 'Shion clutched his glasses in a panic, as if guarding a treasure.' },
    ],
  },
```

### Lv2（熟悉）補 5 組

```ts
  {
    id: 'shion-daily-l2-4', npcId: 'shion', level: 2,
    topicZh: '退潮後的貝殼', topicEn: 'Shells after the tide',
    lineJa: '潮が引くと、貝殻がたくさん残るんだ。今日は君の分も拾っておいたよ。',
    lineZh: '退潮之後，會留下很多貝殼。今天我也幫你撿了一份喔。',
    lineEn: 'When the tide goes out, many shells remain. I picked some for you today, too.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l2-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私の分まで……大切にします。シオンさんと拾った思い出にします。', labelZh: '連我的份都……我會珍惜的。當作和 Shion 一起撿的回憶。', labelEn: 'You picked some for me too... I will treasure them as a memory of gathering shells with you.', replyJa: '思い出か。じゃあ、次は一緒に拾いに行こう。', replyZh: '回憶嗎。那下次一起去撿吧。', replyEn: 'A memory, huh. Then let us go gathering together next time.' },
      { id: 'shion-daily-l2-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '綺麗な色ですね。ありがとうございます。', labelZh: '顏色好漂亮。謝謝你。', labelEn: 'What a beautiful color. Thank you.', replyJa: '夕日の色に似てるの、選んだんだ。', replyZh: '我挑了像夕陽顏色的。', replyEn: 'I chose ones the color of the sunset.' },
      { id: 'shion-daily-l2-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '貝殻って、耳に当てると海の音がするんですよね？', labelZh: '貝殼貼在耳朵上，會聽到海的聲音對吧？', labelEn: 'If you hold a shell to your ear, you hear the sea, right?', replyJa: '……本物の海が、目の前にあるのにね。', replyZh: '……明明真正的海就在眼前呢。', replyEn: '...Even though the real sea is right in front of us.', tsukkomiZh: '紫苑看著你把貝殼貼在耳邊，無奈地笑了。', tsukkomiEn: 'Shion watched you press the shell to your ear and smiled helplessly.' },
    ],
  },
  {
    id: 'shion-daily-l2-5', npcId: 'shion', level: 2,
    topicZh: '生活日文：あたたかい', topicEn: 'Everyday Japanese: atatakai',
    lineJa: '「あたたかい」は、お茶にも、人の心にも使える言葉だよ。',
    lineZh: '「あたたかい（溫暖）」這個詞，對茶、對人心都可以用喔。',
    lineEn: '"Atatakai" is a word you can use for tea, and for a person’s heart, too.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l2-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'シオンさんのお茶も、シオンさんも、あたたかいです。', labelZh: 'Shion 的茶，還有 Shion 本人，都很溫暖。', labelEn: 'Your tea is warm, Shion, and so are you.', replyJa: '……そんなこと言われたら、眼鏡が曇っちゃうよ。', replyZh: '……被你這樣說，眼鏡都要起霧了。', replyEn: '...If you say that, my glasses will fog up.' },
      { id: 'shion-daily-l2-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '素敵な言葉ですね。覚えます。', labelZh: '是很棒的詞呢。我會記住。', labelEn: 'What a lovely word. I will remember it.', replyJa: 'うん。寒い日に思い出してね。', replyZh: '嗯。天冷的時候想起來喔。', replyEn: 'Yes. Remember it on cold days.' },
      { id: 'shion-daily-l2-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'あたたかいと、あついは同じですか？', labelZh: '「あたたかい」和「あつい（熱）」一樣嗎？', labelEn: 'Is "atatakai" the same as "atsui"?', replyJa: '少し違うよ。あついは、火傷しそうな熱さだね。', replyZh: '有點不同。「あつい」是會燙傷的那種熱喔。', replyEn: 'A little different. "Atsui" is heat that could burn you.', tsukkomiZh: '紫苑把茶杯推遠了一點：「これはあたたかい方だよ。」', tsukkomiEn: 'Shion slid the teacup a little farther away: "This one is the warm kind."' },
    ],
  },
  {
    id: 'shion-daily-l2-6', npcId: 'shion', level: 2,
    topicZh: '你笑出來的那一頁', topicEn: 'The page that made you laugh',
    lineJa: '昨日、君が笑ったところ、僕も読み返したよ。……君の笑い声、思い出しながら。',
    lineZh: '昨天你笑出來的那段，我也重讀了喔。……一邊想起你的笑聲。',
    lineEn: 'I reread the part that made you laugh yesterday. ...While remembering your laughter.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l2-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'また一緒に読みましょう。今度は私が、シオンさんの笑うところを見たいです。', labelZh: '再一起讀吧。這次我想看 Shion 笑出來的段落。', labelEn: 'Let us read together again. This time I want to see the part that makes you laugh.', replyJa: 'いいよ。僕が笑うところ、君だけに教えるね。', replyZh: '好啊。我會笑的段落，只告訴你喔。', replyEn: 'All right. I will tell only you which parts make me laugh.' },
      { id: 'shion-daily-l2-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'あそこ、本当に面白かったですよね。', labelZh: '那段真的很有趣對吧。', labelEn: 'That part really was funny, was it not?', replyJa: 'うん。作者の言葉遊びが、上手いんだ。', replyZh: '嗯。作者的文字遊戲很厲害。', replyEn: 'Yes. The author is skilled at wordplay.' },
      { id: 'shion-daily-l2-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '私、笑ってましたか？覚えてないです。', labelZh: '我有笑嗎？我不記得了。', labelEn: 'Did I laugh? I do not remember.', replyJa: '……僕は、覚えてるんだけどな。', replyZh: '……我倒是記得很清楚呢。', replyEn: '...I remember it clearly, though.', tsukkomiZh: '紫苑輕輕翻著書頁，耳朵有點紅。', tsukkomiEn: 'Shion turned the pages softly, his ears a little red.' },
    ],
  },
  {
    id: 'shion-daily-l2-7', npcId: 'shion', level: 2,
    topicZh: '雨後濕掉的長椅', topicEn: 'The bench after rain',
    lineJa: '雨上がりで、長椅が濡れてるね。僕の上着、敷こうか。',
    lineZh: '雨剛停，長椅濕濕的呢。把我的外套鋪著坐好嗎？',
    lineEn: 'The rain just stopped, and the bench is wet. Shall I lay my jacket down for you?',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l2-7-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'そんな、シオンさんが寒くなります。一緒に半分ずつ使いましょう。', labelZh: '那怎麼行，Shion 會冷的。我們一人一半一起用吧。', labelEn: 'No, you would get cold. Let us share it, half and half.', replyJa: '半分ずつ……か。じゃあ、少し近くなるね。', replyZh: '一人一半……嗎。那就會靠得近一點了呢。', replyEn: 'Half and half... Then we will be a little closer.' },
      { id: 'shion-daily-l2-7-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。助かります。', labelZh: '謝謝你，幫大忙了。', labelEn: 'Thank you. That helps a lot.', replyJa: 'どういたしまして。風邪を引かないでね。', replyZh: '不客氣。別感冒了喔。', replyEn: 'You are welcome. Do not catch a cold.' },
      { id: 'shion-daily-l2-7-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: '濡れたまま座ります。平気です。', labelZh: '濕著坐就好，我沒關係。', labelEn: 'I will sit on it wet. I am fine.', replyJa: 'えっ、それは……風邪を引くよ、本当に。', replyZh: '咦，那樣會……真的會感冒喔。', replyEn: 'Eh, that will... You really will catch a cold.', tsukkomiZh: '紫苑慌忙把外套鋪好，堅持讓你坐上去。', tsukkomiEn: 'Shion hurriedly spread his jacket and insisted you sit on it.' },
    ],
  },
  {
    id: 'shion-daily-l2-8', npcId: 'shion', level: 2,
    topicZh: '生活日文：また明日', topicEn: 'Everyday Japanese: mata ashita',
    lineJa: '「さようなら」より「また明日」の方が、僕は好きだな。約束みたいで。',
    lineZh: '比起「さようなら（再見）」，我更喜歡「また明日（明天見）」。像約定一樣。',
    lineEn: 'I like "mata ashita" better than "sayounara". It feels like a promise.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l2-8-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'また明日、シオンさん。約束ですよ。', labelZh: '明天見，Shion。說好了喔。', labelEn: 'See you tomorrow, Shion. It is a promise.', replyJa: 'うん、約束だね。燈籠を灯して、待ってるよ。', replyZh: '嗯，說好了。我會點著燈籠等你喔。', replyEn: 'Yes, a promise. I will light the lantern and wait.' },
      { id: 'shion-daily-l2-8-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '確かに、温かい言い方ですね。', labelZh: '確實，是很溫暖的說法呢。', labelEn: 'It is a warmer way to say it, indeed.', replyJa: 'だろう？　言葉ひとつで、気持ちが変わるんだ。', replyZh: '對吧？一個詞，心情就不一樣了。', replyEn: 'Right? One word can change how it feels.' },
      { id: 'shion-daily-l2-8-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'さようなら！', labelZh: '再見！', labelEn: 'Sayounara!', replyJa: '……急に、遠くへ行っちゃうみたいだね。', replyZh: '……突然像要去很遠的地方一樣呢。', replyEn: '...It suddenly sounds like you are going far away.', tsukkomiZh: '紫苑小聲補了一句：「……また明日、だよ。」', tsukkomiEn: 'Shion added in a small voice: "...Mata ashita, okay?"' },
    ],
  },
```

### Lv3（開始在意）6 組

```ts
  {
    id: 'shion-daily-l3-1', npcId: 'shion', level: 3,
    topicZh: '多泡的那杯茶', topicEn: 'The extra cup of tea',
    lineJa: '{playerName}、昨日来なかったね。……お茶、二杯淹れちゃって、一杯は冷めちゃった。',
    lineZh: '{playerName}，你昨天沒來呢。……茶泡了兩杯，一杯就這樣涼掉了。',
    lineEn: '{playerName}, you did not come yesterday. ...I brewed two cups of tea, and one went cold.',
    emotion: 'sad',
    options: [
      { id: 'shion-daily-l3-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'ごめんなさい。次からは、来られない日は先に伝えますね。', labelZh: '對不起。之後不能來的日子，我會先告訴你。', labelEn: 'I am sorry. From now on, I will tell you in advance when I cannot come.', replyJa: '……ありがとう。それだけで、安心できるよ。', replyZh: '……謝謝。光是這樣，我就能安心了。', replyEn: '...Thank you. That alone puts me at ease.' },
      { id: 'shion-daily-l3-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '昨日は用事があって。今日は来られました。', labelZh: '昨天有事。今天能來了。', labelEn: 'I had something to do yesterday. I could come today.', replyJa: 'うん、今日会えてよかった。', replyZh: '嗯，今天能見到你太好了。', replyEn: 'Yes, I am glad we could meet today.' },
      { id: 'shion-daily-l3-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '冷めたお茶、もったいないですね。', labelZh: '涼掉的茶，好浪費喔。', labelEn: 'What a waste of tea, letting it go cold.', replyJa: '……うん、もったいなかったね。色々と。', replyZh: '……嗯，是很可惜呢。各種意義上。', replyEn: '...Yes, it was a waste. In many ways.', tsukkomiZh: '紫苑看著茶杯，輕輕嘆了口氣：「心配したんだよ、少し。」', tsukkomiEn: 'Shion looked at the teacup and sighed softly: "I was worried, a little."' },
    ],
  },
  {
    id: 'shion-daily-l3-2', npcId: 'shion', level: 3,
    topicZh: '生活日文：気になる', topicEn: 'Everyday Japanese: ki ni naru',
    lineJa: '「気になる」って、頭から離れないことだよ。……最近、僕はある人が気になってる。',
    lineZh: '「気になる」是指在意到腦中揮之不去。……最近，我很在意某個人。',
    lineEn: '"Ki ni naru" means someone stays on your mind. ...Lately, there is someone on mine.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l3-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'その人、私だったら嬉しいです。', labelZh: '如果那個人是我，我會很開心。', labelEn: 'I would be happy if that person were me.', replyJa: '……答えは、もう分かってるくせに。', replyZh: '……明明你早就知道答案了。', replyEn: '...You already know the answer.' },
      { id: 'shion-daily-l3-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '誰ですか？気になります。', labelZh: '是誰啊？我很好奇（気になる）。', labelEn: 'Who is it? Now I am curious — ki ni naru.', replyJa: '上手い使い方だね。……でも、秘密だよ。', replyZh: '用得很巧妙呢。……不過，是秘密喔。', replyEn: 'Nice use of the phrase. ...But it is a secret.' },
      { id: 'shion-daily-l3-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '気になるって、病気のことですか？', labelZh: '「気になる」是生病的意思嗎？', labelEn: 'Does "ki ni naru" mean getting sick?', replyJa: '……ある意味、そうかもしれないね。', replyZh: '……某種意義上，也許是吧。', replyEn: '...In a way, perhaps it does.', tsukkomiZh: '紫苑苦笑著把臉埋進書裡，只露出紅紅的耳朵。', tsukkomiEn: 'Shion buried his face in his book with a wry smile, only his red ears showing.' },
    ],
  },
  {
    id: 'shion-daily-l3-3', npcId: 'shion', level: 3,
    topicZh: '擦眼鏡的空檔', topicEn: 'While he cleans his glasses',
    lineJa: '眼鏡を拭く間、君の顔がぼやけて見えるんだ。……少し、不安になる。',
    lineZh: '擦眼鏡的時候，你的臉看起來模模糊糊的。……會讓我有點不安。',
    lineEn: 'While I clean my glasses, your face looks blurred. ...It makes me a little uneasy.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l3-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大丈夫、ここにいますよ。声で分かりますか？', labelZh: '沒事，我在這裡喔。聽聲音認得出來嗎？', labelEn: 'It is all right, I am right here. Can you tell by my voice?', replyJa: 'うん。君の声なら、目を閉じても分かるよ。', replyZh: '嗯。你的聲音，就算閉著眼睛我也認得出來。', replyEn: 'Yes. I would know your voice even with my eyes closed.' },
      { id: 'shion-daily-l3-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'すぐ終わりますよ。ゆっくり拭いてください。', labelZh: '馬上就好了。慢慢擦吧。', labelEn: 'It will be done soon. Take your time wiping them.', replyJa: 'ありがとう。……はい、よく見えるようになった。', replyZh: '謝謝。……好了，看清楚了。', replyEn: 'Thank you. ...There, now I can see clearly.' },
      { id: 'shion-daily-l3-3-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'じゃあ、隠れてみますね。', labelZh: '那我躲起來看看。', labelEn: 'Then let me try hiding.', replyJa: 'えっ、やめてよ。……本当に不安になるから。', replyZh: '咦，不要啦。……我真的會不安的。', replyEn: 'Eh, please do not. ...I really would get uneasy.', tsukkomiZh: '紫苑慌忙戴上還沒擦完的眼鏡，四處張望找你。', tsukkomiEn: 'Shion hurriedly put his half-cleaned glasses back on and looked around for you.' },
    ],
  },
  {
    id: 'shion-daily-l3-4', npcId: 'shion', level: 3,
    topicZh: '書裡夾著的舊信', topicEn: 'The old letter in his book',
    lineJa: 'この本に、昔の手紙が挟まってるんだ。……まだ、返事を書けてない手紙。',
    lineZh: '這本書裡夾著一封以前的信。……一封我還沒回覆的信。',
    lineEn: 'There is an old letter tucked in this book. ...A letter I still have not answered.',
    emotion: 'sad',
    options: [
      { id: 'shion-daily-l3-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '話したくなったら聞きます。話さなくても、隣にいます。', labelZh: '想說的時候我會聽。不說也沒關係，我會在你旁邊。', labelEn: 'I will listen when you want to talk. And if not, I will still be beside you.', replyJa: '……君は、そういうところが優しいね。ありがとう。', replyZh: '……你這一點真的很溫柔。謝謝你。', replyEn: '...That is what makes you so kind. Thank you.' },
      { id: 'shion-daily-l3-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '大切な手紙なんですね。', labelZh: '是很重要的信呢。', labelEn: 'It must be an important letter.', replyJa: 'うん。いつか、ちゃんと向き合いたいんだ。', replyZh: '嗯。總有一天，我想好好面對它。', replyEn: 'Yes. Someday, I want to face it properly.' },
      { id: 'shion-daily-l3-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '読んでもいいですか？', labelZh: '我可以讀嗎？', labelEn: 'May I read it?', replyJa: '……それは、まだダメかな。ごめんね。', replyZh: '……那個，還不行喔。抱歉。', replyEn: '...That one, not yet. I am sorry.', tsukkomiZh: '紫苑輕輕合上書，像合上一扇還沒準備好打開的門。', tsukkomiEn: 'Shion gently closed the book, like closing a door he was not ready to open.' },
    ],
  },
  {
    id: 'shion-daily-l3-5', npcId: 'shion', level: 3,
    topicZh: '生活日文：そばにいる', topicEn: 'Everyday Japanese: soba ni iru',
    lineJa: '「そばにいる」は、近くにいること。……今日は、もう少しそばにいてもいい？',
    lineZh: '「そばにいる」是在身邊的意思。……今天，我可以再靠近一點嗎？',
    lineEn: '"Soba ni iru" means to be by someone’s side. ...May I stay a little closer today?',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l3-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい。私も、シオンさんのそばにいたいです。', labelZh: '好。我也想待在 Shion 身邊。', labelEn: 'Yes. I want to be by your side too, Shion.', replyJa: '……じゃあ、長椅の真ん中は、もういらないね。', replyZh: '……那長椅中間的空位，就不需要了呢。', replyEn: '...Then we no longer need the space in the middle of the bench.' },
      { id: 'shion-daily-l3-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですよ。ここ、座ってください。', labelZh: '好啊。請坐這裡。', labelEn: 'Of course. Please sit here.', replyJa: 'ありがとう。落ち着くなあ。', replyZh: '謝謝。好安心啊。', replyEn: 'Thank you. This is calming.' },
      { id: 'shion-daily-l3-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'そばって、麺のそばですか？', labelZh: '「そば」是麵的那個蕎麥麵嗎？', labelEn: 'Is "soba" the noodle kind of soba?', replyJa: '……違うよ。でも、少しお腹が空いたかも。', replyZh: '……不是喔。不過，我好像有點餓了。', replyEn: '...It is not. But now I might be a little hungry.', tsukkomiZh: '浪漫的氣氛被蕎麥麵打斷，紫苑無奈地笑了。', tsukkomiEn: 'The romantic mood was interrupted by noodles, and Shion laughed helplessly.' },
    ],
  },
  {
    id: 'shion-daily-l3-6', npcId: 'shion', level: 3,
    topicZh: '浪聲與心跳', topicEn: 'Waves and a heartbeat',
    lineJa: '波の音を聞いてると、心臓の音と重なる気がするんだ。……聞こえる？',
    lineZh: '聽著浪聲，感覺會和心跳聲重疊呢。……你聽得到嗎？',
    lineEn: 'Listening to the waves, they seem to overlap with my heartbeat. ...Can you hear it?',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l3-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '近づけば、聞こえるかもしれませんね。', labelZh: '靠得近一點，也許就聽得到了呢。', labelEn: 'If I come closer, I might be able to hear it.', replyJa: '……じゃあ、ほら。少しだけ、近づいて。', replyZh: '……那，來吧。再靠近一點點。', replyEn: '...Then here. Come a little closer.' },
      { id: 'shion-daily-l3-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '波の音、落ち着きますね。', labelZh: '浪聲讓人很放鬆呢。', labelEn: 'The sound of the waves is calming.', replyJa: 'うん。何も考えなくていい時間だね。', replyZh: '嗯。是可以什麼都不想的時間呢。', replyEn: 'Yes. A time when we do not have to think about anything.' },
      { id: 'shion-daily-l3-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '心臓の音って、病院で聞くやつですか？', labelZh: '心跳聲是醫院裡聽的那種嗎？', labelEn: 'Heartbeat sounds, like the ones at a hospital?', replyJa: '……そういう意味じゃないんだけどな。', replyZh: '……我不是那個意思啦。', replyEn: '...That is not what I meant.', tsukkomiZh: '紫苑把書擋在臉前，小聲說：「ドキドキしてるってことだよ。」', tsukkomiEn: 'Shion hid behind his book and whispered: "It means my heart is pounding."' },
    ],
  },
```

### Lv4（親近依賴）6 組

```ts
  {
    id: 'shion-daily-l4-1', npcId: 'shion', level: 4,
    topicZh: '在長椅上打個盹', topicEn: 'A nap on the bench',
    lineJa: '{playerName}、今日は少し疲れたんだ。……隣で、少しだけ眠ってもいい？　起きたら君がいてほしい。',
    lineZh: '{playerName}，我今天有點累。……我可以在你旁邊睡一下嗎？醒來的時候，希望你還在。',
    lineEn: '{playerName}, I am a little tired today. ...May I sleep beside you for a while? I want you to be here when I wake.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l4-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'どうぞ。私の肩、貸します。起きるまで、ここにいます。', labelZh: '請吧。我的肩膀借你。直到你醒來，我都會在這裡。', labelEn: 'Please do. You can borrow my shoulder. I will be here until you wake.', replyJa: '……ありがとう。君の隣だと、安心して眠れそうだ。', replyZh: '……謝謝。在你身邊，好像能安心睡著。', replyEn: '...Thank you. Beside you, I think I can sleep in peace.' },
      { id: 'shion-daily-l4-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'いいですよ。時間になったら起こしますね。', labelZh: '好啊。時間到我會叫醒你。', labelEn: 'Of course. I will wake you when it is time.', replyJa: '助かるよ。……おやすみ、少しだけ。', replyZh: '幫大忙了。……晚安，一下下就好。', replyEn: 'That helps. ...Good night, just for a little while.' },
      { id: 'shion-daily-l4-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '寝顔、写真に撮ってもいいですか？', labelZh: '睡臉可以拍照嗎？', labelEn: 'May I take a photo of your sleeping face?', replyJa: '……それは、恥ずかしいからダメ。', replyZh: '……那個太害羞了，不行。', replyEn: '...That is too embarrassing. No.', tsukkomiZh: '紫苑把書蓋在臉上，悶悶地說：「見ないでね。」', tsukkomiEn: 'Shion covered his face with his book and mumbled: "Do not look, okay?"' },
    ],
  },
  {
    id: 'shion-daily-l4-2', npcId: 'shion', level: 4,
    topicZh: '生活日文：お疲れさま', topicEn: 'Everyday Japanese: otsukaresama',
    lineJa: '「頑張って」より「お疲れさま」が好きなんだ。頑張った人を、ねぎらう言葉だから。',
    lineZh: '比起「頑張って（加油）」，我更喜歡「お疲れさま（辛苦了）」。因為那是慰勞努力過的人的話。',
    lineEn: 'I like "otsukaresama" more than "ganbatte". It is a word that comforts someone who has already tried hard.',
    emotion: 'normal',
    options: [
      { id: 'shion-daily-l4-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'お疲れさま、シオンさん。今日もここにいてくれて、ありがとう。', labelZh: '辛苦了，Shion。謝謝你今天也在這裡。', labelEn: 'Otsukaresama, Shion. Thank you for being here again today.', replyJa: '……その言葉、君に言われると、胸が温かくなるね。', replyZh: '……這句話被你說出口，心裡就暖起來了。', replyEn: '...When you say those words, my chest grows warm.' },
      { id: 'shion-daily-l4-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '優しい言葉ですね。覚えます。', labelZh: '是很溫柔的話呢。我會記住。', labelEn: 'What a gentle phrase. I will remember it.', replyJa: 'うん。疲れた人に、かけてあげてね。', replyZh: '嗯。對疲憊的人說說看喔。', replyEn: 'Yes. Say it to someone who is tired.' },
      { id: 'shion-daily-l4-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'じゃあ、もっと頑張ってください！', labelZh: '那請你再加油一點！', labelEn: 'Then please try even harder!', replyJa: '……今の話、聞いてた？', replyZh: '……我剛剛說的話，你有在聽嗎？', replyEn: '...Were you listening to what I just said?', tsukkomiZh: '紫苑無力地垂下肩膀，抱著書嘆氣。', tsukkomiEn: 'Shion’s shoulders slumped as he sighed into his book.' },
    ],
  },
  {
    id: 'shion-daily-l4-3', npcId: 'shion', level: 4,
    topicZh: '只借給你的書', topicEn: 'The book lent only to you',
    lineJa: 'この本、誰にも貸したことがないんだ。……でも、{playerName}なら、貸してもいい。',
    lineZh: '這本書，我從沒借給任何人過。……不過如果是 {playerName}，可以借你。',
    lineEn: 'I have never lent this book to anyone. ...But for you, {playerName}, I would.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l4-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大切に読みます。読み終わったら、感想を聞いてくださいね。', labelZh: '我會珍惜地讀。讀完之後，請聽我說感想喔。', labelEn: 'I will read it with care. When I finish, please listen to my thoughts.', replyJa: 'うん。返しに来る日を、楽しみに待ってる。', replyZh: '嗯。我會期待你來還書的那天。', replyEn: 'Yes. I will look forward to the day you return it.' },
      { id: 'shion-daily-l4-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '本当にいいんですか？ありがとうございます。', labelZh: '真的可以嗎？謝謝你。', labelEn: 'Are you sure? Thank you.', replyJa: '君なら、大丈夫だと思うから。', replyZh: '因為是你，我覺得沒問題。', replyEn: 'Because it is you, I think it will be fine.' },
      { id: 'shion-daily-l4-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'じゃあ、友達にも貸してあげますね。', labelZh: '那我也借給朋友看喔。', labelEn: 'Then I will lend it to my friends too.', replyJa: '……それは、ダメ。君だけだよ。', replyZh: '……那個不行。只能是你。', replyEn: '...That is not allowed. Only you.', tsukkomiZh: '紫苑難得用力搖頭，把書抱回懷裡又遞出來，猶豫不決。', tsukkomiEn: 'Shion shook his head firmly for once, hugging the book back before offering it again.' },
    ],
  },
  {
    id: 'shion-daily-l4-4', npcId: 'shion', level: 4,
    topicZh: '冰涼的手指', topicEn: 'Cold fingers',
    lineJa: '手が冷たいんだ。茶碗を持つと、少し温まるけど。……君の手は、温かい？',
    lineZh: '我的手很冰。握著茶杯會暖一點。……你的手溫暖嗎？',
    lineEn: 'My hands are cold. Holding the teacup warms them a little. ...Are your hands warm?',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l4-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '温かいですよ。ほら、握ってみてください。', labelZh: '很溫暖喔。來，握握看。', labelEn: 'They are warm. Here, try holding my hand.', replyJa: '……本当だ。温かい。もう少し、このままでいい？', replyZh: '……真的。好溫暖。可以再這樣一下嗎？', replyEn: '...It is true. So warm. May we stay like this a little longer?' },
      { id: 'shion-daily-l4-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '温かいお茶、おかわり淹れましょうか。', labelZh: '我再泡一杯熱茶給你好嗎？', labelEn: 'Shall I brew you another cup of warm tea?', replyJa: 'ありがとう。君の淹れるお茶、好きだよ。', replyZh: '謝謝。我喜歡你泡的茶喔。', replyEn: 'Thank you. I like the tea you brew.' },
      { id: 'shion-daily-l4-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '手袋、買えばいいのに。', labelZh: '買手套就好了啊。', labelEn: 'You should just buy gloves.', replyJa: '……そうだね。手袋、買おうか。', replyZh: '……也對。買手套好了。', replyEn: '...You are right. Perhaps I should buy gloves.', tsukkomiZh: '紫苑把手縮回袖子裡，小聲說：「本当は、君の手がよかったんだけど。」', tsukkomiEn: 'Shion tucked his hands into his sleeves and whispered: "I really wanted your hand, though."' },
    ],
  },
  {
    id: 'shion-daily-l4-5', npcId: 'shion', level: 4,
    topicZh: '生活日文：〜てほしい', topicEn: 'Everyday Japanese: I want you to...',
    lineJa: '「〜てほしい」は、願いを伝える言い方だよ。……僕は、君に明日も来てほしい。',
    lineZh: '「〜てほしい」是傳達願望的說法。……我希望你明天也來。',
    lineEn: '"~te hoshii" is how you express a wish. ...I want you to come tomorrow too.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l4-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '私も、シオンさんに笑ってほしいです。明日、来ますね。', labelZh: '我也希望 Shion 能笑。明天我會來喔。', labelEn: 'I want you to smile, Shion. I will come tomorrow.', replyJa: '……じゃあ、笑う練習をしておくね。', replyZh: '……那我先練習微笑好了。', replyEn: '...Then I will practice smiling.' },
      { id: 'shion-daily-l4-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '分かりました。明日も来ます。', labelZh: '知道了。明天也會來。', labelEn: 'Understood. I will come tomorrow too.', replyJa: 'ありがとう。待ってるよ。', replyZh: '謝謝。我會等你喔。', replyEn: 'Thank you. I will be waiting.' },
      { id: 'shion-daily-l4-5-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '私は、お金がほしいです。', labelZh: '我想要錢。', labelEn: 'I want money.', replyJa: '……それは「〜てほしい」じゃなくて、ただの「ほしい」だね。', replyZh: '……那不是「〜てほしい」，只是「ほしい（想要）」喔。', replyEn: '...That is not "~te hoshii", just plain "hoshii".', tsukkomiZh: '紫苑扶了扶眼鏡，認真地訂正你的文法。', tsukkomiEn: 'Shion adjusted his glasses and earnestly corrected your grammar.' },
    ],
  },
  {
    id: 'shion-daily-l4-6', npcId: 'shion', level: 4,
    topicZh: '燈籠熄掉的夜晚', topicEn: 'The night the lantern went out',
    lineJa: 'あ、燈籠が消えた。……実は僕、暗いのが少し苦手なんだ。君がいて、よかった。',
    lineZh: '啊，燈籠熄了。……其實我有點怕黑。你在這裡，真是太好了。',
    lineEn: 'Ah, the lantern went out. ...The truth is, I am not good with the dark. I am glad you are here.',
    emotion: 'sad',
    options: [
      { id: 'shion-daily-l4-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '大丈夫です。私が隣にいます。星も、綺麗ですよ。', labelZh: '沒事的。我在你旁邊。星星也很漂亮喔。', labelEn: 'It is all right. I am beside you. And the stars are beautiful.', replyJa: '……うん。君といると、暗闇も悪くないね。', replyZh: '……嗯。和你在一起，黑暗也沒那麼糟了。', replyEn: '...Yes. With you, even the darkness is not so bad.' },
      { id: 'shion-daily-l4-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '火、つけ直しましょうか。', labelZh: '我重新點火好嗎？', labelEn: 'Shall I relight it?', replyJa: 'ありがとう。……でも、もう少しだけ、このままでもいいかな。', replyZh: '謝謝。……不過，再這樣一下下也可以嗎？', replyEn: 'Thank you. ...But may we stay like this just a little longer?' },
      { id: 'shion-daily-l4-6-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'じゃあ、暗闇でかくれんぼしましょう！', labelZh: '那我們在黑暗裡玩捉迷藏吧！', labelEn: 'Then let us play hide-and-seek in the dark!', replyJa: 'えっ、それは本当にやめて……。', replyZh: '咦，那個真的不要……。', replyEn: 'Eh, please really do not...', tsukkomiZh: '紫苑緊緊抓住你的袖子，死都不放手。', tsukkomiEn: 'Shion clung tightly to your sleeve and would not let go.' },
    ],
  },
```

### Lv5（告白前的親密）6 組

```ts
  {
    id: 'shion-daily-l5-1', npcId: 'shion', level: 5,
    topicZh: '捨不得讀完的最後一頁', topicEn: 'The last page he cannot finish',
    lineJa: 'この本、最後の一ページが読めないんだ。終わるのが、寂しくて。……君との時間も、同じだね。',
    lineZh: '這本書，最後一頁我讀不下去。因為結束太寂寞了。……和你在一起的時間，也是一樣呢。',
    lineEn: 'I cannot read the last page of this book. Ending it feels too lonely. ...My time with you is the same.',
    emotion: 'sad',
    options: [
      { id: 'shion-daily-l5-1-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '終わりじゃありません。私たちの物語は、まだ続きますよ。', labelZh: '這不是結束。我們的故事，還會繼續下去喔。', labelEn: 'It is not the end. Our story will still continue.', replyJa: '……うん。君と、続きを書いていきたいな。', replyZh: '……嗯。我想和你一起，把後續寫下去。', replyEn: '...Yes. I want to write what comes next, together with you.' },
      { id: 'shion-daily-l5-1-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ゆっくり読めばいいですよ。急がなくて。', labelZh: '慢慢讀就好。不用急。', labelEn: 'Just read it slowly. There is no need to hurry.', replyJa: 'そうだね。君が教えてくれた「ゆっくり」だね。', replyZh: '也對。是你教我的「ゆっくり（慢慢來）」呢。', replyEn: 'You are right. The "yukkuri" you taught me.' },
      { id: 'shion-daily-l5-1-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'じゃあ、私が代わりに読みますね。結末は——', labelZh: '那我代替你讀吧。結局是——', labelEn: 'Then I will read it for you. The ending is—', replyJa: '待って、それだけはやめて……。', replyZh: '等一下，唯獨那個不要……。', replyEn: 'Wait, anything but that...', tsukkomiZh: '紫苑慌忙捂住你的嘴，耳朵紅透了：「心臓に悪いよ。」', tsukkomiEn: 'Shion hurriedly covered your mouth, ears bright red: "That is bad for my heart."' },
    ],
  },
  {
    id: 'shion-daily-l5-2', npcId: 'shion', level: 5,
    topicZh: '生活日文：ずっと', topicEn: 'Everyday Japanese: zutto',
    lineJa: '「ずっと」は、長い時間続くこと。……ねえ、{playerName}。ずっと、ここにいてくれる？',
    lineZh: '「ずっと」是持續很久的意思。……吶，{playerName}。你會一直待在這裡嗎？',
    lineEn: '"Zutto" means for a long, long time. ...Hey, {playerName}. Will you stay here, always?',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l5-2-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'はい、ずっと。シオンさんの隣が、私の場所です。', labelZh: '嗯，一直。Shion 的身邊，就是我的位置。', labelEn: 'Yes, always. Beside you is my place, Shion.', replyJa: '……嬉しい。じゃあ、この長椅は、二人の場所だね。', replyZh: '……好開心。那這張長椅，就是我們兩個人的位置了呢。', replyEn: '...I am so happy. Then this bench is our place, the two of us.' },
      { id: 'shion-daily-l5-2-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'できる限り、ここに来ますね。', labelZh: '我會盡可能來這裡的。', labelEn: 'I will come here as much as I can.', replyJa: 'うん、それで十分だよ。ありがとう。', replyZh: '嗯，這樣就夠了。謝謝你。', replyEn: 'Yes, that is more than enough. Thank you.' },
      { id: 'shion-daily-l5-2-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: 'ずっと座ってると、お尻が痛くなります。', labelZh: '一直坐著，屁股會痛。', labelEn: 'Sitting forever would make my bottom hurt.', replyJa: '……そういう意味じゃ、ないんだけどな。', replyZh: '……我不是那個意思啦。', replyEn: '...That is not what I meant.', tsukkomiZh: '紫苑把臉埋進書裡，肩膀微微顫抖，不知是笑還是哭。', tsukkomiEn: 'Shion buried his face in his book, shoulders trembling — laughing or crying, it was hard to tell.' },
    ],
  },
  {
    id: 'shion-daily-l5-3', npcId: 'shion', level: 5,
    topicZh: '只剩兩人份的茶葉', topicEn: 'Tea leaves for two',
    lineJa: '茶葉が、ちょうど二人分だけ残ってるんだ。……明日、君と飲むために取っておいた。',
    lineZh: '茶葉剛好只剩兩人份。……是為了明天和你一起喝，我特地留著的。',
    lineEn: 'There are just enough tea leaves left for two. ...I saved them to drink with you tomorrow.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l5-3-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '明日が楽しみです。シオンさんと飲むお茶が、一番好きです。', labelZh: '好期待明天。和 Shion 一起喝的茶，我最喜歡了。', labelEn: 'I look forward to tomorrow. Tea with you is my favorite of all.', replyJa: '……じゃあ、新しい茶葉も、君の好きな味を選ぼう。', replyZh: '……那新的茶葉，也選你喜歡的味道吧。', replyEn: '...Then for the new tea leaves, let us choose a flavor you like.' },
      { id: 'shion-daily-l5-3-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'ありがとうございます。明日、来ますね。', labelZh: '謝謝你。明天我會來喔。', labelEn: 'Thank you. I will come tomorrow.', replyJa: 'うん。燈籠を灯して、待ってる。', replyZh: '嗯。我會點著燈籠等你。', replyEn: 'Yes. I will light the lantern and wait.' },
      { id: 'shion-daily-l5-3-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '一人で全部飲んじゃえばいいのに。', labelZh: '一個人全部喝掉就好了啊。', labelEn: 'You should just drink it all yourself.', replyJa: '……一人で飲むお茶は、味がしないんだ。', replyZh: '……一個人喝的茶，是沒有味道的。', replyEn: '...Tea drunk alone has no taste.', tsukkomiZh: '紫苑輕輕搖頭，把茶葉罐抱在懷裡。', tsukkomiEn: 'Shion shook his head softly and cradled the tea tin in his arms.' },
    ],
  },
  {
    id: 'shion-daily-l5-4', npcId: 'shion', level: 5,
    topicZh: '只給你看的素顏', topicEn: 'The face shown only to you',
    lineJa: '眼鏡を外した顔、君にしか見せたことがないんだ。……変じゃない？',
    lineZh: '摘下眼鏡的臉，我只給你看過。……不會奇怪吧？',
    lineEn: 'You are the only one who has seen my face without glasses. ...Does it look strange?',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l5-4-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '素敵です。眼鏡のシオンさんも、素顔のシオンさんも、好きです。', labelZh: '很帥氣。戴眼鏡的 Shion、素顏的 Shion，我都喜歡。', labelEn: 'You look wonderful. I like you with glasses, and without them too.', replyJa: '……好き、か。その言葉、もう少し聞いていたいな。', replyZh: '……喜歡，嗎。那句話，我想再多聽一點。', replyEn: '...Like, huh. I want to hear that word a little more.' },
      { id: 'shion-daily-l5-4-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '優しい目をしてますね。', labelZh: '你的眼睛很溫柔呢。', labelEn: 'You have gentle eyes.', replyJa: 'ありがとう。……君を見るとき、特にね。', replyZh: '謝謝。……看著你的時候，特別是。', replyEn: 'Thank you. ...Especially when I look at you.' },
      { id: 'shion-daily-l5-4-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '誰ですか？', labelZh: '你是哪位？', labelEn: 'Who are you?', replyJa: '……えっ、そんなに変わる？', replyZh: '……咦，差這麼多嗎？', replyEn: '...Eh, do I look that different?', tsukkomiZh: '紫苑慌忙戴回眼鏡，委屈地說：「僕だよ、シオンだよ。」', tsukkomiEn: 'Shion hurriedly put his glasses back on and said plaintively: "It is me, Shion."' },
    ],
  },
  {
    id: 'shion-daily-l5-5', npcId: 'shion', level: 5,
    topicZh: '生活日文：好きの強さ', topicEn: 'Everyday Japanese: degrees of suki',
    lineJa: '「好き」より強いのが「大好き」。その先は……「愛してる」。重い言葉だから、大切に使うんだ。',
    lineZh: '比「好き（喜歡）」更強的是「大好き（最喜歡）」。再往上是……「愛してる（我愛你）」。是很重的話，要珍惜地使用。',
    lineEn: 'Stronger than "suki" is "daisuki". Beyond that is... "aishiteru". It is a heavy phrase, so we use it with care.',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l5-5-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: 'じゃあ、私はシオンさんが大好きです。その先は……いつか。', labelZh: '那我對 Shion 是「大好き」。再往上的……總有一天。', labelEn: 'Then I "daisuki" you, Shion. And beyond that... someday.', replyJa: '……うん。いつか、僕から言わせてね。', replyZh: '……嗯。總有一天，讓我先說出口喔。', replyEn: '...Yes. Someday, let me be the one to say it first.' },
      { id: 'shion-daily-l5-5-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: '言葉の重さ、大切にします。', labelZh: '話語的重量，我會珍惜的。', labelEn: 'I will treasure the weight of those words.', replyJa: '君なら、分かってくれると思ってた。', replyZh: '我就知道，你會懂的。', replyEn: 'I knew you would understand.' },
      { id: 'shion-daily-l5-5-c', kind: 'blunder', delta: -5, emotion: 'surprise', labelJa: 'じゃあ、このお茶、愛してます！', labelZh: '那這杯茶，我愛你！', labelEn: 'Then, this tea — aishiteru!', replyJa: 'えっ、お茶に愛してるは、重すぎるよ……。', replyZh: '咦，對茶說「愛してる」太沉重了啦……。', replyEn: 'Eh, "aishiteru" for tea is far too heavy...', tsukkomiZh: '紫苑看著茶杯，哭笑不得：「お茶が照れてるよ。」', tsukkomiEn: 'Shion looked at the teacup, torn between laughter and tears: "The tea is blushing."' },
    ],
  },
  {
    id: 'shion-daily-l5-6', npcId: 'shion', level: 5,
    topicZh: '明晚燈籠下的約定', topicEn: 'A promise under tomorrow’s lantern',
    lineJa: '{playerName}、明日、この燈籠の下で、大切な話があるんだ。……来てくれる？',
    lineZh: '{playerName}，明天在這盞燈籠下，我有重要的話想說。……你會來嗎？',
    lineEn: '{playerName}, tomorrow, under this lantern, I have something important to say. ...Will you come?',
    emotion: 'blush',
    options: [
      { id: 'shion-daily-l5-6-a', kind: 'big', delta: 15, emotion: 'blush', labelJa: '必ず行きます。私も、伝えたいことがあります。', labelZh: '我一定會去。我也有想傳達給你的事。', labelEn: 'I will definitely come. I have something I want to tell you, too.', replyJa: '……じゃあ、明日。燈籠を一番明るくして、待ってるね。', replyZh: '……那就明天見。我會把燈籠點到最亮，等著你喔。', replyEn: '...Then tomorrow. I will make the lantern as bright as it can be, and wait for you.' },
      { id: 'shion-daily-l5-6-b', kind: 'normal', delta: 5, emotion: 'normal', labelJa: 'はい、行きます。楽しみにしてますね。', labelZh: '好，我會去。很期待喔。', labelEn: 'Yes, I will come. I look forward to it.', replyJa: 'ありがとう。今夜は、眠れなさそうだな。', replyZh: '謝謝。今晚好像會睡不著了呢。', replyEn: 'Thank you. I do not think I will sleep tonight.' },
      { id: 'shion-daily-l5-6-c', kind: 'blunder', delta: -5, emotion: 'sad', labelJa: '大切な話って、宿題ですか？', labelZh: '重要的話，是作業嗎？', labelEn: 'Something important — is it homework?', replyJa: '……宿題じゃないよ。もっと、大切なことだよ。', replyZh: '……不是作業喔。是更重要的事。', replyEn: '...It is not homework. It is something far more important.', tsukkomiZh: '紫苑深吸一口氣，把書抱緊：「明日、ちゃんと伝えるから。」', tsukkomiEn: 'Shion took a deep breath and hugged his book tight: "Tomorrow, I will tell you properly."' },
    ],
  },
```

---

