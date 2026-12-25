/**
 * レイナ（星光舞台歌姬）主題曲《夜海のスターライト》的卡拉 OK 歌詞時間軸（純資料）。
 *
 * 時間軸是實際打軸測得的音檔秒數，1:1 對應 `public/audio/love/bgm/reina_theme.mp3`，
 * 因此播放器只要把 `audio.currentTime` 直接對照即可，不需要再依 `audio.duration` 縮放。
 * 每句只記錄 `startTime`，`endTime` 由下一句的 `startTime` 自動銜接，最後一句收在
 * 全曲長度 `LOVE_LIVE_SONG_TOTAL_SECONDS`（約 259.526 秒）。
 *
 * 畫面只顯示日文原文與中文翻譯，日文歌詞不附羅馬拼音。
 * 本檔不碰 React／瀏覽器 API／Three.js。
 */

export type LoveSongLyricLine = {
  id: string;
  /** 實際音檔秒數：進入本句的時間（含）。 */
  startTime: number;
  /** 實際音檔秒數：離開本句的時間（不含），等於下一句的 `startTime`。 */
  endTime: number;
  ja: string;
  zh: string;
  /** 前奏／間奏提示：沒有歌詞，只顯示樂器符號。 */
  instrumental?: boolean;
};

/** Live 演唱的主題曲檔案（public/audio/love/bgm/reina_theme.mp3）。 */
export const LOVE_LIVE_SONG_SRC = '/audio/love/bgm/reina_theme.mp3';

/** 全曲長度（秒），等於歌詞時間軸最後一句的收尾時間。 */
export const LOVE_LIVE_SONG_TOTAL_SECONDS = 259.526;

type RawLyricLine = { at: number; ja: string; zh: string; instrumental?: boolean };

const RAW_LYRICS: RawLyricLine[] = [
  { at: 0.0, ja: '♪ [前奏] 星空と波音のイントロ...', zh: '♪ [前奏] 星空與海浪的序曲...', instrumental: true },
  { at: 18.448, ja: '都会のライト　眩しすぎて', zh: '都市的燈光 太過刺眼' },
  { at: 24.044, ja: '震える声　閉じ込めていた', zh: '我將顫抖的歌聲 深鎖在心底' },
  { at: 31.128, ja: '逃げ出した夜　辿り着いた', zh: '逃離一切的夜晚 終於抵達的' },
  { at: 37.607, ja: '波音だけの　小さなステージ', zh: '只有海浪聲的 小小舞台' },
  { at: 43.651, ja: '♪ [小間奏]', zh: '♪ [間奏]', instrumental: true },
  { at: 45.008, ja: '「もう歌えない」　強がり隠して', zh: '「已經唱不出來了」 用逞強掩飾脆弱' },
  { at: 49.352, ja: '錆びたメロディ　ひとりなぞってた', zh: '獨自哼著 生鏽的旋律' },
  { at: 52.524, ja: 'その瞳が　私を見つけるまで', zh: '直到你的雙眼 發現了我的存在' },
  { at: 58.904, ja: '夜海のスターライト　切り裂くように', zh: '夜海的星光 彷彿劃破黑夜般' },
  { at: 63.409, ja: 'この声を空へ　解き放つよ', zh: '我要將這道歌聲 向夜空徹底釋放' },
  { at: 66.821, ja: '世界中に届く　奇跡よりも', zh: '比起傳遍全世界的 奇蹟' },
  { at: 72.853, ja: 'たったひとりの君に　響かせたいの', zh: '我更想讓這首歌 在唯一的你心中迴響' },
  { at: 79.779, ja: 'ねぇ　一番近くで　聴いていてね', zh: '吶 要在離我最近的地方 好好聆聽喔' },
  { at: 85.844, ja: '♪ [小間奏]', zh: '♪ [間奏]', instrumental: true },
  { at: 88.4, ja: '書きかけの歌　止まったまま', zh: '寫到一半的歌 依然停滯不前' },
  { at: 93.707, ja: '臆病な恋　認めたくなくて', zh: '膽怯的愛戀 遲遲不願承認' },
  { at: 100.544, ja: '「別に平気」と　背を向けても', zh: '嘴上說著「沒什麼大不了」轉過身去' },
  { at: 107.558, ja: '胸の鼓動は　嘘をつけない', zh: '胸口的心跳 卻無法說謊' },
  { at: 114.578, ja: '潮風揺れる　紫の髪', zh: '海風吹拂著 紫色的髮絲' },
  { at: 118.454, ja: 'たったひとりの　観客の前で', zh: '在唯一一名 觀眾的面前' },
  { at: 121.926, ja: '今なら素直に　歌える気がする', zh: '現在的我 覺得能坦率地唱出來了' },
  { at: 128.319, ja: '夜海のスターライト　闇を照らして', zh: '夜海的星光 照亮無盡黑暗' },
  { at: 132.769, ja: '夢の続きを　いま描き出すよ', zh: '現在就描繪出 夢想的延續' },
  { at: 136.096, ja: '世界中に届く　どんな歌も', zh: '傳遍全世界的 任何一首歌曲' },
  { at: 142.171, ja: '君の笑顔には　敵わないから', zh: '都比不上 你臉上的笑容' },
  { at: 146.601, ja: 'そう　最前列で　見ていてよね', zh: '沒錯 要在最前排 一直看著我喔' },
  { at: 156.222, ja: '♪ [大間奏] 🎸 ギターソロ...', zh: '♪ [吉他獨奏間奏]...', instrumental: true },
  { at: 180.373, ja: 'もう迷わない　このステージから', zh: '再也不迷惘 從這座舞台出發' },
  { at: 187.143, ja: '君と出会えた　この夜空から', zh: '從與你相遇的 這片夜空出發' },
  { at: 195.79, ja: '夜海のスターライト　どこまでも高く', zh: '夜海的星光 無論多高都要飛翔' },
  { at: 200.231, ja: '私のすべてを　歌に乗せるよ', zh: '我要將我的全部 都寄託在歌聲裡' },
  { at: 203.501, ja: '世界中の心　動かす日まで', zh: '直到打動全世界 人心的那一天' },
  { at: 209.598, ja: '隣でずっと　支えてほしいの', zh: '希望你一直 留在我身旁支持我' },
  { at: 213.823, ja: '愛してるなんて　照れくさいけど', zh: '說「我愛你」之類的 雖然有點害羞' },
  { at: 218.934, ja: 'この歌が私の　答えだから', zh: '但這首歌就是我的 全部答案' },
  { at: 229.37, ja: '……聴いてくれて、ありがとう。', zh: '……謝謝你願意聆聽。' },
  { at: 259.526, ja: '♪ [演奏終了]', zh: '♪ [演唱結束]', instrumental: true },
];

function buildTimeline(raw: readonly RawLyricLine[]): LoveSongLyricLine[] {
  return raw.map((line, index) => ({
    id: `reina-song-${index + 1}`,
    startTime: line.at,
    endTime: raw[index + 1]?.at ?? LOVE_LIVE_SONG_TOTAL_SECONDS,
    ja: line.ja,
    zh: line.zh,
    ...(line.instrumental ? { instrumental: true } : {}),
  }));
}

export const REINA_SONG_LYRICS: LoveSongLyricLine[] = buildTimeline(RAW_LYRICS);

/** 卡拉 OK 條上方的曲名資訊。 */
export const REINA_SONG_TITLE = {
  ja: '夜海のスターライト',
  zh: '夜海星光（Starlight of the Night Sea）',
  artist: 'レイナ',
  artistZh: 'Reina・星光舞台歌姬',
} as const;
