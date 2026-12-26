'use client';

/**
 * 互動熱點搜尋與分派：把 NPC、漂流瓶、公告欄、御神籤、繪馬架與長椅
 * 的候選清單組成可點擊指令，場景只負責把回呼接上。
 */
import { useCallback } from 'react';
import { LOVE_BOTTLE_QUOTES } from '../../../data/love/island';
import { LOVE_NPC_BY_ID } from '../../../data/love/npcs';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveNpcId } from '../../../features/love/types';
import {
  buildLoveInteractCandidates,
  findLoveTarget,
  type LoveInteractCandidate,
  type LoveInteractNpc,
} from '../../../features/love/engine/loveInteractTargets';
import { useI18n } from '../../../i18n';
import { playUiClick } from '../../../utils/soundEffects';

type LoveTargetOptions = {
  npcs: readonly LoveInteractNpc[];
  npcPositions: Record<string, { x: number; z: number }>;
  onSelectNpc: (npc: LoveNpcSpec) => void;
  onOpenRadar: () => void;
  onReadBottle: (index: number) => void;
  onDrawOmikuji: () => void;
  onOpenEma: () => void;
  onSitBench: (spotId: string) => void;
};

export function useLoveInteractTargets({
  npcs,
  npcPositions,
  onSelectNpc,
  onOpenRadar,
  onReadBottle,
  onDrawOmikuji,
  onOpenEma,
  onSitBench,
}: LoveTargetOptions) {
  const { t } = useI18n();

  const buildCandidates = useCallback(() => buildLoveInteractCandidates({
    npcs,
    npcPositions,
    bottles: LOVE_BOTTLE_QUOTES,
    labels: {
      npc: (name) => t('和 {name} 聊聊', { name }),
      bottle: t('讀取語錄漂流瓶'),
      bulletin: t('查看戀愛公告欄'),
      omikuji: t('搖鈴抽戀愛御神籤'),
      bench: t('坐下休息'),
      ema: t('繪馬祈願'),
    },
  }), [npcs, npcPositions, t]);

  const findFrom = useCallback((actor: { x: number; z: number }) => findLoveTarget(actor, buildCandidates()), [buildCandidates]);

  const runTarget = useCallback((target: LoveInteractCandidate) => {
    playUiClick();
    if (target.kind === 'npc') {
      const npc = target.npcId ? LOVE_NPC_BY_ID.get(target.npcId as LoveNpcId) : null;
      if (npc) onSelectNpc(npc);
      return;
    }
    if (target.kind === 'bottle' && target.bottleIndex !== undefined) {
      onReadBottle(target.bottleIndex);
      return;
    }
    if (target.kind === 'bulletin') {
      onOpenRadar();
      return;
    }
    if (target.kind === 'bench' && target.benchId) {
      onSitBench(target.benchId);
      return;
    }
    if (target.kind === 'ema') {
      onOpenEma();
      return;
    }
    onDrawOmikuji();
  }, [onDrawOmikuji, onOpenEma, onOpenRadar, onReadBottle, onSelectNpc, onSitBench]);

  return { findFrom, runTarget };
}
