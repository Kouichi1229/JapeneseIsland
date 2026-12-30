/**
 * 戀愛心動島六位角色的情境開場白（純資料）。
 *
 * 站長劇本包原樣收錄：早上／晚上各 2 句、隔天回來 2 句、久未回來（3 天以上）2 句。
 * 抽句與情境判斷在 `features/love/selectors/loveDailyOpeners.ts`。
 */
import type { LoveNpcId } from './types';

export type LoveOpenerSituation = 'morning' | 'evening' | 'next-day' | 'long-absence';

/** 面板標籤沿用 i18n 字典鍵；字典缺中文鍵時 t() 會原樣回傳。 */
export const LOVE_OPENER_LABEL_KEYS: Record<LoveOpenerSituation, string> = {
  morning: '早上',
  evening: '晚上',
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
  { id: "reina-morning-1", npcId: "reina", situation: "morning", lineJa: "……おはよう。朝の海は静かね。私の声も、まだ寝ぼけてるけど。", lineZh: "……早安。早晨的海很安靜呢。我的聲音也還沒睡醒就是了。", lineEn: "...Morning. The sea is quiet in the morning. My voice is still half-asleep, though." },
  { id: "reina-morning-2", npcId: "reina", situation: "morning", lineJa: "{playerName}、早いわね。黒糖ドリンク、半分いる？　……特別よ。", lineZh: "{playerName}，真早呢。黑糖飲料，要分你一半嗎？……特別的喔。", lineEn: "{playerName}, you are early. Want half of my brown sugar drink? ...It is special." },
  { id: "reina-evening-1", npcId: "reina", situation: "evening", lineJa: "こんばんは。今夜の星、よく見えるでしょう。歌うには最高の夜よ。", lineZh: "晚安。今晚的星星看得很清楚吧。是唱歌最棒的夜晚喔。", lineEn: "Good evening. The stars are clear tonight, are they not? A perfect night for singing." },
  { id: "reina-evening-2", npcId: "reina", situation: "evening", lineJa: "来たわね、{playerName}。最前列、空けておいた。……べ、別にあなた専用じゃないけど。", lineZh: "你來了呢，{playerName}。最前排我留著。……才、才不是專門為你留的喔。", lineEn: "You came, {playerName}. I kept the front row open. ...N-not that it is reserved just for you." },
  { id: "reina-next-day-1", npcId: "reina", situation: "next-day", lineJa: "昨日ぶりね。昨日の歌、まだ耳に残ってる？　……残ってたら、嬉しい。", lineZh: "隔了一天呢。昨天的歌，還留在你耳邊嗎？……如果還在，我會很開心。", lineEn: "It has been a day. Is yesterday song still in your ears? ...I would be glad if it is." },
  { id: "reina-next-day-2", npcId: "reina", situation: "next-day", lineJa: "また来てくれたのね、{playerName}。ふふ、常連さんの顔になってきたわ。", lineZh: "你又來了呢，{playerName}。呵呵，越來越有常客的臉了。", lineEn: "You came again, {playerName}. Hehe, you are starting to look like a regular." },
  { id: "reina-long-absence-1", npcId: "reina", situation: "long-absence", lineJa: "……久しぶり。何日ぶりか、数えてたわけじゃないけど。……少し、寂しかった。", lineZh: "……好久不見。我才沒有在數隔了幾天。……只是，有一點寂寞。", lineEn: "...Long time no see. It is not like I counted the days. ...I was just a little lonely." },
  { id: "reina-long-absence-2", npcId: "reina", situation: "long-absence", lineJa: "{playerName}……！　……ごほん。久しぶりね。今夜は長く歌うから、最後までいて。", lineZh: "{playerName}……！……咳。好久不見呢。今晚我會唱久一點，陪我到最後喔。", lineEn: "{playerName}...! ...Ahem. Long time no see. I will sing longer tonight, so stay until the end." },
];

const HARU_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "haru-morning-1", npcId: "haru", situation: "morning", lineJa: "おはよう、{playerName}。朝の海は気持ちいいね。いつもの席、空けてあるよ。", lineZh: "早安，{playerName}。早晨的海邊很舒服呢。你常坐的位子，我幫你留著喔。", lineEn: "Good morning, {playerName}. The sea feels lovely this morning. I kept your usual seat free." },
  { id: "haru-morning-2", npcId: "haru", situation: "morning", lineJa: "おはよう。焼きたてのスコーン、ちょうど出たところだよ。コーヒーと一緒にどう？", lineZh: "早安。剛烤好的司康正好出爐，要配咖啡一起來一份嗎？", lineEn: "Good morning. The scones just came out of the oven. Would you like one with your coffee?" },
  { id: "haru-evening-1", npcId: "haru", situation: "evening", lineJa: "こんばんは、{playerName}。夕方のテラスは少し涼しいから、温かい飲み物がおすすめだよ。", lineZh: "晚安，{playerName}。傍晚的露台有點涼，推薦喝點熱的喔。", lineEn: "Good evening, {playerName}. The terrace gets a little cool at dusk, so I recommend something warm." },
  { id: "haru-evening-2", npcId: "haru", situation: "evening", lineJa: "こんばんは。今日も一日おつかれさま。波の音を聞きながら、ゆっくりしていってね。", lineZh: "晚安，今天也辛苦了。聽著海浪聲，慢慢休息一下再走吧。", lineEn: "Good evening. You worked hard today. Stay a while and listen to the waves." },
  { id: "haru-next-day-1", npcId: "haru", situation: "next-day", lineJa: "あ、{playerName}。昨日も来てくれたのに、今日も会えるなんてうれしいな。", lineZh: "啊，{playerName}。昨天才來過，今天又能見到你，好開心。", lineEn: "Oh, {playerName}. You came yesterday too, and I am happy to see you again today." },
  { id: "haru-next-day-2", npcId: "haru", situation: "next-day", lineJa: "おかえり。昨日の続きみたいに、今日も同じ席に座る？　飲み物は変えてみる？", lineZh: "歡迎回來。像延續昨天一樣，今天也坐同一個位子嗎？飲料要換換口味嗎？", lineEn: "Welcome back. Shall we continue from yesterday with the same seat? Or try a different drink today?" },
  { id: "haru-long-absence-1", npcId: "haru", situation: "long-absence", lineJa: "{playerName}、久しぶり。ずっと気になってたんだ。元気だった？　席も、あなたの好きな味も、ちゃんと覚えてるよ。", lineZh: "{playerName}，好久不見。我一直很掛心你。最近還好嗎？你的位子和喜歡的口味，我都好好記著喔。", lineEn: "{playerName}, it has been a while. I kept wondering how you were. Are you well? I still remember your seat and your favorite flavor." },
  { id: "haru-long-absence-2", npcId: "haru", situation: "long-absence", lineJa: "わあ、本当に来てくれた。来ない日が続いて、少し寂しかったんだ。今日はゆっくりしていってね。", lineZh: "哇，你真的來了。好幾天沒見到你，我有點寂寞呢。今天慢慢坐一下再走吧。", lineEn: "Wow, you really came. I felt a little lonely during the days you were away. Please stay and relax today." },
];

const KOTOHA_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "kotoha-morning-1", npcId: "kotoha", situation: "morning", lineJa: "おはようございます、{playerName}。朝の桜は、露をまとってとても綺麗ですよ。", lineZh: "早安，{playerName}。早晨的櫻花沾著露水，非常美麗喔。", lineEn: "Good morning, {playerName}. The morning cherry blossoms, dressed in dew, are very beautiful." },
  { id: "kotoha-morning-2", npcId: "kotoha", situation: "morning", lineJa: "おはようございます。今日も神社へ来てくださって、嬉しいです。", lineZh: "早安。今天你也來神社了，我很高興。", lineEn: "Good morning. I am glad you came to the shrine again today." },
  { id: "kotoha-evening-1", npcId: "kotoha", situation: "evening", lineJa: "こんばんは、{playerName}。夜の境内は静かで、少しだけ特別な時間ですね。", lineZh: "晚安，{playerName}。夜裡的神社境內很安靜，是有點特別的時光呢。", lineEn: "Good evening, {playerName}. The shrine grounds at night are quiet — a slightly special time." },
  { id: "kotoha-evening-2", npcId: "kotoha", situation: "evening", lineJa: "こんばんは。灯籠の明かりで、{playerName}のお顔がよく見えます。", lineZh: "晚安。藉著燈籠的光，我能清楚看見 {playerName} 的臉呢。", lineEn: "Good evening. In the lantern light, I can see your face clearly, {playerName}." },
  { id: "kotoha-next-day-1", npcId: "kotoha", situation: "next-day", lineJa: "{playerName}、昨日ぶりですね。……ふふ、なんだか懐かしい気持ちがします。", lineZh: "{playerName}，昨天才見過呢。……呵呵，總覺得有種懷念的感覺。", lineEn: "{playerName}, it has only been since yesterday. ...Hehe, somehow it already feels nostalgic." },
  { id: "kotoha-next-day-2", npcId: "kotoha", situation: "next-day", lineJa: "また来てくださったのですね。桜の階段で、ずっと待っていたような気がします。", lineZh: "你又來了呢。感覺我好像一直在櫻花階梯等著你。", lineEn: "You came again. It feels as if I had been waiting for you on the cherry-blossom steps all along." },
  { id: "kotoha-long-absence-1", npcId: "kotoha", situation: "long-absence", lineJa: "{playerName}……お久しぶりです。少し心配しておりました。お元気でしたか？", lineZh: "{playerName}……好久不見。我有點擔心你。你還好嗎？", lineEn: "{playerName}... it has been a while. I was a little worried. Have you been well?" },
  { id: "kotoha-long-absence-2", npcId: "kotoha", situation: "long-absence", lineJa: "やっと会えましたね。桜は散っても、{playerName}の帰る場所はここにありますよ。", lineZh: "終於見到你了。即使櫻花凋落，{playerName} 回來的地方也一直都在這裡喔。", lineEn: "At last we meet again. Even when the blossoms fall, your place to return to is here, {playerName}." },
];

const MOMO_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "momo-morning-1", npcId: "momo", situation: "morning", lineJa: "おはよう、{playerName}！　今日も心動広場の案内、モモに任せてねっ！", lineZh: "早安，{playerName}！今天心動廣場的導覽也交給 Momo 喔！", lineEn: "Good morning, {playerName}! Leave the plaza tour to me again today!" },
  { id: "momo-morning-2", npcId: "momo", situation: "morning", lineJa: "あっ、{playerName}だ！　朝の紅い橋、空気がきらきらしてて気持ちいいよー！", lineZh: "啊，是 {playerName}！早上的紅橋空氣亮晶晶的，好舒服喔——！", lineEn: "Oh, {playerName}! The morning air on the red bridge sparkles — it feels so nice!" },
  { id: "momo-evening-1", npcId: "momo", situation: "evening", lineJa: "こんばんは、{playerName}！　夜の広場はライトがハートに見えるんだよ、見に行こっ！", lineZh: "晚安，{playerName}！晚上的廣場燈光看起來像愛心喔，去看吧！", lineEn: "Good evening, {playerName}! The plaza lights look like a heart at night — let us go see!" },
  { id: "momo-evening-2", npcId: "momo", situation: "evening", lineJa: "わあ、{playerName}！　こんな時間まで来てくれたの？　モモ、うれしくて跳んじゃう！", lineZh: "哇，{playerName}！你這麼晚還來嗎？Momo 開心得要跳起來了！", lineEn: "Wow, {playerName}! You came at this hour? I am so happy I could jump!" },
  { id: "momo-next-day-1", npcId: "momo", situation: "next-day", lineJa: "{playerName}、おかえり！　昨日言ってた場所、今日こそ案内するねっ！", lineZh: "{playerName}，歡迎回來！昨天說好的地方，今天一定要帶你去喔！", lineEn: "{playerName}, welcome back! Today I will finally show you the place I mentioned yesterday!" },
  { id: "momo-next-day-2", npcId: "momo", situation: "next-day", lineJa: "やったー、{playerName}だ！　モモね、朝からずっと広場で待ってたんだよ！", lineZh: "太好了，是 {playerName}！Momo 從早上就一直在廣場等你喔！", lineEn: "Yay, it is {playerName}! I have been waiting in the plaza since morning!" },
  { id: "momo-long-absence-1", npcId: "momo", situation: "long-absence", lineJa: "{playerName}……！？　久しぶり！　モモ、毎日橋の上で探してたんだからねっ！", lineZh: "{playerName}……！？好久不見！Momo 每天都在橋上找你喔！", lineEn: "{playerName}...!? Long time no see! I looked for you on the bridge every day!" },
  { id: "momo-long-absence-2", npcId: "momo", situation: "long-absence", lineJa: "わーん、{playerName}だぁ！　会えなくて寂しかったよぉ……今日は絶対、離さないからね！", lineZh: "哇啊，是 {playerName}！見不到你好寂寞喔……今天絕對不放你走！", lineEn: "Waaah, {playerName}! I missed you so much... Today I am not letting you go!" },
];

const REN_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "ren-morning-1", npcId: "ren", situation: "morning", lineJa: "おう、{playerName}。朝から運河沿いか。……工房、もう開けてるぞ。入ってこい。", lineZh: "喔，{playerName}。一大早就沿著運河散步啊。……工坊已經開了，進來吧。", lineEn: "Hey, {playerName}. Out by the canal this early? ...The workshop is open already. Come in." },
  { id: "ren-morning-2", npcId: "ren", situation: "morning", lineJa: "朝のガラスは正直だ。昨日の失敗作、全部見えちまう。……お前は、まあ、見てもいい。", lineZh: "早上的玻璃很誠實，昨天的失敗作全都看得一清二楚。……你嘛，看了也沒關係。", lineEn: "Morning glass is honest. It shows every failure from yesterday. ...You can look, though. I do not mind." },
  { id: "ren-evening-1", npcId: "ren", situation: "evening", lineJa: "夜の工房は静かだろ。風鈴の音だけが残る。……もう少し、ここにいろよ。", lineZh: "夜晚的工坊很安靜吧，只剩下風鈴的聲音。……再多待一下嘛。", lineEn: "The workshop is quiet at night, right? Only the wind chimes remain. ...Stay a little longer." },
  { id: "ren-evening-2", npcId: "ren", situation: "evening", lineJa: "商店街の明かり、もう消える時間だ。送ってやる。……一人で帰すと、気になるんだよ。", lineZh: "商店街的燈快熄了。我送你。……讓你一個人回去，我會掛心。", lineEn: "The shopping street lights will go out soon. I will walk you back. ...I would worry if you went alone." },
  { id: "ren-next-day-1", npcId: "ren", situation: "next-day", lineJa: "おう、昨日ぶりだな。……別に、待ってたわけじゃねえ。風鈴が勝手に鳴ってただけだ。", lineZh: "喔，昨天才見過。……我才不是在等你，只是風鈴自己在響而已。", lineEn: "Hey, it has only been a day. ...I was not waiting or anything. The chimes were ringing on their own." },
  { id: "ren-next-day-2", npcId: "ren", situation: "next-day", lineJa: "昨日の続き、見に来たのか。ちょうど焼き上がったところだ。最初に見るのは、お前だな。", lineZh: "來看昨天的後續嗎？剛好燒好了。第一個看到的人，是你喔。", lineEn: "Here to see how yesterday turned out? It just came out of the kiln. You get to see it first." },
  { id: "ren-long-absence-1", npcId: "ren", situation: "long-absence", lineJa: "……三日も来なかったな。何かあったのか。……いや、無事なら、それでいい。", lineZh: "……你三天沒來了。發生什麼事了嗎？……不，沒事就好。", lineEn: "...You were gone for three days. Did something happen? ...No, as long as you are safe, that is enough." },
  { id: "ren-long-absence-2", npcId: "ren", situation: "long-absence", lineJa: "久しぶりだな、{playerName}。風鈴がうるさかったぞ。……お前の足音がしないと、余計にな。", lineZh: "好久不見，{playerName}。風鈴吵得很。……聽不到你的腳步聲，就更吵了。", lineEn: "Long time no see, {playerName}. The chimes were loud. ...Even louder without your footsteps." },
];

const SHION_DAILY_OPENERS: LoveDailyOpener[] = [
  { id: "shion-morning-1", npcId: "shion", situation: "morning", lineJa: "おはよう、{playerName}。朝の海は、まだ眠そうだね。温かいお茶、淹れようか。", lineZh: "早安，{playerName}。早晨的海，還一副沒睡醒的樣子呢。我泡杯熱茶好嗎？", lineEn: "Good morning, {playerName}. The morning sea still looks sleepy. Shall I brew some warm tea?" },
  { id: "shion-morning-2", npcId: "shion", situation: "morning", lineJa: "おはよう。眼鏡が曇るくらい、朝霧が濃いね。……君の顔が見えると、少し安心する。", lineZh: "早安。晨霧濃到眼鏡都起霧了呢。……看見你的臉，就稍微安心了。", lineEn: "Good morning. The morning mist is so thick my glasses fogged up. ...Seeing your face puts me at ease." },
  { id: "shion-evening-1", npcId: "shion", situation: "evening", lineJa: "こんばんは、{playerName}。燈籠の明かり、今日も君を待っていたみたいだ。", lineZh: "晚安，{playerName}。燈籠的光，今天好像也在等你呢。", lineEn: "Good evening, {playerName}. The lantern light seems to have been waiting for you again today." },
  { id: "shion-evening-2", npcId: "shion", situation: "evening", lineJa: "こんばんは。長椅の隣、空けてあるよ。今日はどんな一日だった？", lineZh: "晚安。長椅旁邊的位置，我空著喔。今天過得怎麼樣？", lineEn: "Good evening. I kept the seat beside me on the bench open. How was your day?" },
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
