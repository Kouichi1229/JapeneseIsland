/**
 * 白川鄉冬夜・六站主線與村長進階挑戰的題庫入口（純資料）。
 *
 * 站點順序與《specs/shirakawa-kasetsu-script.md》完全一致：
 * 1 巴士站 〜たら → 2 展望台 〜ば → 3 和田家 〜と → 4 三小屋 〜なら
 * → 5 八幡神社 〜さえ〜ば → 6 相逢橋 〜ものなら；分區 B 另有村長 9 題挑戰。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import { SHIRAKAWA_STATION_1 } from './station1';
import { SHIRAKAWA_STATION_2 } from './station2';
import { SHIRAKAWA_STATION_3 } from './station3';
import { SHIRAKAWA_STATION_4 } from './station4';
import { SHIRAKAWA_STATION_5 } from './station5';
import { SHIRAKAWA_STATION_6 } from './station6';
import { SHIRAKAWA_CHIEF_CHALLENGES_A } from './chiefChallengesA';
import { SHIRAKAWA_CHIEF_CHALLENGES_B } from './chiefChallengeB';
import type { ShirakawaLesson, ShirakawaLessonId } from './types';

export type {
  ShirakawaContext,
  ShirakawaFormula,
  ShirakawaLesson,
  ShirakawaLessonId,
  ShirakawaOption,
  ShirakawaOptionKind,
  ShirakawaQuestion,
} from './types';

/** 分區 B 的村長挑戰：9 題 N2–N1 進階假設句型，開場白另配音。 */
export const SHIRAKAWA_CHIEF_LESSON: ShirakawaLesson = {
  id: 'chief-challenge',
  station: null,
  npcId: 'b-village-chief',
  titleJa: '仮定の達人への挑戦',
  titleZh: '假設達人進階挑戰',
  titleEn: 'Hypothetical Master Challenge',
  emoji: '🏵️',
  opening: {
    ja: 'よく来たね。仮定の達人、挑戦してみるかい？',
    zh: '來得好。假設達人，要不要挑戰看看？',
    en: 'Good to see you. Care to take the hypothetical-master challenge?',
    voice: 'shirakawa-npc-7-1',
  },
  questions: [...SHIRAKAWA_CHIEF_CHALLENGES_A, ...SHIRAKAWA_CHIEF_CHALLENGES_B],
};

/** 主線六站：站號即陣列索引 + 1。 */
export const SHIRAKAWA_STATION_LESSONS: readonly ShirakawaLesson[] = [
  SHIRAKAWA_STATION_1,
  SHIRAKAWA_STATION_2,
  SHIRAKAWA_STATION_3,
  SHIRAKAWA_STATION_4,
  SHIRAKAWA_STATION_5,
  SHIRAKAWA_STATION_6,
];

export const SHIRAKAWA_LESSONS: readonly ShirakawaLesson[] = [
  ...SHIRAKAWA_STATION_LESSONS,
  SHIRAKAWA_CHIEF_LESSON,
];

/** 主線站點總數：六站、六枚點燈印章。 */
export const SHIRAKAWA_STATION_TOTAL = SHIRAKAWA_STATION_LESSONS.length;

export const SHIRAKAWA_LESSON_BY_ID = new Map<ShirakawaLessonId, ShirakawaLesson>(
  SHIRAKAWA_LESSONS.map((lesson) => [lesson.id, lesson]),
);

export function shirakawaLesson(id: ShirakawaLessonId): ShirakawaLesson {
  return SHIRAKAWA_LESSON_BY_ID.get(id) ?? SHIRAKAWA_STATION_LESSONS[0];
}

/** 主線第 `station` 站的劇本；站號超出 1～6 回傳 null。 */
export function shirakawaStationLesson(station: number): ShirakawaLesson | null {
  if (!Number.isInteger(station) || station < 1 || station > SHIRAKAWA_STATION_TOTAL) return null;
  return SHIRAKAWA_STATION_LESSONS[station - 1];
}

export function shirakawaStationLessonId(station: number): ShirakawaLessonId {
  return `station-${station}` as ShirakawaLessonId;
}

/** 全題庫題數（主線 6 題＋村長 9 題），給測試核對劇本完整性。 */
export const SHIRAKAWA_QUESTION_TOTAL = SHIRAKAWA_LESSONS.reduce(
  (total, lesson) => total + lesson.questions.length,
  0,
);
