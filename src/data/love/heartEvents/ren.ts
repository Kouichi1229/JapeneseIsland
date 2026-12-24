/**
 * レン（風鈴工坊職人）的 Lv.1～Lv.5 五場心動劇場（純資料）。
 *
 * Lv.1／Lv.2 為初識與背景初心；Lv.3 秘密心事、Lv.4 曖昧依賴、
 * Lv.5 浪漫告白並頒發專屬定情信物。型別與全島彙整見 `./index.ts`。
 */
import type { LoveHeartEvent } from './types';

export const REN_HEART_EVENTS: LoveHeartEvent[] = [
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
      { id: 'ren-heart-lv1-opt-c', delta: -10, emotion: 'sad', labelJa: '売り物になるなら、売ったほうがいいんじゃないですか？', labelZh: '既然能賣，賣掉不是比較好嗎？', labelEn: 'If it is sellable, should you not sell it?', replyJa: '……そうだな。お前の言うとおりだ。', replyZh: '……也是。你說得對。', replyEn: '...Yeah. You are right.', tsukkomiZh: 'レンは風鈴を布に包み、戸棚の奥へしまった。', tsukkomiEn: 'Ren wrapped the wind chime in cloth and put it deep in the cupboard.' },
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
      { id: 'ren-heart-lv2-opt-c', delta: -10, emotion: 'sad', labelJa: '「これから」は、ちょっと約束できないですね。', labelZh: '「今後」這種事，我有點無法承諾。', labelEn: 'I cannot really promise "the future".', replyJa: '……そうか。悪かった、重かったよな。', replyZh: '……這樣啊。抱歉，太沉重了吧。', replyEn: '...I see. My bad, that was heavy.', tsukkomiZh: 'レンは風鈴をそっと台に戻し、背を向けて作業を再開した。', tsukkomiEn: 'Ren gently returned the wind chime to the bench and turned back to his work.' },
    ],
    closing: { ja: '……風鈴は、置いていくよ。鳴らすかどうかは、お前に任せる。', zh: '……風鈴我留在這裡。要不要讓它響，就交給你決定。', en: '...I will leave the wind chime here. Whether it rings is up to you.' },
  },
  {
    id: 'ren-heart-lv3', npcId: 'ren', level: 3,
    titleZh: '被說沒有靈魂的風鈴', titleEn: 'A wind chime called soulless',
    location: { x: 46, z: 7, label: '風鈴工坊', labelZh: '風鈴工坊', labelEn: 'Wind-chime workshop' },
    timeOfDay: 'day',
    lines: [
      { id: 'ren-heart-lv3-1', emotion: 'sad', ja: '……おう。悪い、今日は工房、片付けてた。', zh: '……喔。抱歉，今天在收拾工坊。', en: '...Hey. Sorry, I was clearing out the workshop today.' },
      { id: 'ren-heart-lv3-2', emotion: 'normal', ja: '親方に言われた。「お前の風鈴は上手いけど、魂が入ってない」って。', zh: '師傅說：「你的風鈴技術很好，但沒有靈魂。」', en: 'My master said: your chimes are skilled, but they have no soul.' },
      { id: 'ren-heart-lv3-3', emotion: 'sad', ja: '十年やってきて、それかよって思った。……継ぐのは、やめようか。', zh: '做了十年，就得到這句。……繼承的事，算了吧。', en: 'Ten years of this, and that is the verdict. ...Maybe I will not take over.' },
      { id: 'ren-heart-lv3-4', emotion: 'normal', ja: 'ガラスは、ごまかしが効かないんだ。中身がそのまま音になる。', zh: '玻璃這種東西騙不了人。裡面有什麼，聲音就是什麼。', en: 'Glass does not let you cheat. Whatever is inside becomes the sound.' },
      { id: 'ren-heart-lv3-5', emotion: 'blush', ja: '……お前が来ると、音が違って聞こえる気がする。', zh: '……你來的時候，我覺得聲音聽起來不一樣。', en: '...When you come, the sound seems different to me.' },
      { id: 'ren-heart-lv3-6', emotion: 'blush', ja: '気のせいかよ、って話だけどな。……悪い、変なこと言った。', zh: '雖然大概只是錯覺。……抱歉，說了奇怪的話。', en: 'Though it is probably just my imagination. ...Sorry, that was strange.' },
    ],
    options: [
      { id: 'ren-heart-lv3-opt-a', delta: 15, emotion: 'blush', labelJa: '魂なら、ちゃんと入ってますよ。私はレンさんの風鈴の音が好きです。', labelZh: '靈魂有的。我就很喜歡 Ren 的風鈴聲。', labelEn: 'There is soul in it. I love the sound of your chimes.', replyJa: '……そうかよ。じゃあ、もうちょっとだけ、続けてみるかな。', replyZh: '……這樣啊。那我就再繼續做看看吧。', replyEn: '...Is that so. Then maybe I will keep at it a bit longer.' },
      { id: 'ren-heart-lv3-opt-b', delta: 5, emotion: 'normal', labelJa: '親方さんも、期待してるから厳しいんですよ。', labelZh: '師傅也是因為期待你，才會這麼嚴格。', labelEn: 'Your master is strict because he expects a lot from you.', replyJa: '……そうだといいけどな。', replyZh: '……希望是那樣。', replyEn: '...I hope so.' },
      { id: 'ren-heart-lv3-opt-c', delta: -10, emotion: 'sad', labelJa: '魂って、結局センスの問題ですよね。', labelZh: '靈魂這種東西，終究是才華的問題吧。', labelEn: 'Soul is really just a matter of talent, is it not.', replyJa: '……ああ。そういうことなんだろうな。', replyZh: '……嗯。大概就是那樣吧。', replyEn: '...Yeah. That must be it.', tsukkomiZh: 'レンは作業台の灯りを落とし、しばらく何も言わなかった。', tsukkomiEn: 'Ren turned off the workbench light and said nothing for a while.' },
    ],
    closing: { ja: '……今日は、ありがとな。ひとりで考えてただけだから。', zh: '……今天，謝了。我只是自己一個人在想而已。', en: '...Thanks for today. I was just thinking alone.' },
  },
  {
    id: 'ren-heart-lv4', npcId: 'ren', level: 4,
    titleZh: '失敗品的抽屜', titleEn: 'The drawer of failures',
    location: { x: 46, z: 7, label: '風鈴工坊', labelZh: '風鈴工坊', labelEn: 'Wind-chime workshop' },
    timeOfDay: 'day',
    lines: [
      { id: 'ren-heart-lv4-1', emotion: 'normal', ja: '……そこ、開けるなよ。いや、開けていい。お前だけになら。', zh: '……那裡別打開。不對，可以開。只給你開。', en: '...Do not open that. No — you can open it. Only you.' },
      { id: 'ren-heart-lv4-2', emotion: 'normal', ja: '失敗作の引き出しだ。十年分、全部取ってある。', zh: '是失敗品的抽屜。十年的份，我全留著。', en: 'It is the drawer of failed pieces. Ten years of them, all kept.' },
      { id: 'ren-heart-lv4-3', emotion: 'sad', ja: '割ったやつ、歪んだやつ、音にならなかったやつ。……ぜんぶ、俺だ。', zh: '破掉的、歪掉的、發不出聲的。……全部都是我。', en: 'Broken ones, warped ones, ones that never rang. ...They are all me.' },
      { id: 'ren-heart-lv4-4', emotion: 'blush', ja: '親方にも弟子にも見せたことない。……お前が初めてだ。', zh: '師傅和師弟都沒看過。……你是第一個。', en: 'I never showed my master or the apprentices. ...You are the first.' },
      { id: 'ren-heart-lv4-5', emotion: 'blush', ja: 'お前になら、笑われてもいいって思ったんだよ。……なんでだろな。', zh: '我想，就算被你笑也沒關係。……為什麼呢。', en: 'I thought I would not mind even if you laughed. ...I wonder why.' },
      { id: 'ren-heart-lv4-6', emotion: 'blush', ja: '……お前の前だと、俺、けっこう弱いとこ出すな。', zh: '……在你面前，我好像會露出很脆弱的地方。', en: '...In front of you, I show a pretty weak side of myself.' },
    ],
    options: [
      { id: 'ren-heart-lv4-opt-a', delta: 15, emotion: 'blush', labelJa: '笑いません。この引き出しごと、レンさんの宝物だと思います。', labelZh: '我不會笑。這整個抽屜，我覺得都是 Ren 的寶物。', labelEn: 'I will not laugh. This whole drawer is your treasure.', replyJa: '……宝物、ね。お前、そういうこと平気で言うよな。', replyZh: '……寶物啊。你這種話還真說得出口。', replyEn: '...Treasure, huh. You say things like that so easily.' },
      { id: 'ren-heart-lv4-opt-b', delta: 5, emotion: 'normal', labelJa: 'たくさん失敗したんですね。だから上手いんですね。', labelZh: '失敗了很多次呢。所以才這麼厲害。', labelEn: 'You failed a lot. That is why you are skilled.', replyJa: '……まあな。遠回りばっかりだ。', replyZh: '……算是吧。老是繞遠路。', replyEn: '...I suppose. Always the long way around.' },
      { id: 'ren-heart-lv4-opt-c', delta: -10, emotion: 'sad', labelJa: 'こんなに失敗作があるなら、捨てたほうがいいですよ。', labelZh: '有這麼多失敗品，還是丟掉比較好吧。', labelEn: 'With this many failures, you should throw them away.', replyJa: '……そうだな。あとで、まとめて捨てる。', replyZh: '……也對。之後一起丟掉。', replyEn: '...Right. I will throw them out later.', tsukkomiZh: 'レンは引き出しを静かに閉め、鍵をかけた。', tsukkomiEn: 'Ren quietly closed the drawer and locked it.' },
    ],
    closing: { ja: '……見せたこと、後悔してないからな。また来いよ。', zh: '……讓你看這件事，我沒後悔。再來啊。', en: '...I do not regret showing you. Come again.' },
  },
  {
    id: 'ren-heart-lv5', npcId: 'ren', level: 5,
    titleZh: '小太陽玻璃風鈴，掛在腰間', titleEn: 'A little sun glass chime at your waist',
    location: { x: 46, z: 7, label: '風鈴工坊', labelZh: '風鈴工坊', labelEn: 'Wind-chime workshop' },
    timeOfDay: 'day',
    rewardKeepsake: 'ren',
    lines: [
      { id: 'ren-heart-lv5-1', emotion: 'normal', ja: '……来たか。今日は、逃げないからな。', zh: '……來了啊。今天，我不會逃。', en: '...You came. Today I will not run away.' },
      { id: 'ren-heart-lv5-2', emotion: 'normal', ja: '魂が入ってるかどうか、自分じゃわかんねえ。……でも、ひとつだけ作った。', zh: '有沒有靈魂，我自己不知道。……但我只做了一個。', en: 'I cannot tell if it has soul. ...But I made exactly one.' },
      { id: 'ren-heart-lv5-3', emotion: 'blush', ja: '小さい太陽のガラス風鈴。お前が笑った日の色で吹いた。', zh: '小小的太陽玻璃風鈴。用你笑的那天的顏色吹的。', en: 'A small glass sun chime. I blew it in the color of the day you laughed.' },
      { id: 'ren-heart-lv5-4', emotion: 'blush', ja: '音を聞くたび、俺を思い出せよ。……そういうの、作ってみたかったんだ。', zh: '每次聽到聲音，就想起我。……我一直想做這種東西。', en: 'Every time you hear it, remember me. ...I wanted to make something like that.' },
      { id: 'ren-heart-lv5-5', emotion: 'blush', ja: '俺は、お前がいないと、たぶんまた魂のない風鈴を作る。', zh: '我啊，沒有你的話，大概又會做出沒有靈魂的風鈴。', en: 'Without you, I would probably make soulless chimes again.' },
      { id: 'ren-heart-lv5-6', emotion: 'blush', ja: '……好きだ。こんな俺でよければ、そばにいてくれ。', zh: '……我喜歡你。如果這樣的我也可以，留在我身邊吧。', en: '...I love you. If someone like me is all right, stay by my side.' },
    ],
    options: [
      { id: 'ren-heart-lv5-opt-a', delta: 15, emotion: 'blush', labelJa: 'はい。この風鈴、腰につけます。私も、レンさんが好きです。', labelZh: '好。這個風鈴我會掛在腰上。我也喜歡 Ren。', labelEn: 'Yes. I will wear this chime at my waist. I love you too.', replyJa: '……よかった。じゃあ、明日からも、ちゃんと鳴らすからな。', replyZh: '……太好了。那從明天開始，我也會好好讓它響的。', replyEn: '...Good. Then from tomorrow on, I will make it ring properly.' },
      { id: 'ren-heart-lv5-opt-b', delta: 5, emotion: 'normal', labelJa: 'すごくいい音ですね。大切にします。', labelZh: '聲音很好聽。我會珍惜。', labelEn: 'It sounds wonderful. I will treasure it.', replyJa: '……ああ。大事にしてくれよ。', replyZh: '……嗯。要好好珍惜啊。', replyEn: '...Yeah. Take good care of it.' },
      { id: 'ren-heart-lv5-opt-c', delta: -10, emotion: 'sad', labelJa: 'そばにいるのは、まだ約束できません。', labelZh: '留在你身邊，我還無法承諾。', labelEn: 'I cannot promise to stay by your side yet.', replyJa: '……わかった。風鈴だけ、持ってけ。', replyZh: '……我知道了。風鈴你帶走吧。', replyEn: '...Got it. Just take the chime.', tsukkomiZh: 'レンは風鈴を布に包み、お前の手に押しつけた。', tsukkomiEn: 'Ren wrapped the chime in cloth and pressed it into your hands.' },
    ],
    closing: { ja: 'この音は、お前のためだけに鳴らす。……またな、{playerName}。', zh: '這個聲音，只為你一個人響。……再見，{playerName}。', en: 'This sound rings only for you. ...See you, {playerName}.' },
  },
];
