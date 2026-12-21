'use client';

/**
 * 相容入口（PR-03）。
 *
 * 實作已移至 `src/features/progress/`：存檔讀寫在 `persistence/`、
 * 純計算與統計在 `selectors/`、Hook 狀態在 `hooks/`。
 * 全站既有 `import { useProgress } from '@/hooks/useProgress'` 與相對路徑
 * （`../../hooks/useProgress`）都不需要修改。
 */

export { useProgress } from '../features/progress/hooks/useProgress';
export { useDailyTreasure } from '../features/progress/hooks/useDailyTreasure';
