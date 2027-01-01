/**
 * 村長「日文語序重組拼圖」的純狀態機。
 *
 * 下方待選積木（`pool`）打散排列，玩家點擊後依序飛進上方作答區（`answer`），
 * 也能按住積木拖曳：從待選區拖進作答區任意兩塊之間插入、在作答區左右調換順序、
 * 或把排錯的積木拖回下方待選區。點上方積木退回、按「清空重排」重新打散、拼滿後送出判定。
 * 判定只比較語塊 id 順序，拼錯回報第一個出錯的位置給 UI 標紅。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ShirakawaScramble } from '../../../data/shirakawa/kasetsu/scramble';

export type ShirakawaScrambleOutcome = 'idle' | 'correct' | 'wrong';

export interface ShirakawaScrambleState {
  questionId: string;
  /** 還沒排進作答區的語塊 id（進場時打散）。 */
  pool: string[];
  /** 已排進作答區的語塊 id，陣列順序即玩家拼出的語序。 */
  answer: string[];
  outcome: ShirakawaScrambleOutcome;
  /** 拼錯時第一個出錯的位置（作答區索引）。 */
  wrongIndex: number | null;
}

export type ShirakawaScrambleRng = () => number;

/** 語塊 id：同一題內以索引編號，重複字串也不會撞號。 */
export function shirakawaScrambleTileId(questionId: string, index: number): string {
  return `${questionId}-tile-${index}`;
}

export function shirakawaScrambleTileIds(scramble: ShirakawaScramble): string[] {
  return scramble.tiles.map((_, index) => shirakawaScrambleTileId(scramble.questionId, index));
}

/** Fisher-Yates 打散；打散後若剛好還是正解語序，往前轉一格避免「一進場就答對」。 */
export function shuffleScrambleTileIds(ids: readonly string[], rng: ShirakawaScrambleRng = Math.random): string[] {
  const next = [...ids];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  const solved = next.every((id, index) => id === ids[index]);
  if (solved && next.length > 1) next.push(next.shift() as string);
  return next;
}

export function createScrambleState(
  scramble: ShirakawaScramble,
  rng: ShirakawaScrambleRng = Math.random,
): ShirakawaScrambleState {
  return {
    questionId: scramble.questionId,
    pool: shuffleScrambleTileIds(shirakawaScrambleTileIds(scramble), rng),
    answer: [],
    outcome: 'idle',
    wrongIndex: null,
  };
}

/** 點下方積木：依序飛進作答區；拼對後鎖住不再接受點擊。 */
export function pickScrambleTile(state: ShirakawaScrambleState, tileId: string): ShirakawaScrambleState {
  if (state.outcome === 'correct' || !state.pool.includes(tileId)) return state;
  return {
    ...state,
    pool: state.pool.filter((id) => id !== tileId),
    answer: [...state.answer, tileId],
    outcome: 'idle',
    wrongIndex: null,
  };
}

/** 點上方已排入的積木：退回下方待選區（排到最後一格）。 */
export function returnScrambleTile(state: ShirakawaScrambleState, answerIndex: number): ShirakawaScrambleState {
  if (state.outcome === 'correct') return state;
  const tileId = state.answer[answerIndex];
  if (!tileId) return state;
  return {
    ...state,
    answer: state.answer.filter((_, index) => index !== answerIndex),
    pool: [...state.pool, tileId],
    outcome: 'idle',
    wrongIndex: null,
  };
}

/**
 * 拖曳插入：把待選區或作答區的積木插進作答區第 `index` 格（可插在任意兩塊之間）。
 * `index` 以「插進去的當下陣列」計算（0 = 最前面，長度 = 最後面），超出範圍自動夾回。
 */
export function insertScrambleTile(
  state: ShirakawaScrambleState,
  tileId: string,
  index: number,
): ShirakawaScrambleState {
  if (state.outcome === 'correct') return state;
  const inPool = state.pool.includes(tileId);
  const inAnswer = state.answer.includes(tileId);
  if (!inPool && !inAnswer) return state;
  const answer = state.answer.filter((id) => id !== tileId);
  const target = Math.max(0, Math.min(answer.length, Math.round(index)));
  answer.splice(target, 0, tileId);
  return {
    ...state,
    pool: state.pool.filter((id) => id !== tileId),
    answer,
    outcome: 'idle',
    wrongIndex: null,
  };
}

/**
 * 作答區內左右拖曳：把第 `fromIndex` 格搬到第 `toIndex` 格。
 * `toIndex` 與 `scrambleInsertIndex` 同一套坐標（數有幾塊在指標左邊），
 * 因此「往右邊搬」會自動扣掉自己被抽走的那一格。
 */
export function moveScrambleTile(
  state: ShirakawaScrambleState,
  fromIndex: number,
  toIndex: number,
): ShirakawaScrambleState {
  if (state.outcome === 'correct') return state;
  if (!state.answer[fromIndex]) return state;
  const answer = [...state.answer];
  const [tileId] = answer.splice(fromIndex, 1);
  const target = Math.max(0, Math.min(answer.length, fromIndex < toIndex ? toIndex - 1 : toIndex));
  answer.splice(target, 0, tileId);
  if (answer.every((id, index) => id === state.answer[index])) return state;
  return { ...state, answer, outcome: 'idle', wrongIndex: null };
}

/** 拖回待選區：把作答區第 `index` 格退回下方（與點擊退回同一個結果）。 */
export function dropScrambleTileToPool(state: ShirakawaScrambleState, index: number): ShirakawaScrambleState {
  return returnScrambleTile(state, index);
}

/** 「↺ 清空重排」：全部退回並重新打散。 */
export function clearScramble(
  state: ShirakawaScrambleState,
  scramble: ShirakawaScramble,
  rng: ShirakawaScrambleRng = Math.random,
): ShirakawaScrambleState {
  if (state.outcome === 'correct') return state;
  return createScrambleState(scramble, rng);
}

/** 拼滿所有積木才能送出。 */
export function scrambleFilled(state: ShirakawaScrambleState): boolean {
  return state.pool.length === 0 && state.answer.length > 0;
}

/** 送出判定：拼對鎖成 correct，拼錯回報第一個出錯的位置並保留積木重試。 */
export function submitScramble(
  state: ShirakawaScrambleState,
  scramble: ShirakawaScramble,
): ShirakawaScrambleState {
  if (state.outcome === 'correct' || !scrambleFilled(state)) return state;
  const solution = shirakawaScrambleTileIds(scramble);
  const wrongIndex = state.answer.findIndex((id, index) => id !== solution[index]);
  if (wrongIndex < 0) return { ...state, outcome: 'correct', wrongIndex: null };
  return { ...state, outcome: 'wrong', wrongIndex };
}

/** 作答區目前拼出的日文句子（給測試與無障礙標籤使用）。 */
export function scrambleAnswerJa(state: ShirakawaScrambleState, scramble: ShirakawaScramble): string {
  return state.answer
    .map((id) => {
      const index = shirakawaScrambleTileIds(scramble).indexOf(id);
      return index >= 0 ? scramble.tiles[index] : '';
    })
    .join('');
}

/** 某個語塊是不是進階假設句型的關鍵接續（拼對後打亮抹茶綠）。 */
export function scrambleTileIsKey(scramble: ShirakawaScramble, tileId: string): boolean {
  const text = scramble.tiles[scrambleTileIndex(scramble, tileId)];
  if (!text) return false;
  return scramble.highlight.some((fragment) => text.includes(fragment));
}

/** 語塊 id → 該題正解語序索引；找不到回 -1。 */
export function scrambleTileIndex(scramble: ShirakawaScramble, tileId: string): number {
  return shirakawaScrambleTileIds(scramble).indexOf(tileId);
}

/**
 * 拖曳落點換算：`centers` 是作答區每塊積木的中心 x（由左到右），
 * 回傳「指標左邊有幾塊」＝積木要插進去的格位（0 代表插在最前面）。
 * 純函式，UI 只負責量測中心點，插入位置的判斷留在 engine 讓測試守門。
 */
export function scrambleInsertIndex(pointerX: number, centers: readonly number[]): number {
  let index = 0;
  for (const center of centers) {
    if (pointerX > center) index += 1;
  }
  return index;
}
