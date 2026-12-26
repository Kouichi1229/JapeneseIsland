'use client';

/**
 * 戀愛心動島的最上層事件演出：定情信物祝賀彈窗、星光 Live 卡拉 OK 歌詞條與
 * 心動小劇場。三者共用同一份事件佇列規則（見 features/love/selectors/loveEventQueue）：
 * 祝賀彈窗永遠在最上層，關閉前不會出現下一個事件。
 */
import type { LoveHeartEvent } from '../../../data/love/heartEvents';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import { LOVE_NPC_BY_ID } from '../../../data/love/npcs';
import type { LoveIntimacyLevel, LoveNpcId, LovePlayerProfile } from '../../../features/love/types';
import { LOVE_OVERLAY_Z_INDEX } from '../../../features/love/selectors/loveEventQueue';
import HeartEventCutscene from './HeartEventCutscene';
import KeepsakeRewardModal from './KeepsakeRewardModal';
import ReinaKaraokeOverlay from './ReinaKaraokeOverlay';

type LoveIslandEventLayerProps = {
  night: boolean;
  keepsakeReward: LoveNpcId | null;
  onEquipKeepsake: () => void;
  onDismissKeepsake: () => void;
  live: { active: boolean; currentTime: number };
  onStopLive: () => void;
  /** 打 Call 應援：玩家 3D 小人舉手揮舞紫光螢光棒。 */
  cheering: boolean;
  onCheer: () => void;
  activeHeartEvent: LoveHeartEvent | null;
  cutsceneNpc: LoveNpcSpec | undefined;
  playerProfile: LovePlayerProfile | null;
  affectionLevel: LoveIntimacyLevel;
  onSceneChange: (timeOfDay: 'day' | 'night', x: number, z: number, label: string) => void;
  onApplyAffection: (delta: number) => void;
  onMistake: () => void;
  onCgUnlock?: (cgId: string) => void;
  /** 相簿重溫已解鎖的 CG：高潮必定播放，但不重新解鎖。 */
  cgReplay?: boolean;
  onComplete: () => void;
};

export default function LoveIslandEventLayer({
  night, keepsakeReward, onEquipKeepsake, onDismissKeepsake,
  live, onStopLive, cheering, onCheer, activeHeartEvent, cutsceneNpc, playerProfile, affectionLevel,
  onSceneChange, onApplyAffection, onMistake, onCgUnlock, cgReplay = false, onComplete,
}: LoveIslandEventLayerProps) {
  return <>
    {keepsakeReward && <KeepsakeRewardModal
      keepsakeId={keepsakeReward}
      npcName={LOVE_NPC_BY_ID.get(keepsakeReward)?.name ?? ''}
      night={night}
      zIndex={LOVE_OVERLAY_Z_INDEX['keepsake-reward']}
      onEquipNow={onEquipKeepsake}
      onClose={onDismissKeepsake}
    />}
    {live.active && !keepsakeReward && <ReinaKaraokeOverlay
      currentTime={live.currentTime}
      cheering={cheering}
      onCheer={onCheer}
      onClose={onStopLive}
    />}
    {activeHeartEvent && cutsceneNpc && <HeartEventCutscene
      key={activeHeartEvent.id}
      event={activeHeartEvent}
      npc={cutsceneNpc}
      playerProfile={playerProfile}
      affectionLevel={affectionLevel}
      onSceneChange={onSceneChange}
      onApplyAffection={onApplyAffection}
      onMistake={onMistake}
      onCgUnlock={onCgUnlock}
      onComplete={onComplete}
    />}
  </>;
}
