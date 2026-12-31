'use client';

import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaContext } from '../../../data/shirakawa/kasetsu';

/**
 * 對話對象與立場標籤：在 NPC 台詞上方點出「對誰說」與「站在什麼立場」，
 * 讓玩家先建立語境意識，再從三個選項裡挑句子。
 */
export default function ShirakawaContextPill({
  context,
  copy,
  english,
}: {
  context: ShirakawaContext;
  copy: ShirakawaCopy;
  english: boolean;
}) {
  const chips = [
    {
      key: 'partner',
      label: copy.contextPartnerLabel,
      value: english ? context.partnerEn : context.partnerZh,
    },
    {
      key: 'goal',
      label: copy.contextGoalLabel,
      value: english ? context.goalEn : context.goalZh,
    },
  ];

  return <div className="keigo-context-pill">
    {chips.map((chip, index) => <span key={chip.key} className="keigo-context-slot">
      {index > 0 && <span className="keigo-context-divider" aria-hidden="true" />}
      <span className={`keigo-context-chip is-${chip.key}`}>
        <span className="keigo-context-label">{chip.label}</span>
        <span className="keigo-context-value">{chip.value}</span>
      </span>
    </span>)}
  </div>;
}
