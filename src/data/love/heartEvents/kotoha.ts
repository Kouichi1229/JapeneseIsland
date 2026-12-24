/**
 * コトハ（結緣神社巫女）的 Lv.1～Lv.5 五場心動劇場（純資料）。
 *
 * Lv.1／Lv.2 為初識與背景初心；Lv.3 秘密心事、Lv.4 曖昧依賴、
 * Lv.5 浪漫告白並頒發專屬定情信物。型別與全島彙整見 `./index.ts`。
 */
import type { LoveHeartEvent } from './types';

export const KOTOHA_HEART_EVENTS: LoveHeartEvent[] = [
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
      { id: 'kotoha-heart-lv1-opt-c', delta: -10, emotion: 'sad', labelJa: '願い事は、特にないです。', labelZh: '我沒什麼特別的願望。', labelEn: 'I do not have any particular wish.', replyJa: '……そうですか。では、私がお願いしておきますね。', replyZh: '……這樣啊。那由我來替您祈願吧。', replyEn: '...I see. Then I will pray on your behalf.', tsukkomiZh: 'コトハは少しだけ寂しそうに、灯籠の火を見つめた。', tsukkomiEn: 'Kotoha looked at the lantern flame with a touch of loneliness.' },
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
      { id: 'kotoha-heart-lv2-opt-c', delta: -10, emotion: 'sad', labelJa: '縁って、結局は気の持ちようだと思います。', labelZh: '緣分這種東西，說到底只是心情問題吧。', labelEn: 'Bonds are ultimately just a state of mind, I think.', replyJa: '……そうですね。では、私ひとりで結んでおきます。', replyZh: '……也是呢。那我就自己一個人繫上吧。', replyEn: '...I suppose so. Then I will tie it alone.', tsukkomiZh: 'コトハは絵馬を胸に抱え、灯籠の下でしばらく動かなかった。', tsukkomiEn: 'Kotoha held the ema to her chest and stood still beneath the lanterns.' },
    ],
    closing: { ja: '今夜のことは、私の大切な思い出にします。……おやすみなさい、{playerName}。', zh: '今晚的事，我會當成重要的回憶。……晚安，{playerName}。', en: 'I will keep tonight as a precious memory. ...Good night, {playerName}.' },
  },
  {
    id: 'kotoha-heart-lv3', npcId: 'kotoha', level: 3,
    titleZh: '看不見自己的紅線', titleEn: 'The red thread she cannot see',
    location: { x: 2.6, z: -31.5, label: '紅結神社', labelZh: '紅結神社', labelEn: 'Kurenai Musubi Shrine' },
    timeOfDay: 'night',
    lines: [
      { id: 'kotoha-heart-lv3-1', emotion: 'normal', ja: '……今夜は、灯りが少し遠く見えますね。', zh: '……今晚的燈，看起來有點遠呢。', en: '...The lights look a little far away tonight.' },
      { id: 'kotoha-heart-lv3-2', emotion: 'sad', ja: '神主様に言われました。「お前は優しすぎる、巫女には向かない」と。', zh: '神主對我說：「你太溫柔了，不適合當巫女。」', en: 'The head priest told me: you are too gentle to be a shrine maiden.' },
      { id: 'kotoha-heart-lv3-3', emotion: 'normal', ja: '私は、みなさんの縁は見えるんです。どこで結ばれるか、なんとなく。', zh: '我看得見大家的緣分。大約在哪裡結緣，隱約知道。', en: 'I can see other people’s bonds. Roughly where they will tie, somehow.' },
      { id: 'kotoha-heart-lv3-4', emotion: 'sad', ja: '……でも、自分の縁だけは、どうしても見えないんです。', zh: '……可是，只有自己的緣分，我怎麼都看不見。', en: '...But my own bond, I simply cannot see it.' },
      { id: 'kotoha-heart-lv3-5', emotion: 'blush', ja: 'それなのに、{playerName}さんが来ると、胸のあたりが少し温かくて。', zh: '明明如此，{playerName} 來的時候，胸口一帶就會有點溫熱。', en: 'And yet, when you come, {playerName}, my chest feels a little warm.' },
      { id: 'kotoha-heart-lv3-6', emotion: 'blush', ja: '……これが縁なのか、私には、まだわかりません。', zh: '……這是不是緣分，我還不知道。', en: '...Whether this is a bond, I still do not know.' },
    ],
    options: [
      { id: 'kotoha-heart-lv3-opt-a', delta: 15, emotion: 'blush', labelJa: '見えないなら、一緒に探しましょう。私も、コトハさんと縁を結びたいです。', labelZh: '看不見的話，就一起找吧。我也想和 Kotoha 結緣。', labelEn: 'If you cannot see it, let us look together. I want to tie a bond with you too.', replyJa: '……一緒に、探してくれますか。それなら、少しだけ怖くないです。', replyZh: '……你願意一起找嗎。那樣的話，我就不那麼害怕了。', replyEn: '...You would look with me? Then I am a little less afraid.' },
      { id: 'kotoha-heart-lv3-opt-b', delta: 5, emotion: 'normal', labelJa: '優しい巫女さん、私は好きですよ。', labelZh: '溫柔的巫女，我很喜歡喔。', labelEn: 'I like gentle shrine maidens.', replyJa: 'ふふ、ありがとうございます。……そう言っていただけると救われます。', replyZh: '呵呵，謝謝你。……被這樣說，我會好過一點。', replyEn: 'Hehe, thank you. ...Hearing that helps.' },
      { id: 'kotoha-heart-lv3-opt-c', delta: -10, emotion: 'sad', labelJa: '神主さんの言うとおりかもしれませんね。', labelZh: '神主說的也許沒錯。', labelEn: 'The head priest may be right.', replyJa: '……はい。私も、そう思います。', replyZh: '……是的。我也這麼覺得。', replyEn: '...Yes. I think so too.', tsukkomiZh: 'コトハは鈴の緒をそっと握り、目を伏せた。', tsukkomiEn: 'Kotoha gently held the bell cord and lowered her eyes.' },
    ],
    closing: { ja: '今夜は、少しだけ弱いところを見せてしまいました。……お聞きくださって、ありがとうございます。', zh: '今晚讓你看到我有點脆弱的地方了。……謝謝你聽我說。', en: 'Tonight I showed you a slightly weak side. ...Thank you for listening.' },
  },
  {
    id: 'kotoha-heart-lv4', npcId: 'kotoha', level: 4,
    titleZh: '第一次為自己祈願', titleEn: 'The first wish for herself',
    location: { x: 2.6, z: -31.5, label: '紅結神社', labelZh: '紅結神社', labelEn: 'Kurenai Musubi Shrine' },
    timeOfDay: 'night',
    lines: [
      { id: 'kotoha-heart-lv4-1', emotion: 'normal', ja: '今夜は、誰の願いでもない、ひとつの願いをかけに来ました。', zh: '今晚我來，不是為了誰的願望，而是為了一個願望。', en: 'Tonight I came to make a wish that belongs to no one else.' },
      { id: 'kotoha-heart-lv4-2', emotion: 'blush', ja: '巫女は、人の願いを預かるものです。……自分の願いは、後回しにしてきました。', zh: '巫女是承接他人願望的人。……自己的願望，我一直往後放。', en: 'Shrine maidens keep the wishes of others. ...I have always put my own last.' },
      { id: 'kotoha-heart-lv4-3', emotion: 'blush', ja: 'でも、今夜だけは、神様にわがままを言ってもいいですか。', zh: '但只有今晚，我可以向神明任性一次嗎。', en: 'But only tonight, may I be selfish before the gods?' },
      { id: 'kotoha-heart-lv4-4', emotion: 'blush', ja: '……{playerName}さんが、明日もここに来てくれますように。', zh: '……願 {playerName} 明天也會來這裡。', en: '...May {playerName} come here again tomorrow.' },
      { id: 'kotoha-heart-lv4-5', emotion: 'surprise', ja: 'あ、今の、聞こえてしまいましたね。……誰にも言っていないのに。', zh: '啊，剛才的，被你聽見了呢。……我明明沒對任何人說過。', en: 'Ah, you heard that. ...I have not told anyone.' },
      { id: 'kotoha-heart-lv4-6', emotion: 'blush', ja: 'あなたの前だと、願いが声になってしまうんです。……困った人ですね、私は。', zh: '在你面前，願望就會變成聲音。……我真是個麻煩的人呢。', en: 'In front of you, my wishes turn into words. ...I am a troublesome person, am I not.' },
    ],
    options: [
      { id: 'kotoha-heart-lv4-opt-a', delta: 15, emotion: 'blush', labelJa: 'その願い、私も同じです。明日も、明後日も、ここへ来ます。', labelZh: '那個願望，我也一樣。明天、後天，我都會來這裡。', labelEn: 'That wish is mine too. Tomorrow and the day after, I will come here.', replyJa: '……神様、今の、聞いていましたか。私、こんなに嬉しいです。', replyZh: '……神明，剛才的，您聽見了嗎。我，好開心。', replyEn: '...Gods, did you hear that? I am so happy.' },
      { id: 'kotoha-heart-lv4-opt-b', delta: 5, emotion: 'normal', labelJa: 'わがままじゃないと思いますよ。', labelZh: '我覺得這不算任性。', labelEn: 'I do not think that is selfish.', replyJa: '……そう言っていただけると、少し楽になります。', replyZh: '……被你這樣說，我會輕鬆一點。', replyEn: '...Hearing that makes it easier.' },
      { id: 'kotoha-heart-lv4-opt-c', delta: -10, emotion: 'sad', labelJa: '神様にわがままを言うのは、よくないと思います。', labelZh: '向神明任性，我覺得不太好。', labelEn: 'Being selfish before the gods is not good.', replyJa: '……そうですね。私、巫女失格ですね。', replyZh: '……說得也是。我真是失格的巫女。', replyEn: '...You are right. I fail as a shrine maiden.', tsukkomiZh: 'コトハは絵馬を掛けずに、そっと胸に抱いた。', tsukkomiEn: 'Kotoha did not hang the ema, but held it quietly to her chest.' },
    ],
    closing: { ja: '今夜の願いは、ふたりだけの秘密にしましょう。……おやすみなさい。', zh: '今晚的願望，就當成我們兩人的秘密吧。……晚安。', en: 'Let tonight’s wish be our secret. ...Good night.' },
  },
  {
    id: 'kotoha-heart-lv5', npcId: 'kotoha', level: 5,
    titleZh: '紅結神社的紅結御守', titleEn: 'The red-knot charm of the shrine',
    location: { x: 2.6, z: -31.5, label: '紅結神社', labelZh: '紅結神社', labelEn: 'Kurenai Musubi Shrine' },
    timeOfDay: 'night',
    rewardKeepsake: 'kotoha',
    lines: [
      { id: 'kotoha-heart-lv5-1', emotion: 'surprise', ja: '{playerName}さん、今夜は満月です。……縁結びに、いちばんいい夜だそうです。', zh: '{playerName}，今晚是滿月。……聽說這是最適合結緣的夜晚。', en: '{playerName}, tonight is a full moon. ...They say it is the best night for tying bonds.' },
      { id: 'kotoha-heart-lv5-2', emotion: 'normal', ja: 'この御守り、私が初めて縫った紅結びです。……少し、歪んでいますけど。', zh: '這個御守，是我第一次縫的紅結。……雖然有點歪。', en: 'This charm has the first red knot I ever sewed. ...It is a little crooked.' },
      { id: 'kotoha-heart-lv5-3', emotion: 'blush', ja: '神主様に、巫女を辞めてもいいと言われました。……自分の縁を、選べるように。', zh: '神主說，我可以不當巫女了。……為了讓我能選擇自己的緣分。', en: 'The head priest said I may stop being a shrine maiden. ...So that I can choose my own bond.' },
      { id: 'kotoha-heart-lv5-4', emotion: 'blush', ja: '私が選びたいのは、{playerName}さんです。……神様よりも、あなたを。', zh: '我想選的，是 {playerName}。……比起神明，我更想選你。', en: 'The one I want to choose is you, {playerName}. ...You, over the gods.' },
      { id: 'kotoha-heart-lv5-5', emotion: 'blush', ja: '長い間、人の願いばかり預かってきました。……今夜は、私の願いを聞いてください。', zh: '長久以來，我只承接別人的願望。……今晚，請聽我的願望。', en: 'For so long I only kept the wishes of others. ...Tonight, please hear mine.' },
      { id: 'kotoha-heart-lv5-6', emotion: 'blush', ja: 'この紅結びを、あなたに。……私と、縁を結んでいただけますか。', zh: '這個紅結，給你。……願意與我結緣嗎。', en: 'Take this red knot. ...Will you tie a bond with me?' },
    ],
    options: [
      { id: 'kotoha-heart-lv5-opt-a', delta: 15, emotion: 'blush', labelJa: '結びます。この御守り、腰につけて離しません。私もコトハさんが好きです。', labelZh: '我願意。這個御守我會掛在腰上不離身。我也喜歡 Kotoha。', labelEn: 'I will. I will wear this charm at my waist and never take it off. I love you too.', replyJa: '……ありがとうございます。じゃあ、今夜の満月に誓いますね。', replyZh: '……謝謝你。那我們就向今晚的滿月發誓吧。', replyEn: '...Thank you. Then let us swear to tonight’s full moon.' },
      { id: 'kotoha-heart-lv5-opt-b', delta: 5, emotion: 'normal', labelJa: '御守り、大切にします。ありがとうございます。', labelZh: '御守我會好好珍惜。謝謝你。', labelEn: 'I will treasure the charm. Thank you.', replyJa: 'はい。……ゆっくりで、大丈夫ですよ。', replyZh: '好的。……慢慢來，沒關係的。', replyEn: 'Yes. ...Take your time, it is all right.' },
      { id: 'kotoha-heart-lv5-opt-c', delta: -10, emotion: 'sad', labelJa: '巫女を辞めるのは、もったいないと思います。', labelZh: '不當巫女，我覺得太可惜了。', labelEn: 'Giving up being a shrine maiden seems a waste.', replyJa: '……そう、ですね。では、御守りは私が預かっておきます。', replyZh: '……也是呢。那御守，我自己留著吧。', replyEn: '...I suppose. Then I will keep the charm myself.', tsukkomiZh: 'コトハは紅結びを胸に当て、静かに鈴を鳴らした。', tsukkomiEn: 'Kotoha pressed the red knot to her chest and quietly rang the bell.' },
    ],
    closing: { ja: 'この紅結びは、あなたのもの。……縁が、ほどけませんように。', zh: '這個紅結是你的。……願緣分不要鬆開。', en: 'This red knot is yours. ...May the bond never come loose.' },
  },
];
