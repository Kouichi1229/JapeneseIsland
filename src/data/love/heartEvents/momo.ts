/**
 * モモ（心動廣場案內員）的 Lv.1～Lv.5 五場心動劇場（純資料）。
 *
 * Lv.1／Lv.2 為初識與背景初心；Lv.3 秘密心事、Lv.4 曖昧依賴、
 * Lv.5 浪漫告白並頒發專屬定情信物。型別與全島彙整見 `./index.ts`。
 */
import type { LoveHeartEvent } from './types';

export const MOMO_HEART_EVENTS: LoveHeartEvent[] = [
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
      { id: 'momo-heart-lv1-opt-c', delta: -10, emotion: 'sad', labelJa: '手をつなぐのは、ちょっと……。', labelZh: '牽手的話，有點……', labelEn: 'Holding hands is a little...', replyJa: 'あ……うん、ごめんね。モモ、調子に乗りすぎた。', replyZh: '啊……嗯，抱歉。Momo 太得意忘形了。', replyEn: 'Ah... yeah, sorry. I got carried away.', tsukkomiZh: 'モモは手を引っ込めて、地図をぎゅっと握り直した。', tsukkomiEn: 'Momo pulled her hand back and gripped her map tightly.' },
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
      { id: 'momo-heart-lv2-opt-c', delta: -10, emotion: 'sad', labelJa: '専属は、ちょっと重いかな……。', labelZh: '專屬的話，有點沉重耶……', labelEn: 'Exclusive sounds a little heavy...', replyJa: '……そっか。うん、モモ、図々しかったね。', replyZh: '……這樣啊。嗯，Momo 太厚臉皮了。', replyEn: '...I see. Yeah, I was too pushy.', tsukkomiZh: 'モモは地図をそっと畳んで、笑顔を作り直した。', tsukkomiEn: 'Momo quietly folded the map and rebuilt her smile.' },
    ],
    closing: { ja: '地図はあげるね。……モモのこと、忘れないでね、{playerName}。', zh: '地圖送你。……不要忘記 Momo 喔，{playerName}。', en: 'The map is yours. ...Do not forget me, {playerName}.' },
  },
  {
    id: 'momo-heart-lv3', npcId: 'momo', level: 3,
    titleZh: '藏起來的地圖', titleEn: 'The map she hid away',
    location: { x: 33, z: 20, label: '跨運河紅橋', labelZh: '跨運河紅橋', labelEn: 'Red canal bridge' },
    timeOfDay: 'day',
    lines: [
      { id: 'momo-heart-lv3-1', emotion: 'sad', ja: '……あ、{playerName}。ごめん、今日はあんまり元気じゃないの。', zh: '……啊，{playerName}。抱歉，今天沒什麼精神。', en: '...Oh, {playerName}. Sorry, I am not very energetic today.' },
      { id: 'momo-heart-lv3-2', emotion: 'sad', ja: '案内検定、落ちちゃった。しかも「説明が浅い」って言われて。', zh: '導遊檢定沒過。還被說「說明太淺」。', en: 'I failed the guide certification. They said my explanations were too shallow.' },
      { id: 'momo-heart-lv3-3', emotion: 'normal', ja: 'モモ、元気だけが取り柄だと思ってたの。……それも、だめだったんだ。', zh: 'Momo 本來以為自己只有元氣這個優點。……結果連這個也不行。', en: 'I thought being cheerful was my only strength. ...Turns out even that was not enough.' },
      { id: 'momo-heart-lv3-4', emotion: 'sad', ja: 'この地図も、もう捨てようかな。誰にも案内できっこないし。', zh: '這張地圖，乾脆丟掉好了。反正我也帶不了誰。', en: 'Maybe I should throw this map away. I cannot guide anyone anyway.' },
      { id: 'momo-heart-lv3-5', emotion: 'surprise', ja: 'あ、でもね、{playerName}にだけは、最後に一度だけ案内したかったの。', zh: '啊，可是呢，至少想為 {playerName} 做最後一次導覽。', en: 'Ah, but I wanted to guide you, {playerName}, at least one last time.' },
      { id: 'momo-heart-lv3-6', emotion: 'blush', ja: '……その、迷惑じゃなかったら、だけど。', zh: '……那個，如果不麻煩你的話。', en: '...That is, only if it is not a bother.' },
    ],
    options: [
      { id: 'momo-heart-lv3-opt-a', delta: 15, emotion: 'blush', labelJa: '迷惑なわけないです。モモの案内、私はずっと前から楽しみにしてました。', labelZh: '怎麼會麻煩。Momo 的導覽，我從很久以前就期待著。', labelEn: 'It is never a bother. I have been looking forward to your guide for so long.', replyJa: '……えへへ。じゃあ、地図、捨てないでおくね。', replyZh: '……嘿嘿。那地圖，我就不丟了。', replyEn: '...Hehe. Then I will keep the map.' },
      { id: 'momo-heart-lv3-opt-b', delta: 5, emotion: 'normal', labelJa: '落ちたのは残念でしたけど、モモは十分すごいですよ。', labelZh: '沒過很可惜，但 Momo 已經很厲害了。', labelEn: 'It is a shame you failed, but you are already amazing.', replyJa: 'そ、そう言ってもらえると、ちょっと救われるかも。', replyZh: '被、被你這樣說，好像有點被救到了。', replyEn: 'H-hearing that kind of saves me a little.' },
      { id: 'momo-heart-lv3-opt-c', delta: -10, emotion: 'sad', labelJa: '説明が浅いって、たしかにそうかも。', labelZh: '說說明太淺，好像也確實如此。', labelEn: 'Shallow explanations — that does sound true.', replyJa: '……うん。モモ、もっと勉強するね。', replyZh: '……嗯。Momo 會再好好學習的。', replyEn: '...Yeah. I will study harder.', tsukkomiZh: 'モモは地図を半分だけ折って、ポケットの奥に押し込んだ。', tsukkomiEn: 'Momo folded the map in half and pushed it deep into her pocket.' },
    ],
    closing: { ja: '今日はありがとう。……モモ、もう少しだけ頑張ってみるね。', zh: '今天謝謝你。……Momo 會再努力一點看看。', en: 'Thank you for today. ...I will try a little harder.' },
  },
  {
    id: 'momo-heart-lv4', npcId: 'momo', level: 4,
    titleZh: '只有你看見的無聲導覽', titleEn: 'A silent tour only you can see',
    location: { x: 33, z: 20, label: '跨運河紅橋', labelZh: '跨運河紅橋', labelEn: 'Red canal bridge' },
    timeOfDay: 'day',
    lines: [
      { id: 'momo-heart-lv4-1', emotion: 'normal', ja: '{playerName}、今日はね、声を出さない案内をしてみようと思うの。', zh: '{playerName}，今天啊，我想試試不出聲的導覽。', en: '{playerName}, today I want to try guiding you without using my voice.' },
      { id: 'momo-heart-lv4-2', emotion: 'blush', ja: 'モモ、いつも元気いっぱいでしょ？　……本当は、静かな自分もいるんだよ。', zh: 'Momo 總是很元氣對吧？……其實，也有一個安靜的我。', en: 'I am always full of energy, right? ...But there is a quiet me, too.' },
      { id: 'momo-heart-lv4-3', emotion: 'normal', ja: '橋のたもとの石、噴水の音、屋台の匂い。……全部、指で教えるね。', zh: '橋邊的石頭、噴水的聲音、攤位的氣味。……我全部用手指告訴你。', en: 'The stones at the bridge, the sound of the fountain, the smell of the stalls. ...I will point to all of it.' },
      { id: 'momo-heart-lv4-4', emotion: 'blush', ja: '……あ、{playerName}、手、ちょっとだけ貸して。', zh: '……啊，{playerName}，手，借我一下下。', en: '...Ah, {playerName}, lend me your hand for a moment.' },
      { id: 'momo-heart-lv4-5', emotion: 'blush', ja: 'モモが静かなの、変だと思う？　……{playerName}の前だけなんだよ、これ。', zh: 'Momo 這麼安靜，你會覺得奇怪嗎？……這只有在 {playerName} 面前才會。', en: 'Do you think it is strange for me to be quiet? ...This only happens in front of you.' },
      { id: 'momo-heart-lv4-6', emotion: 'blush', ja: '元気なモモより、こっちのモモのほうが、好きだったりする？', zh: '比起元氣的 Momo，你比較喜歡這樣的我嗎？', en: 'Do you like this version of me more than the cheerful one?' },
    ],
    options: [
      { id: 'momo-heart-lv4-opt-a', delta: 15, emotion: 'blush', labelJa: 'どっちも好きです。静かなモモも、私だけの特別ですから。', labelZh: '兩個都喜歡。安靜的 Momo，也是只屬於我的特別。', labelEn: 'I like both. The quiet you is special, just for me.', replyJa: '……やばい、それ言われたら、モモ泣いちゃう。', replyZh: '……糟糕，被這樣說，Momo 要哭了。', replyEn: '...Oh no, if you say that, I will cry.' },
      { id: 'momo-heart-lv4-opt-b', delta: 5, emotion: 'normal', labelJa: '静かなモモも、いいと思います。', labelZh: '安靜的 Momo 也很好。', labelEn: 'The quiet you is nice too.', replyJa: 'えへへ、そう？　じゃあ、たまには静かモモでいようかな。', replyZh: '嘿嘿，是嗎？那偶爾也當安靜 Momo 好了。', replyEn: 'Hehe, really? Then I will be quiet Momo sometimes.' },
      { id: 'momo-heart-lv4-opt-c', delta: -10, emotion: 'sad', labelJa: 'やっぱり元気なモモのほうが、モモらしいですよ。', labelZh: '還是元氣的 Momo 比較像 Momo。', labelEn: 'The cheerful you suits you better.', replyJa: '……だよね。モモは、元気じゃないとね。', replyZh: '……也是。Momo 還是要有元氣才行。', replyEn: '...Right. I have to be cheerful.', tsukkomiZh: 'モモは小さく笑って、指で教えるのをやめた。', tsukkomiEn: 'Momo gave a small smile and stopped pointing things out.' },
    ],
    closing: { ja: '静かな案内、またやってあげるね。……今度は、もっと近くで。', zh: '安靜的導覽，下次再帶你一次。……這次會靠得更近。', en: 'I will give you a silent tour again. ...Closer next time.' },
  },
  {
    id: 'momo-heart-lv5', npcId: 'momo', level: 5,
    titleZh: '紅橋中央的草莓雙星', titleEn: 'Strawberry twin stars on the red bridge',
    location: { x: 33, z: 20, label: '跨運河紅橋', labelZh: '跨運河紅橋', labelEn: 'Red canal bridge' },
    timeOfDay: 'day',
    rewardKeepsake: 'momo',
    lines: [
      { id: 'momo-heart-lv5-1', emotion: 'surprise', ja: '{playerName}！　橋の真ん中、今日は誰にも譲らないからね！', zh: '{playerName}！橋中央今天不讓給任何人喔！', en: '{playerName}! Today I will not give up the middle of the bridge to anyone!' },
      { id: 'momo-heart-lv5-2', emotion: 'normal', ja: 'モモ、ずっと考えてたの。この島のいちばんいい場所を、誰に教えたいかって。', zh: 'Momo 一直在想。這座島最好的地方，想告訴誰。', en: 'I kept thinking about who I want to show the best place on this island.' },
      { id: 'momo-heart-lv5-3', emotion: 'blush', ja: '答え、決まった。……{playerName}、あなたに教えたい。', zh: '答案決定了。……{playerName}，我想告訴你。', en: 'I have my answer. ...{playerName}, I want to show you.' },
      { id: 'momo-heart-lv5-4', emotion: 'blush', ja: '案内するだけじゃ足りないの。これからも、ずっと一緒にいたい。', zh: '光是帶路不夠。今後也想一直和你在一起。', en: 'Guiding you is not enough. I want to stay with you from now on.' },
      { id: 'momo-heart-lv5-5', emotion: 'blush', ja: 'これ、モモのいちばんのお気に入り。ストロベリーの星のヘアピン。', zh: '這個，是 Momo 最喜歡的草莓星星ヘアピン。', en: 'This is my favourite: a strawberry star hairpin.' },
      { id: 'momo-heart-lv5-6', emotion: 'blush', ja: '好きです、{playerName}。……モモの専属、卒業して、恋人になってくれますか？', zh: '我喜歡你，{playerName}。……願意從 Momo 的專屬遊客，變成戀人嗎？', en: 'I love you, {playerName}. ...Will you graduate from being my guest and become my partner?' },
    ],
    options: [
      { id: 'momo-heart-lv5-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい。このヘアピン、つけてください。私もモモのことが好きです。', labelZh: '好。請幫我戴上這個髮夾。我也喜歡 Momo。', labelEn: 'Yes. Please put this hairpin on me. I love you too.', replyJa: '……やった！　モモ、今日いちばんの笑顔になる自信ある！', replyZh: '……太好了！Momo 現在有自信笑成今天最燦爛的樣子！', replyEn: '...Yes! I am sure this is my brightest smile today!' },
      { id: 'momo-heart-lv5-opt-b', delta: 5, emotion: 'normal', labelJa: 'ヘアピン、かわいいですね。ありがとう。', labelZh: '髮夾好可愛。謝謝你。', labelEn: 'The hairpin is cute. Thank you.', replyJa: 'えへへ、気に入ってくれた？　……ゆっくりでいいからね。', replyZh: '嘿嘿，你喜歡嗎？……慢慢來就好。', replyEn: 'Hehe, you like it? ...Take your time.' },
      { id: 'momo-heart-lv5-opt-c', delta: -10, emotion: 'sad', labelJa: '恋人になるのは、まだ早い気がします。', labelZh: '變成戀人，我覺得還太早了。', labelEn: 'Becoming partners feels too soon.', replyJa: '……そっか。うん、モモ、急ぎすぎたね。', replyZh: '……這樣啊。嗯，Momo 太急了。', replyEn: '...I see. Yeah, I rushed it.', tsukkomiZh: 'モモはヘアピンを握りしめ、橋の欄干にもたれて夕日を見た。', tsukkomiEn: 'Momo gripped the hairpin and leaned on the bridge railing to watch the sunset.' },
    ],
    closing: { ja: 'このヘアピン、{playerName}のものだからね。……明日も、橋で待ってる！', zh: '這個髮夾是你的了。……明天我也會在橋上等你！', en: 'This hairpin is yours. ...I will wait on the bridge tomorrow too!' },
  },
];
