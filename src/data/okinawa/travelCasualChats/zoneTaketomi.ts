import type { OkinawaCasualNpc } from './types';

/** Zone 5 竹富島・星砂海灘：離島導覽員。 */
export const TAKETOMI_BEACH_CASUAL_NPCS: OkinawaCasualNpc[] = [
  {
    id: 'taketomi-guide',
    zoneId: 'taketomi-beach',
    nameJa: '離島(りとう)のガイドさん',
    nameZh: '離島導覽員',
    nameEn: 'Outer-Island Guide',
    roleZh: '竹富島星砂海灘導覽',
    roleEn: 'Taketomi star-sand beach guide',
    position: [-1.6, -34.6],
    facing: Math.PI * 0.9,
    accent: '#e0a33a',
    kind: 'villager',
    lines: [
      {
        jp: '星砂(ほしずな)はね、本当(ほんとう)は小さな(ちいさな)海の生き物(いきもの)「有孔虫(ゆうこうちゅう)」の殻(から)なんですよ。',
        kana: 'ほしずなはね、ほんとうはちいさなうみのいきもの「ゆうこうちゅう」のからなんですよ。',
        zh: '星砂其實是一種叫「有孔蟲」的微小海洋生物外殼喔。',
        en: 'Star sand is actually the shell of a tiny sea creature called a foraminifer.',
        noteZh: '有孔虫＝ゆうこうちゅう（有孔蟲）；殻＝から（殼）。沙灘上的星砂是牠們的殼。',
        noteEn: '有孔虫 is a foraminifer. 殻 means shell; the star sand on the beach is made of these shells.',
      },
      {
        jp: 'ひとつひとつが五角形(ごかくけい)に見える(みえる)から、星(ほし)みたいできれいでしょう？',
        kana: 'ひとつひとつがごかくけいにみえるから、ほしみたいできれいでしょう？',
        zh: '每一顆看起來都像五角形，像星星一樣漂亮吧？',
        en: 'Each one looks pentagon-shaped, so it is pretty like a star, right?',
        noteZh: '五角形＝ごかくけい；「ひとつひとつ」＝每一個；「〜みたい」＝像〜一樣。',
        noteEn: '五角形 means pentagon. "ひとつひとつ" means each one, and "〜みたい" means "like …".',
      },
      {
        jp: '生きている(いきている)サンゴや貝(かい)は、ぜったいに持(も)ち帰(かえ)らないでくださいね。',
        kana: 'いきているさんごやかいは、ぜったいにもちかえらないでくださいね。',
        zh: '活著的珊瑚和貝類，請絕對不要帶回家喔。',
        en: 'Please never take living coral or shells home with you.',
        noteZh: '生きている＝活著的；持ち帰る＝もちかえる（帶回家）；「〜ないでください」＝請不要〜。',
        noteEn: '生きている means alive. 持ち帰る means to take home. "〜ないでください" means "please don\'t …".',
      },
      {
        jp: '砂(すな)を踏む(ふむ)ときは、ゆっくり歩く(あるく)と生(い)き物(もの)にやさしいんです。',
        kana: 'すなをふむときは、ゆっくりあるくといきものにやさしいんです。',
        zh: '踩沙時慢慢走，對生物比較溫柔。',
        en: 'When you walk on the sand, going slowly is gentler on the creatures.',
        noteZh: '踏む＝ふむ（踩）；「〜にやさしい」＝對〜友善。',
        noteEn: '踏む means to step on. "〜にやさしい" means gentle to …',
      },
      {
        jp: '海風(うみかぜ)が強い(つよい)日(ひ)は、帽子(ぼうし)が飛ばされない(とばされない)ように気(き)をつけてね。',
        kana: 'うみかぜがつよいひは、ぼうしがとばされないようにきをつけてね。',
        zh: '海風強的日子，要小心帽子被吹走喔。',
        en: 'On windy days, be careful your hat does not get blown away.',
        noteZh: '飛ばされる＝被吹走（被動形）；「〜ないように気をつける」＝小心不要〜。',
        noteEn: '飛ばされる is the passive "to be blown away". "〜ないように気をつける" means "be careful not to …".',
      },
    ],
  },
];
