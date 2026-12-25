/**
 * 地理島題庫對外入口：型別、標籤、地圖題與四選一題各自分檔。
 *
 * 實作位於 `src/features/culture/geography/`，原 `src/data/culture/geographyQuizGenerator.ts`
 * 保留相容 re-export，既有 import 不需修改。
 */
export * from './geography/types';
export * from './geography/constants';
export * from './geography/mapQuiz';
export * from './geography/choiceQuiz';
