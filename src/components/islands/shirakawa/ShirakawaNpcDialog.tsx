'use client';

/**
 * 寒暄確認框：點擊 NPC 或金色箭頭時開啟。
 *
 * 本階段先播日文寒暄與中／英翻譯，確認後推進主線站點；
 * 完整的六幕假設句型對話（含村長 9 題）於下一階段掛載。
 */
import type { ShirakawaNpc } from '../../../data/shirakawa/npcs';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import { GameIcon } from '../../ui/GameIcons';

export default function ShirakawaNpcDialog({
  npc,
  copy,
  english,
  isCurrent,
  onClose,
  onConfirm,
}: {
  npc: ShirakawaNpc;
  copy: ShirakawaCopy;
  english: boolean;
  isCurrent: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const name = english ? npc.nameEn : npc.nameZh;
  const role = english ? npc.roleEn : npc.roleZh;
  return <div className="shirakawa-npc-overlay" role="dialog" aria-modal="true" aria-label={name}>
    <div className="shirakawa-npc-panel">
      <button type="button" className="shirakawa-npc-close" onClick={onClose} aria-label={copy.npcDialogClose}>×</button>
      <p className="shirakawa-eyebrow">
        <GameIcon name="snow" size={13} /> {copy.npcDialogEyebrow}
        {isCurrent && <span className="shirakawa-npc-badge">{copy.npcTargetBadge}</span>}
      </p>
      <h2>{name}<small>{role}</small></h2>
      <p className="shirakawa-npc-line" lang="ja">{npc.greetingJa}</p>
      <p className="shirakawa-npc-translation">{english ? npc.greetingEn : npc.greetingZh}</p>
      <p className="shirakawa-hint"><GameIcon name="sparkle" size={12} /> {isCurrent ? copy.npcDialogHint : copy.npcFreeTalk}</p>
      <div className="shirakawa-npc-actions">
        {isCurrent && <button type="button" className="shirakawa-primary" onClick={onConfirm}>
          <GameIcon name="torii" size={14} /> {copy.npcDialogGreet}
        </button>}
        <button type="button" className="shirakawa-secondary" onClick={onClose}>{copy.npcDialogClose}</button>
      </div>
    </div>
  </div>;
}
