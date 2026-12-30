import type { OkinawaCasualNpc } from './types';
import { SHURI_YACHIMUN_WORKSHOP } from '../worldProps';
import { KINJO_STONE_PATH, KINJO_STONE_PATH_LANE } from '../kinjoStonePath';
import {
  SHURI_MINSHUKU_FRONT_Z,
  SHURI_MINSHUKU_GARDEN,
} from '../shuriMinshuku';
import { OKINAWA_INN_ENTRANCE } from '../shuriInnStay';

/** 金城町石疊道入口地標立牌旁：老奶奶站在立牌東南側的平地，面向步道口。 */
const PATH_ENTRANCE = KINJO_STONE_PATH.runs[0][0];
const GRANDMA_STAND = {
  x: KINJO_STONE_PATH_LANE.entranceSign.x + KINJO_STONE_PATH_LANE.entranceSign.npcOffset.x,
  z: KINJO_STONE_PATH_LANE.entranceSign.z + KINJO_STONE_PATH_LANE.entranceSign.npcOffset.z,
};

/**
 * 古民家民宿門口左側的庭院空地（右側是主線的民宿奶奶，兩人保持 3m 以上間距；
 * 往後退 1.8m 避開緣側石凳與屋簷立柱，站在不會被柱子遮住的草地上）。
 */
const HELPER_STAND = {
  x: OKINAWA_INN_ENTRANCE.doorX - 3.1,
  z: SHURI_MINSHUKU_FRONT_Z + 1.8,
};

/** Zone 3 首里古街＆壺屋：陶藝職人、首里在地老奶奶、民宿小幫手。 */
export const SHURI_STREET_CASUAL_NPCS: OkinawaCasualNpc[] = [
  {
    id: 'tsuboya-potter',
    zoneId: 'shuri-street',
    nameJa: '壺屋(つぼや)の陶芸職人',
    nameZh: '壺屋陶藝職人',
    nameEn: 'Tsuboya Potter',
    roleZh: '壺屋やちむん通り',
    roleEn: 'Tsuboya Yachimun Street',
    position: [SHURI_YACHIMUN_WORKSHOP.masterStand.x, SHURI_YACHIMUN_WORKSHOP.masterStand.z],
    standY: SHURI_YACHIMUN_WORKSHOP.deck.topY,
    /** 站在最東側拉坯機旁、面向轉輪，讓玩家從入口走道就能看到他的側臉。 */
    facing: SHURI_YACHIMUN_WORKSHOP.masterFacing,
    /** 感應圈沿著工坊前走道展開，站在木地板外也能觸發對話。 */
    nearRadius: 2.4,
    accent: '#e09f3e',
    kind: 'villager',
    lines: [
      {
        jp: 'これは「やちむん」って言って、沖縄の焼き物(やきもの)です。魚の絵(さかなのえ)は豊漁(ほうりょう)の願い(ねがい)なんですよ。',
        kana: 'これは「やちむん」っていって、おきなわのやきものです。さかなのえはほうりょうのねがいなんですよ。',
        zh: '這叫「やちむん」，是沖繩的陶器。魚的圖案是祈願漁獲豐收。',
        en: 'This is "yachimun", Okinawan pottery. The fish motif is a wish for a bountiful catch.',
        noteZh: 'やちむん＝沖繩陶器（方言）；豊漁＝ほうりょう（漁獲豐富）。',
        noteEn: 'やちむん is the Okinawan word for pottery. 豊漁 means a good catch.',
      },
      {
        jp: '壺屋(つぼや)の登窯(のぼりがま)は、斜面(しゃめん)に細長く(ほそながく)作られた窯でね。火の通り(ひのとおり)が均一(きんいつ)になるんだ。',
        kana: 'つぼやののぼりがまは、しゃめんにほそながくつくられたかまでね。ひのとおりがきんいつになるんだ。',
        zh: '壺屋的登窯是沿斜坡建成的細長窯，能讓火候均勻。',
        en: 'Tsuboya\'s climbing kiln is a long narrow kiln built on a slope, so the heat spreads evenly.',
        noteZh: '登窯＝のぼりがま；斜面＝しゃめん；均一＝きんいつ。',
        noteEn: '登窯 is a climbing kiln, 斜面 a slope, and 均一 means uniform.',
      },
      {
        jp: '魚の模様(さかなのもよう)は、海の恵み(うみのめぐみ)への感謝(かんしゃ)のしるし。食器(しょっき)にもよく描かれます(えがかれます)。',
        kana: 'さかなのもようは、うみのめぐみへのかんしゃのしるし。しょっきにもよくえがかれます。',
        zh: '魚的花紋是對海洋恩惠的感謝印記，也常畫在餐具上。',
        en: 'The fish pattern is a mark of gratitude for the sea\'s bounty, often painted on tableware.',
        noteZh: '恵み＝めぐみ（恩惠）；しるし＝印記；食器＝しょっき。',
        noteEn: '恵み means blessing or bounty. 食器 means tableware.',
      },
      {
        jp: 'この器(うつわ)は手びねり(てびねり)で作ったから、形(かたち)が少しずつ(すこしずつ)違うでしょう？',
        kana: 'このうつわはてびねりでつくったから、かたちがすこしずつちがうでしょう？',
        zh: '這個器皿是手捏成形，所以形狀每個都稍微不同吧？',
        en: 'This vessel was hand-formed, so each shape is a little different, right?',
        noteZh: '手びねり＝手捏陶；「少しずつ」＝一點一點地、每個都稍有不同。',
        noteEn: '手びねり means hand-built pottery. 少しずつ means little by little.',
      },
      {
        jp: '焼く(やく)前の器はもろいから、そっと触って(さわって)くださいね。',
        kana: 'やくまえのうつわはもろいから、そっとさわってくださいね。',
        zh: '燒製前的陶器很脆弱，請輕輕觸摸喔。',
        en: 'Vessels are fragile before firing, so please touch them gently.',
        noteZh: 'もろい＝脆弱；そっと＝輕輕地；焼く＝やく（燒製）。',
        noteEn: 'もろい means fragile. そっと means gently.',
      },
    ],
  },
  {
    id: 'shuri-grandma',
    zoneId: 'shuri-street',
    nameJa: '首里(しゅり)の路地のおばあ',
    nameZh: '首里在地老奶奶',
    nameEn: 'Shuri Neighbourhood Grandma',
    roleZh: '首里石疊道旁的老居民',
    roleEn: 'Long-time resident by the Shuri stone path',
    position: [GRANDMA_STAND.x, GRANDMA_STAND.z],
    facing: Math.atan2(PATH_ENTRANCE.x - GRANDMA_STAND.x, PATH_ENTRANCE.z - GRANDMA_STAND.z),
    /** 站在入口立牌旁，感應圈收窄到 2.0m，不會和主線的「道案内」NPC 重疊。 */
    nearRadius: 2.0,
    accent: '#b3402a',
    kind: 'villager',
    lines: [
      {
        jp: 'あそこに見える石(いし)は「石敢當(いしがんとう)」って言うて、魔除け(まよけ)なんよ。',
        kana: 'あそこにみえるいしは「いしがんとう」っていうて、まよけなんよ。',
        zh: '那邊看到的石頭叫「石敢當」，是避邪用的喔。',
        en: 'That stone over there is called "ishigantou". It wards off evil spirits.',
        noteZh: '石敢當＝沖繩路口與家門前的避邪石；魔除け＝まよけ。',
        noteEn: 'Ishigantou is a talisman stone placed at corners and gates in Okinawa. 魔除け means warding off evil.',
      },
      {
        jp: '三線(さんしん)の音(おと)は、島の風(しまのかぜ)によう合う(ようあう)ねぇ。',
        kana: 'さんしんのおとは、しまのかぜにようあうねぇ。',
        zh: '三線的聲音很配島上的風呢。',
        en: 'The sound of the sanshin goes so well with the island breeze.',
        noteZh: '三線＝さんしん（沖繩三弦）；「よう合う」＝很相襯（方言說法）。',
        noteEn: '三線 is the Okinawan sanshin. "よう合う" is a dialect-flavoured "matches well".',
      },
      {
        jp: '昔(むかし)はね、三線(さんしん)を弾きながら(ひきながら)歌って(うたって)、夜(よる)を過ごした(すごした)もんさ。',
        kana: 'むかしはね、さんしんをひきながらうたって、よるをすごしたもんさ。',
        zh: '從前呀，大家一邊彈三線一邊唱歌度過夜晚。',
        en: 'Long ago, people would sing while playing the sanshin and pass the evenings that way.',
        noteZh: '「〜たもんさ」＝以前常〜（懷舊語氣）；過ごす＝すごす（度過）。',
        noteEn: '"〜たもんさ" is a nostalgic "we used to …". 過ごす means to spend time.',
      },
      {
        jp: '石敢當(いしがんとう)は、曲がり角(まがりかど)や家(いえ)の前(まえ)に置いて、悪い(わるい)ものが入らん(はいらん)ようにするんよ。',
        kana: 'いしがんとうは、まがりかどやいえのまえにおいて、わるいものがはいらんようにするんよ。',
        zh: '石敢當放在轉角或家門前，防止壞東西進到屋裡。',
        en: 'Ishigantou are placed at corners or before houses so that bad things cannot enter.',
        noteZh: '曲がり角＝まがりかど（轉角）；「入らん」是方言的否定＝進不來。',
        noteEn: '曲がり角 means a street corner. 入らん is a dialect negative of 入る, "cannot enter".',
      },
      {
        jp: '首里(しゅり)の路地(ろじ)は静か(しずか)でいいでしょう。ゆっくり歩いて(あるいて)みてね。',
        kana: 'しゅりのろじはしずかでいいでしょう。ゆっくりあるいてみてね。',
        zh: '首里的巷子很安靜很棒吧，慢慢走走看喔。',
        en: 'Shuri\'s back streets are quiet and lovely, aren\'t they? Take a slow walk.',
        noteZh: '路地＝ろじ（巷子）；「〜てみて」＝試試看〜。',
        noteEn: '路地 means an alley. "〜てみて" means "try doing …".',
      },
    ],
  },
  {
    id: 'minshuku-helper',
    zoneId: 'shuri-street',
    nameJa: '民宿(みんしゅく)の手伝いさん',
    nameZh: '民宿小幫手',
    nameEn: 'Guesthouse Helper',
    roleZh: '首里赤瓦古民家民宿',
    roleEn: 'Red-tile guesthouse in Shuri',
    position: [HELPER_STAND.x, HELPER_STAND.z],
    facing: Math.atan2(
      SHURI_MINSHUKU_GARDEN.table.x - HELPER_STAND.x,
      SHURI_MINSHUKU_GARDEN.table.z - HELPER_STAND.z,
    ),
    /** 站在民宿門口左側，感應圈收窄到 2.0m，不會和主線的民宿奶奶重疊。 */
    nearRadius: 2.0,
    accent: '#c85a32',
    kind: 'villager',
    lines: [
      {
        jp: '海風(うみかぜ)があるから昼(ひる)は涼しい(すずしい)けど、朝晩(あさばん)はけっこう冷える(ひえる)よ。上着(うわぎ)があるといいね。',
        kana: 'うみかぜがあるからひるはすずしいけど、あさばんはけっこうひえるよ。うわぎがあるといいね。',
        zh: '有海風所以白天涼爽，但早晚會滿冷的，帶件外套比較好喔。',
        en: 'The sea breeze keeps the daytime cool, but mornings and evenings get quite chilly. A jacket helps.',
        noteZh: '朝晩＝あさばん（早晚）；けっこう＝相當；上着＝うわぎ（外套）。',
        noteEn: '朝晩 means morning and evening. けっこう means quite. 上着 is a jacket.',
      },
      {
        jp: 'この辺(このへん)の路地(ろじ)は、夕方(ゆうがた)になると灯り(あかり)がきれいなんだ。',
        kana: 'このへんのろじは、ゆうがたになるとあかりがきれいなんだ。',
        zh: '這一帶的巷子到了傍晚，燈光很美喔。',
        en: 'Around here, the alleys look beautiful when the lights come on at dusk.',
        noteZh: '夕方＝ゆうがた（傍晚）；「〜になると」＝一到〜就〜。',
        noteEn: '夕方 means dusk. "〜になると" means "when it becomes …".',
      },
      {
        jp: 'チェックインの前(まえ)に、荷物(にもつ)をここに置いて(おいて)もいいですよ。',
        kana: 'ちぇっくいんのまえに、にもつをここにおいてもいいですよ。',
        zh: '入住前可以把行李放在這裡喔。',
        en: 'You can leave your luggage here before check-in.',
        noteZh: '荷物＝にもつ（行李）；「〜てもいい」＝可以〜。',
        noteEn: '荷物 means luggage. "〜てもいい" means "it is fine to …".',
      },
      {
        jp: '朝(あさ)は港(みなと)の方(ほう)まで散歩(さんぽ)すると、猫(ねこ)に会える(あえる)かもしれないよ。',
        kana: 'あさはみなとのほうまでさんぽすると、ねこにあえるかもしれないよ。',
        zh: '早上散步到港口那邊，說不定能遇到貓喔。',
        en: 'If you walk toward the harbour in the morning, you might meet a cat.',
        noteZh: '「〜かもしれない」＝說不定〜；港＝みなと。',
        noteEn: '"〜かもしれない" means "might …". 港 means harbour.',
      },
      {
        jp: '民宿(みんしゅく)の台所(だいどころ)は自由(じゆう)に使える(つかえる)から、夜食(やしょく)を作って(つくって)もいいよ。',
        kana: 'みんしゅくのだいどころはじゆうにつかえるから、やしょくをつくってもいいよ。',
        zh: '民宿的廚房可以自由使用，做宵夜也沒問題喔。',
        en: 'You are free to use the guesthouse kitchen, so making a late-night snack is fine.',
        noteZh: '台所＝だいどころ（廚房）；夜食＝やしょく（宵夜）。',
        noteEn: '台所 means kitchen. 夜食 means a late-night meal.',
      },
    ],
  },
];
