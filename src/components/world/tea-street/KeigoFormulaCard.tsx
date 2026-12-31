'use client';

import { KEIGO_UI } from '../../../data/keigo/ui';
import type { KeigoFormula } from '../../../data/keigo';
import { resolveKeigoName, splitFormulaHighlight } from '../../../features/keigo/engine/keigoCoaching';

/**
 * 敬語核心結構高亮 ＋ 白話積木公式：答對（或走知識點分支）後才出現，
 * 把該句的關鍵敬語詞彙用琥珀金膠囊標出來，下面接一行可以套用的公式。
 */
export default function KeigoFormulaCard({
  formula,
  english,
  playerName,
}: {
  formula: KeigoFormula;
  english: boolean;
  playerName: string;
}) {
  return <div className="keigo-formula-card">
    <p className="keigo-formula-eyebrow">{english ? 'Keigo core structure' : KEIGO_UI.formulaEyebrow}</p>
    <p className="keigo-formula-example" lang="ja">
      {splitFormulaHighlight(formula.exampleJa).map((segment, index) => (segment.highlighted
        ? <mark key={`mark-${index}`} className="keigo-formula-mark">{resolveKeigoName(segment.text, playerName)}</mark>
        : <span key={`text-${index}`}>{resolveKeigoName(segment.text, playerName)}</span>))}
    </p>
    <p className="keigo-formula-trans">{resolveKeigoName(english ? formula.exampleEn : formula.exampleZh, playerName)}</p>
    <p className="keigo-formula-pattern">
      <span className="keigo-formula-label">{english ? 'Formula' : KEIGO_UI.formulaLabel}</span>
      {english ? formula.patternEn.replace(/^Formula:\s*/, '') : formula.patternZh.replace(/^公式：/, '')}
    </p>
  </div>;
}
