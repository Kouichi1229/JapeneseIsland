/**
 * 金澤茶街・敬語學習輔助的純查詢與字串切分。
 *
 * 浮層只負責把這裡算好的結果畫出來：情境標籤查得到就顯示，公式卡的【】標記切成
 * 一般片段與高亮片段，動作徽章只在答對（含知識點分支）時才回傳。
 * 不碰 React、DOM、音訊或存檔。
 */
import { KEIGO_COACHING } from '../../../data/keigo/coaching';
import type { KeigoActionCue, KeigoCoaching, KeigoFormula, KeigoOptionKind } from '../../../data/keigo';

export interface KeigoFormulaSegment {
  text: string;
  highlighted: boolean;
}

/** 例句與台詞裡的 `{name}` 換成玩家角色名（第三幕自我介紹會用到）。 */
export function resolveKeigoName(text: string, playerName: string): string {
  return text.replace(/\{name\}/g, playerName);
}

export function keigoCoaching(questionId: string): KeigoCoaching | null {
  return KEIGO_COACHING.find((entry) => entry.questionId === questionId) ?? null;
}

/** 把 `お作り【になります】ね` 切成一般片段與高亮片段，供膠囊高亮排版。 */
export function splitFormulaHighlight(text: string): KeigoFormulaSegment[] {
  const segments: KeigoFormulaSegment[] = [];
  for (const part of text.split(/(【[^】]*】)/)) {
    if (!part) continue;
    if (part.startsWith('【') && part.endsWith('】')) {
      segments.push({ text: part.slice(1, -1), highlighted: true });
    } else {
      segments.push({ text: part, highlighted: false });
    }
  }
  return segments;
}

/** 知識點分支的對照公式（例如致詞的「もちまして」與公告的「もって」）。 */
export function keigoKnowledgeFormula(questionId: string): KeigoFormula | null {
  return keigoCoaching(questionId)?.knowledgeFormula ?? null;
}

/** 只有答對或走知識點分支才演動作；選錯停在原地，不給獎勵動畫。 */
export function keigoActionCue(questionId: string, outcome: KeigoOptionKind | null): KeigoActionCue | null {
  if (outcome !== 'correct' && outcome !== 'knowledge') return null;
  return keigoCoaching(questionId)?.action ?? null;
}

/** 每題都應該有情境標籤與公式，缺資料時浮層整塊收起來，不留空殼。 */
export function keigoCoachingReady(questionId: string): boolean {
  const entry = keigoCoaching(questionId);
  if (!entry) return false;
  const { context, formula } = entry;
  return Boolean(
    context.partnerZh
    && context.partnerEn
    && context.goalZh
    && context.goalEn
    && formula.exampleJa.includes('【')
    && formula.patternZh
    && formula.patternEn,
  );
}
