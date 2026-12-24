/**
 * レイナ（星光舞台歌姬）主題曲《夜海のスターライト》的卡拉 OK 歌詞時間軸（純資料）。
 *
 * 時間軸以「播放比例」表示（0～1），由 `audio.currentTime / audio.duration`
 * 換算，因此音檔換版或長度微調都不需要改歌詞。每句依 `weight`（約等於秒數）
 * 平均分配整首歌，前奏與間奏以 `instrumental` 標記為「♪ 前奏／間奏」提示。
 * 本檔不碰 React／瀏覽器 API／Three.js。
 */

export type LoveSongLyricLine = {
  id: string;
  /** 進入本句的播放比例（含）。 */
  start: number;
  /** 離開本句的播放比例（不含）。 */
  end: number;
  ja: string;
  zh: string;
  /** 前奏／間奏提示：沒有歌詞，只顯示樂器符號。 */
  instrumental?: boolean;
};

/** Live 演唱的主題曲檔案（public/audio/love/bgm/reina_theme.mp3）。 */
export const LOVE_LIVE_SONG_SRC = '/audio/love/bgm/reina_theme.mp3';

/** 音檔尚在載入（duration 未知）時的播放長度估計，僅用於歌詞推進。 */
export const LOVE_LIVE_SONG_FALLBACK_SECONDS = 208;

type RawLyricLine = { ja: string; zh: string; weight?: number; instrumental?: boolean };

const RAW_LYRICS: RawLyricLine[] = [
  // 前奏約 9%（208 秒 ≈ 19 秒），留給觀眾歡呼與燈光漸亮。
  { ja: '♪ 前奏', zh: '♪ 前奏', weight: 3.6, instrumental: true },
  { ja: '都会のライト 眩しすぎて', zh: '都市的燈光太過刺眼', weight: 1.0 },
  { ja: '震える声 閉じ込めていた', zh: '我將顫抖的歌聲深鎖在心底', weight: 1.0 },
  { ja: '逃げ出した夜 辿り着いた', zh: '逃離一切的夜晚 終於抵達的', weight: 0.95 },
  { ja: '波音だけの 小さなステージ', zh: '只有海浪聲的小小舞台', weight: 1.05 },
  { ja: '「もう歌えない」 強がり隠して', zh: '「已經唱不出來了」 用逞強掩飾脆弱', weight: 1.0 },
  { ja: '錆びたメロディ ひとりなぞってた', zh: '獨自哼著生鏽的旋律', weight: 1.05 },
  { ja: 'その瞳が 私を見つけるまで', zh: '直到你的雙眼 發現了我的存在', weight: 1.1 },
  { ja: '♪ 間奏', zh: '♪ 間奏', weight: 0.95, instrumental: true },
  // 主歌 A
  { ja: '夜海のスターライト 切り裂くように', zh: '夜海的星光 彷彿劃破黑夜般', weight: 1.1 },
  { ja: 'この声を空へ 解き放つよ', zh: '我要將這道歌聲向夜空徹底釋放', weight: 1.05 },
  { ja: '世界中に届く 奇跡よりも', zh: '比起傳遍全世界的奇蹟', weight: 1.0 },
  { ja: 'たったひとりの君に 響かせたいの', zh: '我更想讓這首歌在唯一的你心中迴響', weight: 1.2 },
  { ja: 'ねぇ 一番近くで 聴いていてね', zh: '吶 要在離我最近的地方 好好聆聽喔', weight: 1.1 },
  // 主歌 B
  { ja: '書きかけの歌 止まったまま', zh: '寫到一半的歌 依然停滯不前', weight: 1.0 },
  { ja: '臆病な恋 認めたくなくて', zh: '膽怯的愛戀 遲遲不願承認', weight: 1.0 },
  { ja: '「別に平気」と 背を向けても', zh: '嘴上說著「沒什麼大不了」轉過身去', weight: 0.95 },
  { ja: '胸の鼓動は 嘘をつけない', zh: '胸口的心跳卻無法說謊', weight: 1.05 },
  { ja: '潮風揺れる 紫の髪', zh: '海風吹拂著 紫色的髮絲', weight: 1.0 },
  { ja: 'たったひとりの 観客の前で', zh: '在唯一一名觀眾的面前', weight: 1.05 },
  { ja: '今なら素直に 歌える気がする', zh: '現在的我 覺得能坦率地唱出來了', weight: 1.1 },
  { ja: '夜海のスターライト 闇を照らして', zh: '夜海的星光 照亮無盡黑暗', weight: 1.1 },
  { ja: '夢の続きを いま描き出すよ', zh: '現在就描繪出夢想的延續', weight: 1.05 },
  { ja: '世界中に届く どんな歌も', zh: '傳遍全世界的 任何一首歌曲', weight: 1.0 },
  { ja: '君の笑顔には 敵わないから', zh: '都比不上你臉上的笑容', weight: 1.15 },
  { ja: 'そう 最前列で 見ていてよね', zh: '沒錯 要在最前排 一直看著我喔', weight: 1.1 },
  // 吉他獨奏：約 7%，讓台下觀眾一起打拍子。
  { ja: '[Guitar Solo] 🎸 ギターソロ', zh: '[吉他獨奏] 🎸 間奏', weight: 2.8, instrumental: true },
  // 副歌 C／尾聲
  { ja: 'もう迷わない このステージから', zh: '再也不迷惘 從這座舞台出發', weight: 1.05 },
  { ja: '君と出会えた この夜空から', zh: '從與你相遇的 這片夜空出發', weight: 1.1 },
  { ja: '夜海のスターライト どこまでも高く', zh: '夜海的星光 無論多高都要飛翔', weight: 1.15 },
  { ja: '私のすべてを 歌に乗せるよ', zh: '我要將我的全部 都寄託在歌聲裡', weight: 1.05 },
  { ja: '世界中の心 動かす日まで', zh: '直到打動全世界人心的那一天', weight: 1.0 },
  { ja: '隣でずっと 支えてほしいの', zh: '希望你一直留在我身旁支持我', weight: 1.1 },
  { ja: '愛してるなんて 照れくさいけど', zh: '說「我愛你」之類的 雖然有點害羞', weight: 1.0 },
  { ja: 'この歌が私の 答えだから', zh: '但這首歌就是我的 全部答案', weight: 1.15 },
  { ja: '……聴いてくれて、ありがとう。', zh: '……謝謝你願意聆聽。', weight: 1.5 },
];

function buildTimeline(raw: RawLyricLine[]): LoveSongLyricLine[] {
  const total = raw.reduce((sum, line) => sum + (line.weight ?? 1), 0);
  let cursor = 0;
  return raw.map((line, index) => {
    const start = cursor / total;
    cursor += line.weight ?? 1;
    const end = index === raw.length - 1 ? 1 : cursor / total;
    return {
      id: `reina-song-${index + 1}`,
      start,
      end,
      ja: line.ja,
      zh: line.zh,
      ...(line.instrumental ? { instrumental: true } : {}),
    };
  });
}

export const REINA_SONG_LYRICS: LoveSongLyricLine[] = buildTimeline(RAW_LYRICS);

/** 卡拉 OK 條上方的曲名資訊。 */
export const REINA_SONG_TITLE = {
  ja: '夜海のスターライト',
  zh: '夜海星光（Starlight of the Night Sea）',
  artist: 'レイナ',
  artistZh: 'Reina・星光舞台歌姬',
} as const;
