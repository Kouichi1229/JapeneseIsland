'use client';

import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaFormula } from '../../../data/shirakawa/kasetsu';
import { resolveShirakawaName, splitShirakawaFormula } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';

/**
 * 假設句型接續高亮 ＋ 白話積木公式卡：答對後才出現，
 * 把該句的接續關鍵（たら／ば／と／なら…）用琥珀金膠囊標出來，
 * 下面接一行可以直接套用的公式。
 */
export default function ShirakawaFormulaCard({
  formula,
  copy,
  english,
  playerName,
}: {
  formula: ShirakawaFormula;
  copy: ShirakawaCopy;
  english: boolean;
  playerName: string;
}) {
  const pattern = english ? formula.patternEn : formula.patternZh;
  return <div className="keigo-formula-card">
    <p className="keigo-formula-eyebrow">{copy.formulaEyebrow}</p>
    <p className="keigo-formula-example" lang="ja">
      {splitShirakawaFormula(formula.exampleJa).map((segment, index) => (segment.highlighted
        ? <mark key={`mark-${index}`} className="keigo-formula-mark">{resolveShirakawaName(segment.text, playerName)}</mark>
        : <span key={`text-${index}`}>{resolveShirakawaName(segment.text, playerName)}</span>))}
    </p>
    <p className="keigo-formula-trans">{resolveShirakawaName(english ? formula.exampleEn : formula.exampleZh, playerName)}</p>
    <p className="keigo-formula-pattern">
      <span className="keigo-formula-label">{copy.formulaLabel}</span>
      {pattern}
    </p>
  </div>;
}
