/**
 * 戀愛心動島六位角色的情境開場白（純資料）。
 *
 * 站長劇本包原樣收錄：白天組（haru／kotoha／momo）早上與白天各 2 句，
 * 晚上組（reina／ren／shion）晚上與深夜各 2 句，兩組皆有隔天回來與久未回來各 2 句。
 * 抽句與情境判斷在 `features/love/selectors/loveDailyOpeners.ts`。
 */
import type { LoveNpcId } from './types';

export type LoveOpenerSituation =
  | 'morning'
  | 'daytime'
  | 'evening'
  | 'late-night'
  | 'next-day'
  | 'long-absence';

export type LoveOpenerGroup = 'daytime' | 'night';

/** 角色的時段組：白天組只講早上／白天，晚上組只講晚上／深夜。 */
export const LOVE_OPENER_GROUPS: Record<LoveNpcId, LoveOpenerGroup> = {
  haru: 'daytime',
  kotoha: 'daytime',
  momo: 'daytime',
  reina: 'night',
  ren: 'night',
  shion: 'night',
};

/** 面板標籤沿用 i18n 字典鍵；字典缺中文鍵時 t() 會原樣回傳。 */
export const LOVE_OPENER_LABEL_KEYS: Record<LoveOpenerSituation, string> = {
  morning: '早上',
  daytime: '白天',
  evening: '晚上',
  'late-night': '深夜',
  'next-day': '隔天回來',
  'long-absence': '久未回來',
};

export type LoveDailyOpener = {
  id: string;
  npcId: LoveNpcId;
  situation: LoveOpenerSituation;
  lineJa: string;
  lineZh: string;
  lineEn: string;
};

const REINA_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "reina-evening-1", npcId: "reina", situation: "evening", lineJa: "こんばんは。今夜の星、よく見えるでしょう。歌うには最高の夜よ。", lineZh: "晚安。今晚的星星看得很清楚吧。是唱歌最棒的夜晚喔。", lineEn: "Good evening. The stars are clear tonight, are they not? A perfect night for singing." },
  { id: "reina-evening-2", npcId: "reina", situation: "evening", lineJa: "来たわね、{playerName}。最前列、空けておいた。……べ、別にあなた専用じゃないけど。", lineZh: "你來了呢，{playerName}。最前排我留著。……才、才不是專門為你留的喔。", lineEn: "You came, {playerName}. I kept the front row open. ...N-not that it is reserved just for you." },
  { id: "reina-late-night-1", npcId: "reina", situation: "late-night", lineJa: "……まだ起きてたの、{playerName}。深夜の海は静かね。私の声も、少しだけ素直になるけど。", lineZh: "……你還醒著啊，{playerName}。深夜的海很安靜呢。我的聲音也會變得稍微坦率一點。", lineEn: "...Still awake, {playerName}? The sea is quiet late at night. My voice gets a little more honest, too." },
  { id: "reina-late-night-2", npcId: "reina", situation: "late-night", lineJa: "こんな時間まで来てくれるの、あなただけよ。黒糖ドリンク、半分いる？　……特別よ。", lineZh: "會在這種時間來的，只有你喔。黑糖飲料，要分你一半嗎？……特別的喔。", lineEn: "You are the only one who comes at this hour. Want half of my brown sugar drink? ...It is special." },
  { id: "reina-next-day-1", npcId: "reina", situation: "next-day", lineJa: "昨日ぶりね。昨日の歌、まだ耳に残ってる？　……残ってたら、嬉しい。", lineZh: "隔了一天呢。昨天的歌，還留在你耳邊嗎？……如果還在，我會很開心。", lineEn: "It has been a day. Is yesterday song still in your ears? ...I would be glad if it is." },
  { id: "reina-next-day-2", npcId: "reina", situation: "next-day", lineJa: "また来てくれたのね、{playerName}。ふふ、常連さんの顔になってきたわ。", lineZh: "你又來了呢，{playerName}。呵呵，越來越有常客的臉了。", lineEn: "You came again, {playerName}. Hehe, you are starting to look like a regular." },
  { id: "reina-long-absence-1", npcId: "reina", situation: "long-absence", lineJa: "……久しぶり。何日ぶりか、数えてたわけじゃないけど。……少し、寂しかった。", lineZh: "……好久不見。我才沒有在數隔了幾天。……只是，有一點寂寞。", lineEn: "...Long time no see. It is not like I counted the days. ...I was just a little lonely." },
  { id: "reina-long-absence-2", npcId: "reina", situation: "long-absence", lineJa: "{playerName}……！　……ごほん。久しぶりね。今夜は長く歌うから、最後までいて。", lineZh: "{playerName}……！……咳。好久不見呢。今晚我會唱久一點，陪我到最後喔。", lineEn: "{playerName}...! ...Ahem. Long time no see. I will sing longer tonight, so stay until the end." },
];

const HARU_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "haru-morning-1", npcId: "haru", situation: "morning", lineJa: "おはよう、{playerName}。朝の海は気持ちいいね。いつもの席、空けてあるよ。", lineZh: "早安，{playerName}。早晨的海邊很舒服呢。你常坐的位子，我幫你留著喔。", lineEn: "Good morning, {playerName}. The sea feels lovely this morning. I kept your usual seat free." },
  { id: "haru-morning-2", npcId: "haru", situation: "morning", lineJa: "おはよう。焼きたてのスコーン、ちょうど出たところだよ。コーヒーと一緒にどう？", lineZh: "早安。剛烤好的司康正好出爐，要配咖啡一起來一份嗎？", lineEn: "Good morning. The scones just came out of the oven. Would you like one with your coffee?" },
  { id: "haru-daytime-1", npcId: "haru", situation: "daytime", lineJa: "こんにちは、{playerName}。昼のテラスは日差しが強いから、冷たい飲み物がおすすめだよ。", lineZh: "你好，{playerName}。午間的露台陽光很強，推薦喝點冰的喔。", lineEn: "Hello, {playerName}. The terrace is sunny at midday, so I recommend something cold." },
  { id: "haru-daytime-2", npcId: "haru", situation: "daytime", lineJa: "こんにちは。午後の波の音はのんびりしてるね。ゆっくりしていってね。", lineZh: "你好。下午的海浪聲聽起來很悠閒呢。慢慢休息一下再走吧。", lineEn: "Hello. The afternoon waves sound so relaxed. Stay a while and take your time." },
  { id: "haru-next-day-1", npcId: "haru", situation: "next-day", lineJa: "あ、{playerName}。昨日も来てくれたのに、今日も会えるなんてうれしいな。", lineZh: "啊，{playerName}。昨天才來過，今天又能見到你，好開心。", lineEn: "Oh, {playerName}. You came yesterday too, and I am happy to see you again today." },
  { id: "haru-next-day-2", npcId: "haru", situation: "next-day", lineJa: "おかえり。昨日の続きみたいに、今日も同じ席に座る？　飲み物は変えてみる？", lineZh: "歡迎回來。像延續昨天一樣，今天也坐同一個位子嗎？飲料要換換口味嗎？", lineEn: "Welcome back. Shall we continue from yesterday with the same seat? Or try a different drink today?" },
  { id: "haru-long-absence-1", npcId: "haru", situation: "long-absence", lineJa: "{playerName}、久しぶり。ずっと気になってたんだ。元気だった？　席も、あなたの好きな味も、ちゃんと覚えてるよ。", lineZh: "{playerName}，好久不見。我一直很掛心你。最近還好嗎？你的位子和喜歡的口味，我都好好記著喔。", lineEn: "{playerName}, it has been a while. I kept wondering how you were. Are you well? I still remember your seat and your favorite flavor." },
  { id: "haru-long-absence-2", npcId: "haru", situation: "long-absence", lineJa: "わあ、本当に来てくれた。来ない日が続いて、少し寂しかったんだ。今日はゆっくりしていってね。", lineZh: "哇，你真的來了。好幾天沒見到你，我有點寂寞呢。今天慢慢坐一下再走吧。", lineEn: "Wow, you really came. I felt a little lonely during the days you were away. Please stay and relax today." },
];

const KOTOHA_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "kotoha-morning-1", npcId: "kotoha", situation: "morning", lineJa: "おはようございます、{playerName}。朝の桜は、露をまとってとても綺麗ですよ。", lineZh: "早安，{playerName}。早晨的櫻花沾著露水，非常美麗喔。", lineEn: "Good morning, {playerName}. The morning cherry blossoms, dressed in dew, are very beautiful." },
  { id: "kotoha-morning-2", npcId: "kotoha", situation: "morning", lineJa: "おはようございます。今日も神社へ来てくださって、嬉しいです。", lineZh: "早安。今天你也來神社了，我很高興。", lineEn: "Good morning. I am glad you came to the shrine again today." },
  { id: "kotoha-daytime-1", npcId: "kotoha", situation: "daytime", lineJa: "こんにちは、{playerName}。昼の境内は木漏れ日がきれいで、少しだけ特別な時間ですね。", lineZh: "你好，{playerName}。白天的神社境內，穿過樹葉的陽光很美，是有點特別的時光呢。", lineEn: "Hello, {playerName}. Sunlight through the trees makes the shrine grounds feel a little special in the daytime." },
  { id: "kotoha-daytime-2", npcId: "kotoha", situation: "daytime", lineJa: "こんにちは。午後の光で、{playerName}のお顔がよく見えます。", lineZh: "你好。藉著午後的陽光，我能清楚看見 {playerName} 的臉呢。", lineEn: "Hello. In the afternoon light, I can see your face clearly, {playerName}." },
  { id: "kotoha-next-day-1", npcId: "kotoha", situation: "next-day", lineJa: "{playerName}、昨日ぶりですね。……ふふ、なんだか懐かしい気持ちがします。", lineZh: "{playerName}，昨天才見過呢。……呵呵，總覺得有種懷念的感覺。", lineEn: "{playerName}, it has only been since yesterday. ...Hehe, somehow it already feels nostalgic." },
  { id: "kotoha-next-day-2", npcId: "kotoha", situation: "next-day", lineJa: "また来てくださったのですね。桜の階段で、ずっと待っていたような気がします。", lineZh: "你又來了呢。感覺我好像一直在櫻花階梯等著你。", lineEn: "You came again. It feels as if I had been waiting for you on the cherry-blossom steps all along." },
  { id: "kotoha-long-absence-1", npcId: "kotoha", situation: "long-absence", lineJa: "{playerName}……お久しぶりです。少し心配しておりました。お元気でしたか？", lineZh: "{playerName}……好久不見。我有點擔心你。你還好嗎？", lineEn: "{playerName}... it has been a while. I was a little worried. Have you been well?" },
  { id: "kotoha-long-absence-2", npcId: "kotoha", situation: "long-absence", lineJa: "やっと会えましたね。桜は散っても、{playerName}の帰る場所はここにありますよ。", lineZh: "終於見到你了。即使櫻花凋落，{playerName} 回來的地方也一直都在這裡喔。", lineEn: "At last we meet again. Even when the blossoms fall, your place to return to is here, {playerName}." },
];

const MOMO_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "momo-morning-1", npcId: "momo", situation: "morning", lineJa: "おはよう、{playerName}！　今日も心動広場の案内、モモに任せてねっ！", lineZh: "早安，{playerName}！今天心動廣場的導覽也交給 Momo 喔！", lineEn: "Good morning, {playerName}! Leave the plaza tour to me again today!" },
  { id: "momo-morning-2", npcId: "momo", situation: "morning", lineJa: "あっ、{playerName}だ！　朝の紅い橋、空気がきらきらしてて気持ちいいよー！", lineZh: "啊，是 {playerName}！早上的紅橋空氣亮晶晶的，好舒服喔——！", lineEn: "Oh, {playerName}! The morning air on the red bridge sparkles — it feels so nice!" },
  { id: "momo-daytime-1", npcId: "momo", situation: "daytime", lineJa: "こんにちは、{playerName}！　昼の広場は噴水が虹色に光るんだよ、見に行こっ！", lineZh: "你好，{playerName}！白天的廣場噴水會閃著彩虹色的光喔，去看吧！", lineEn: "Hello, {playerName}! The plaza fountain sparkles with rainbows in the daytime — let us go see!" },
  { id: "momo-daytime-2", npcId: "momo", situation: "daytime", lineJa: "わあ、{playerName}！　午後の案内もモモに任せてね！　うれしくて跳んじゃう！", lineZh: "哇，{playerName}！下午的導覽也交給 Momo 喔！開心得要跳起來了！", lineEn: "Wow, {playerName}! Leave the afternoon tour to me too! I am so happy I could jump!" },
  { id: "momo-next-day-1", npcId: "momo", situation: "next-day", lineJa: "{playerName}、おかえり！　昨日言ってた場所、今日こそ案内するねっ！", lineZh: "{playerName}，歡迎回來！昨天說好的地方，今天一定要帶你去喔！", lineEn: "{playerName}, welcome back! Today I will finally show you the place I mentioned yesterday!" },
  { id: "momo-next-day-2", npcId: "momo", situation: "next-day", lineJa: "やったー、{playerName}だ！　モモね、朝からずっと広場で待ってたんだよ！", lineZh: "太好了，是 {playerName}！Momo 從早上就一直在廣場等你喔！", lineEn: "Yay, it is {playerName}! I have been waiting in the plaza since morning!" },
  { id: "momo-long-absence-1", npcId: "momo", situation: "long-absence", lineJa: "{playerName}……！？　久しぶり！　モモ、毎日橋の上で探してたんだからねっ！", lineZh: "{playerName}……！？好久不見！Momo 每天都在橋上找你喔！", lineEn: "{playerName}...!? Long time no see! I looked for you on the bridge every day!" },
  { id: "momo-long-absence-2", npcId: "momo", situation: "long-absence", lineJa: "わーん、{playerName}だぁ！　会えなくて寂しかったよぉ……今日は絶対、離さないからね！", lineZh: "哇啊，是 {playerName}！見不到你好寂寞喔……今天絕對不放你走！", lineEn: "Waaah, {playerName}! I missed you so much... Today I am not letting you go!" },
];

const REN_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "ren-evening-1", npcId: "ren", situation: "evening", lineJa: "夜の工房は静かだろ。風鈴の音だけが残る。……もう少し、ここにいろよ。", lineZh: "夜晚的工坊很安靜吧，只剩下風鈴的聲音。……再多待一下嘛。", lineEn: "The workshop is quiet at night, right? Only the wind chimes remain. ...Stay a little longer." },
  { id: "ren-evening-2", npcId: "ren", situation: "evening", lineJa: "商店街の明かり、もう消える時間だ。送ってやる。……一人で帰すと、気になるんだよ。", lineZh: "商店街的燈快熄了。我送你。……讓你一個人回去，我會掛心。", lineEn: "The shopping street lights will go out soon. I will walk you back. ...I would worry if you went alone." },
  { id: "ren-late-night-1", npcId: "ren", situation: "late-night", lineJa: "おう、{playerName}。こんな深夜に運河沿いか。……工房、まだ開けてるぞ。入ってこい。", lineZh: "喔，{playerName}。這麼深夜還沿著運河散步啊。……工坊還開著，進來吧。", lineEn: "Hey, {playerName}. Out by the canal this late? ...The workshop is still open. Come in." },
  { id: "ren-late-night-2", npcId: "ren", situation: "late-night", lineJa: "深夜のガラスは正直だ。今日の失敗作、全部見えちまう。……お前は、まあ、見てもいい。", lineZh: "深夜的玻璃很誠實，今天的失敗作全都看得一清二楚。……你嘛，看了也沒關係。", lineEn: "Late-night glass is honest. It shows every failure from today. ...You can look, though. I do not mind." },
  { id: "ren-next-day-1", npcId: "ren", situation: "next-day", lineJa: "おう、昨日ぶりだな。……別に、待ってたわけじゃねえ。風鈴が勝手に鳴ってただけだ。", lineZh: "喔，昨天才見過。……我才不是在等你，只是風鈴自己在響而已。", lineEn: "Hey, it has only been a day. ...I was not waiting or anything. The chimes were ringing on their own." },
  { id: "ren-next-day-2", npcId: "ren", situation: "next-day", lineJa: "昨日の続き、見に来たのか。ちょうど焼き上がったところだ。最初に見るのは、お前だな。", lineZh: "來看昨天的後續嗎？剛好燒好了。第一個看到的人，是你喔。", lineEn: "Here to see how yesterday turned out? It just came out of the kiln. You get to see it first." },
  { id: "ren-long-absence-1", npcId: "ren", situation: "long-absence", lineJa: "……三日も来なかったな。何かあったのか。……いや、無事なら、それでいい。", lineZh: "……你三天沒來了。發生什麼事了嗎？……不，沒事就好。", lineEn: "...You were gone for three days. Did something happen? ...No, as long as you are safe, that is enough." },
  { id: "ren-long-absence-2", npcId: "ren", situation: "long-absence", lineJa: "久しぶりだな、{playerName}。風鈴がうるさかったぞ。……お前の足音がしないと、余計にな。", lineZh: "好久不見，{playerName}。風鈴吵得很。……聽不到你的腳步聲，就更吵了。", lineEn: "Long time no see, {playerName}. The chimes were loud. ...Even louder without your footsteps." },
];

const SHION_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "shion-evening-1", npcId: "shion", situation: "evening", lineJa: "こんばんは、{playerName}。燈籠の明かり、今日も君を待っていたみたいだ。", lineZh: "晚安，{playerName}。燈籠的光，今天好像也在等你呢。", lineEn: "Good evening, {playerName}. The lantern light seems to have been waiting for you again today." },
  { id: "shion-evening-2", npcId: "shion", situation: "evening", lineJa: "こんばんは。長椅の隣、空けてあるよ。今日はどんな一日だった？", lineZh: "晚安。長椅旁邊的位置，我空著喔。今天過得怎麼樣？", lineEn: "Good evening. I kept the seat beside me on the bench open. How was your day?" },
  { id: "shion-late-night-1", npcId: "shion", situation: "late-night", lineJa: "こんな時間まで起きてるんだね、{playerName}。深夜の海は静かだね。温かいお茶、淹れようか。", lineZh: "你到這個時間還醒著啊，{playerName}。深夜的海很安靜呢。我泡杯熱茶好嗎？", lineEn: "You are still awake at this hour, {playerName}. The sea is quiet late at night. Shall I brew some warm tea?" },
  { id: "shion-late-night-2", npcId: "shion", situation: "late-night", lineJa: "夜霧で眼鏡が曇るくらいだね。……君の顔が見えると、少し安心する。", lineZh: "夜霧濃到眼鏡都起霧了呢。……看見你的臉，就稍微安心了。", lineEn: "The night mist is so thick my glasses fogged up. ...Seeing your face puts me at ease." },
  { id: "shion-next-day-1", npcId: "shion", situation: "next-day", lineJa: "また会えたね、{playerName}。昨日の続き、聞かせてくれる？", lineZh: "又見面了呢，{playerName}。昨天的後續，願意說給我聽嗎？", lineEn: "We meet again, {playerName}. Will you tell me what happened after yesterday?" },
  { id: "shion-next-day-2", npcId: "shion", situation: "next-day", lineJa: "おかえり。昨日君が笑ったページに、栞を挟んでおいたよ。", lineZh: "歡迎回來。昨天你笑出來的那一頁，我夾了書籤喔。", lineEn: "Welcome back. I placed a bookmark on the page that made you laugh yesterday." },
  { id: "shion-long-absence-1", npcId: "shion", situation: "long-absence", lineJa: "……{playerName}。久しぶりだね。お茶、何度か淹れ直したけど、今日はやっと君に渡せる。", lineZh: "……{playerName}。好久不見。茶我重泡了好幾次，今天終於能遞給你了。", lineEn: "...{playerName}. It has been a while. I brewed the tea over and over, but today I can finally hand it to you." },
  { id: "shion-long-absence-2", npcId: "shion", situation: "long-absence", lineJa: "来てくれたんだね。燈籠の油が減るたび、君のことを考えていたよ。……元気だった？", lineZh: "你來了呢。每當燈籠的油少一點，我就想起你。……你還好嗎？", lineEn: "You came. Each time the lantern oil sank a little, I thought of you. ...Have you been well?" },
];

export const LOVE_DAILY_OPENERS: Record<LoveNpcId, readonly LoveDailyOpener[]> = {
  reina: REINA_DAILY_OPENERS,
  haru: HARU_DAILY_OPENERS,
  kotoha: KOTOHA_DAILY_OPENERS,
  momo: MOMO_DAILY_OPENERS,
  ren: REN_DAILY_OPENERS,
  shion: SHION_DAILY_OPENERS,
};
