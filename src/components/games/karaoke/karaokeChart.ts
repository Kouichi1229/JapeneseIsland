/**
 * 卡拉 OK 譜面與歌詞時間軸的純函式。
 *
 * 只放常數與不帶副作用的計算（歌詞行定位、秒數格式化、下落式單字卡譜面），
 * 不碰 React 狀態也不碰音訊，方便單獨驗證。
 */

import { toHiragana, type KaraokeLine, type KaraokeSong } from '../../../data/karaokeSongs';
import type { FallingNote } from './karaokeTypes';

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function formatTime(seconds: number) {
  const safe = Math.max(0, Math.round(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

export function formatOffset(seconds: number) {
  const rounded = Number(seconds.toFixed(1));
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}s`;
}


/** 依秒數找出目前歌詞行；超過最後一句時停在最後一句 */
export function resolveLineIndex(lines: KaraokeLine[], seconds: number) {
  if (!lines.length) return -1;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (seconds >= line.startTime && seconds < line.endTime) return index;
  }
  if (seconds < lines[0].startTime) return -1;
  if (seconds >= lines[lines.length - 1].endTime) return lines.length - 1;
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    if (seconds >= lines[index].startTime) return index;
  }
  return -1;
}

export const NOTE_CHARS = ['♪', '♫', '♬', '♩'];

/** 下落式單字音 Game：3 軌道、提前 1.8 秒落下 */
export const LANE_COUNT = 3;
export const LANE_KEYS = ['D', 'F', 'J'];
export const FALL_SECONDS = 1.8;
export const PERFECT_WINDOW = 0.18;
export const GREAT_WINDOW = 0.6;
/** 同一句兩張卡的最小間隔，避免連環轟炸 */
export const MIN_NOTE_GAP = 1.8;
/** 為了拉開間隔而推擠時，允許偏離原始落點的上限；超過就丟棄該卡，不硬推 */
export const MAX_GAP_SHIFT_SECONDS = 0.3;
/** 超過判定窗但仍在這段時間內視為漏接，更久以前的卡片（跳段／切模式）直接略過 */
export const MISS_GRACE = 1.4;
export const KANJI_PATTERN = /[\u4e00-\u9fff々]/;

/**
 * 單字在該句平假名讀音中的「起始字元索引比例」（startCharIndex / totalKanaLength），
 * 用來把卡片落點對到歌手剛唱出該字第一個音節的瞬間，而不是字尾或字中。
 */
export function wordKanaStartRatio(lineKana: string, wordKana: string) {
  const kana = toHiragana(lineKana);
  const target = toHiragana(wordKana);
  if (!kana || !target) return null;
  let index = kana.indexOf(target);
  if (index < 0) {
    // 「麦わら帽子」這種合併詞在歌詞讀音裡夾了「の」，先去掉の再找一次
    const compact = target.replace(/の/g, '');
    index = kana.indexOf(compact);
  }
  if (index < 0) index = kana.indexOf(target[0]);
  if (index < 0) return null;
  return clamp(index / kana.length, 0, 1);
}

/** 單字卡提前量：卡片要在歌手「開口」那一刻落到判定線，而不是唱完才掉下來 */
export const HIT_LEAD_SECONDS = 0.2;

/**
 * 依歌詞時間軸把每句的核心單字排成 3 軌道譜面。
 * 每句最多 2 張卡（歌詞資料已精選）。落點優先採用人工校準的 word.hitTime
 * （歌手開口秒數 − HIT_LEAD_SECONDS，仍 clamp 在句內）；缺值才退回
 * 「單字在整句假名中的起始字元比例」等速推估，供新歌草稿使用。
 * 玩家設定的 timeOffset 在讀取播放時間時統一套用（readTime() + offset）。
 */
export function buildChart(song: KaraokeSong | null): FallingNote[] {
  if (!song) return [];
  const notes: FallingNote[] = [];
  song.lines.forEach((line, lineIndex) => {
    const core = line.words.slice(0, 2);
    if (!core.length) return;
    const span = Math.max(0.8, line.endTime - line.startTime);
    const lineNotes: FallingNote[] = [];
    core.forEach((word, wordIndex) => {
      const ratio = wordKanaStartRatio(line.kana, word.kana) ?? wordIndex / core.length;
      const calibrated = typeof word.hitTime === 'number' && Number.isFinite(word.hitTime);
      const rawOnset = calibrated
        ? (word.hitTime as number) - HIT_LEAD_SECONDS
        : line.startTime + ratio * span - HIT_LEAD_SECONDS;
      let hitTime = clamp(rawOnset, line.startTime, line.endTime - 0.15);
      const previous = wordIndex > 0 && lineNotes.length ? lineNotes[lineNotes.length - 1] : null;
      if (previous && hitTime - previous.hitTime < MIN_NOTE_GAP) {
        const pushed = Math.min(line.endTime - 0.15, previous.hitTime + MIN_NOTE_GAP);
        // 硬推會把卡推離歌手實際開口（或 ratio 推估）超過容忍值，寧可丟棄該卡
        if (Math.abs(pushed - rawOnset) > MAX_GAP_SHIFT_SECONDS) return;
        hitTime = pushed;
      }
      const note: FallingNote = {
        id: `${lineIndex}-${wordIndex}`,
        lineIndex,
        wordIndex,
        lane: (lineIndex * 2 + wordIndex) % LANE_COUNT,
        hitTime,
        jp: word.jp,
        kana: word.kana,
      };
      lineNotes.push(note);
      notes.push(note);
    });
  });
  return notes;
}
