'use client';

/**
 * 戀愛心動島的五個自由探索彈窗：NPC 對話、位置雷達、御神籤、主人翁名片與漂流瓶。
 * 全部由沙盒控制開關，這裡只負責依狀態掛載，避免沙盒 JSX 過長。
 */
import { LOVE_BOTTLE_QUOTES } from '../../../data/love/island';
import type { LoveNpcSpec } from '../../../data/love/npcs';
import type { LoveGift } from '../../../data/love/gifts';
import type { LoveIslandStore } from '../../../features/love/hooks/useLoveIslandState';
import type { LoveEmaStore } from '../../../features/love/hooks/useLoveEmaWishes';
import type { LoveNameSuffix, LoveNpcId, LovePlayerProfile } from '../../../features/love/types';
import type { LoveOpenerSituation } from '../../../data/love/dailyOpeners';
import LoveNpcDialog from './LoveNpcDialog';
import LoveNpcRadar from './LoveNpcRadar';
import LoveOmikujiModal from './LoveOmikujiModal';
import LoveEmaModal from './LoveEmaModal';
import PlayerNameCardModal from './PlayerNameCardModal';
import LoveBottleCard from './LoveBottleCard';

type LoveIslandModalStackProps = {
  night: boolean;
  love: LoveIslandStore;
  gifts: LoveGift[];
  profile: LovePlayerProfile | null;
  profileModalOpen: boolean;
  selectedNpc: LoveNpcSpec | null;
  openerSituation: LoveOpenerSituation;
  radarOpen: boolean;
  omikujiOpen: boolean;
  emaOpen: boolean;
  ema: LoveEmaStore;
  bottleIndex: number | null;
  playerPosition: { x: number; z: number };
  onCloseDialog: () => void;
  onMistake: (scenarioId: string) => void;
  onCelebrate: (npcId: LoveNpcId) => void;
  onOpenWardrobe?: () => void;
  onStartLive: (npcId: LoveNpcId) => void;
  /** Reina 親密度是否已達 Lv.5（或已通過告白事件）：決定對話視窗能否直接點歌。 */
  liveUnlocked: boolean;
  onTeleport: (x: number, z: number, label: string, yaw?: number) => void;
  onCloseRadar: () => void;
  onCloseOmikuji: () => void;
  onCloseEma: () => void;
  onSaveProfile: (name: string, suffix: LoveNameSuffix) => boolean;
  onCloseProfile: () => void;
  onCloseBottle: () => void;
  onCollectBottle: (bottleId: string) => void;
};

export default function LoveIslandModalStack({
  night, love, gifts, profile, profileModalOpen, selectedNpc, openerSituation, radarOpen, omikujiOpen, emaOpen, ema,
  bottleIndex, playerPosition,
  onCloseDialog, onMistake, onCelebrate, onOpenWardrobe, onStartLive, liveUnlocked, onTeleport,
  onCloseRadar, onCloseOmikuji, onCloseEma, onSaveProfile, onCloseProfile, onCloseBottle, onCollectBottle,
}: LoveIslandModalStackProps) {
  const bottle = bottleIndex === null ? null : LOVE_BOTTLE_QUOTES[bottleIndex];
  return <>
    {selectedNpc && <LoveNpcDialog
      npc={selectedNpc}
      night={night}
      love={love}
      gifts={gifts}
      playerProfile={profile}
      openerSituation={openerSituation}
      onClose={onCloseDialog}
      onMistake={onMistake}
      onCelebrate={onCelebrate}
      onOpenWardrobe={onOpenWardrobe}
      onStartLive={onStartLive}
      liveUnlocked={liveUnlocked}
    />}
    {radarOpen && <LoveNpcRadar
      night={night}
      schedule={night ? 'night' : 'day'}
      playerPosition={playerPosition}
      onTeleport={onTeleport}
      onClose={onCloseRadar}
    />}
    {omikujiOpen && <LoveOmikujiModal
      night={night}
      love={love}
      onClose={onCloseOmikuji}
      onOpenWardrobe={onOpenWardrobe}
    />}
    {emaOpen && <LoveEmaModal
      night={night}
      wishes={ema.wishes}
      kotohaWishes={ema.kotohaWishes}
      onAddWish={ema.addWish}
      onClose={onCloseEma}
    />}
    <PlayerNameCardModal
      open={profileModalOpen}
      profile={profile}
      required={!profile}
      night={night}
      onSave={onSaveProfile}
      onClose={onCloseProfile}
    />
    {bottle && <LoveBottleCard
      bottle={bottle}
      index={bottleIndex ?? 0}
      collected={love.state.collectedBottleIds.includes(bottle.id)}
      onClose={onCloseBottle}
      onCollect={() => onCollectBottle(bottle.id)}
    />}
  </>;
}
