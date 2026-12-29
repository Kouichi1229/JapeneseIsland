/**
 * 助詞小遊戲規則常數。
 *
 * 一輪 8 題、四組各 2 題；每題第一次答對 10 分／10 金幣，第二次答對 5 分／5 金幣，
 * 對齊歌牌道場每題 10 金幣的經濟。純常數，不碰 React 或瀏覽器 API。
 */

export const PARTICLE_ROUND_SIZE = 8;

export const PARTICLE_GROUP_QUOTA = 2;

/** 再來一輪至少要換掉的題數（出題順序一併重洗）。 */
export const PARTICLE_MIN_FRESH_QUESTIONS = 2;

export const PARTICLE_FIRST_TRY_SCORE = 10;

export const PARTICLE_SECOND_TRY_SCORE = 5;
