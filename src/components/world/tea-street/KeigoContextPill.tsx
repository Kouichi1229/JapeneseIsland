'use client';

import { KEIGO_UI } from '../../../data/keigo/ui';
import type { KeigoContextPill as KeigoContextData } from '../../../data/keigo';

/**
 * 對話對象與立場標籤：在 NPC 台詞上方點出「對誰說」與「想達成什麼」，
 * 讓玩家先建立語境意識，再從選項裡挑句子。
 */
export default function KeigoContextPill({
  context,
  english,
}: {
  context: KeigoContextData;
  english: boolean;
}) {
  const chips = [
    { key: 'partner', label: english ? 'Partner' : KEIGO_UI.contextPartnerLabel, value: english ? context.partnerEn : context.partnerZh },
    { key: 'goal', label: english ? 'Goal' : KEIGO_UI.contextGoalLabel, value: english ? context.goalEn : context.goalZh },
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
