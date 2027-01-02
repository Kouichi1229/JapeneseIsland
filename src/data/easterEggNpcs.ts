/**
 * 全站 16 座島嶼隨機登場的 8 大國民動畫「致敬」彩蛋角色。
 * 僅以經典幾何配色與特徵致敬，不使用任何正版名稱與圖像。
 */
export type EasterEggKind =
  | 'cat'
  | 'tiger'
  | 'detective'
  | 'bread'
  | 'slayer'
  | 'student'
  | 'forest'
  | 'moon';

export type EasterEggCharacter = {
  id: string;
  kind: EasterEggKind;
  /** 版權安全的中性稱呼 */
  name: string;
  emoji: string;
  /** 登場時說的一句日文 + 中文 */
  line: string;
  /** 外觀特徵（給圖鑑與提示用） */
  traits: string;
  primary: string;
  secondary: string;
  accent: string;
};

export const EASTER_EGG_CHARACTERS: EasterEggCharacter[] = [
  {
    id: 'egg-cat',
    kind: 'cat',
    name: '未來藍白貓型旅人',
    emoji: '🐱',
    line: 'ぼくもどら焼きが大好きだよ！（我也最喜歡銅鑼燒了！）',
    traits: '藍白圓潤身形、紅項圈金鈴鐺與迷你竹蜻蜓',
    primary: '#4f8fe8',
    secondary: '#f4f9ff',
    accent: '#d93a3a',
  },
  {
    id: 'egg-tiger',
    kind: 'tiger',
    name: '黃紅條紋元氣小老虎',
    emoji: '🐯',
    line: 'いっしょに日本語をがんばろう！（一起加油學日文吧！）',
    traits: '橘黃虎紋、紅白上衣與圓滾滾的大肚子',
    primary: '#f2b04a',
    secondary: '#f8ecd0',
    accent: '#d94a4a',
  },
  {
    id: 'egg-detective',
    kind: 'detective',
    name: '藍西裝紅領結眼鏡小偵探',
    emoji: '🕵️',
    line: '真実はいつもひとつ！日本語のニュアンスも奥が深いね。',
    traits: '黑髮呆毛、圓框眼鏡、藍西裝與紅領結',
    primary: '#23305c',
    secondary: '#f4f7ff',
    accent: '#d93a3a',
  },
  {
    id: 'egg-bread',
    kind: 'bread',
    name: '紅衣金黃披風紅臉頰圓麵包超人',
    emoji: '🍞',
    line: '元気100倍！新しい日本語を覚えよう！',
    traits: '圓潤紅臉頰微笑、棕色連身服與飄逸金黃色小披風',
    primary: '#b5713d',
    secondary: '#ffd45c',
    accent: '#d93a3a',
  },
  {
    id: 'egg-slayer',
    kind: 'slayer',
    name: '綠黑格子羽織炭治郎風劍士',
    emoji: '⚔️',
    line: '全集中！文法の呼吸・壱ノ型！',
    traits: '黑紅碎髮、方形耳飾與綠黑市松格紋和服羽織',
    primary: '#2f5d4a',
    secondary: '#18211d',
    accent: '#8c2f2f',
  },
  {
    id: 'egg-student',
    kind: 'student',
    name: '藍衣白圍裙橘髮小丸子學生',
    emoji: '🎒',
    line: 'う〜ん、このN1の文法はちょっと難しいね〜',
    traits: '鋸齒短劉海、白襯衫搭配經典紅色百褶吊帶裙',
    primary: '#f5f2ea',
    secondary: '#d93a3a',
    accent: '#e8842f',
  },
  {
    id: 'egg-forest',
    kind: 'forest',
    name: '森林灰白大肚皮龍貓精靈',
    emoji: '🌿',
    line: 'トト…？（森林精靈用溫暖的目光為你加油！）',
    traits: '圓滾滾灰白大肚子、尖耳朵、頭頂一片小綠葉與小黑炭球跟班',
    primary: '#b9b6ae',
    secondary: '#f2efe6',
    accent: '#5f8a4e',
  },
  {
    id: 'egg-moon',
    kind: 'moon',
    name: '紅白波浪髮帶水手服月光戰士',
    emoji: '🌙',
    line: '月に代わって、N1合格よ！（代替月亮祝福你通過檢定！）',
    traits: '金髮雙馬尾、紅白水手領結與額頭金色新月標記',
    primary: '#f4f7ff',
    secondary: '#2b3fa8',
    accent: '#f2d35c',
  },
];

/**
 * 每次登島隨機抽 1～2 位：洗牌後取前 1～2 名，確保同一次登島不會重複。
 * `pool` 可換成限定陣容（活動或測試用）；實際抽籤時機由
 * `features/world/engine/easterEggVisit` 的單次進島狀態機統一控制。
 */
export function pickIslandEasterEggs(
  islandId: string,
  random: () => number = Math.random,
  characters: readonly EasterEggCharacter[] = EASTER_EGG_CHARACTERS,
): EasterEggCharacter[] {
  const pool = [...characters];
  // 以島嶼 ID 參與初始位移，讓同一座島的首次抽選也帶有辨識感
  const offset = islandId.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % pool.length;
  pool.push(...pool.splice(0, offset));
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [pool[index], pool[swap]] = [pool[swap], pool[index]];
  }
  return pool.slice(0, random() < 0.5 ? 2 : 1);
}
