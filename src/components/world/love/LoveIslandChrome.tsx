'use client';

/**
 * 戀愛心動島的自由探索 HUD 與手機操作層。
 *
 * 心動劇場期間整個介面讓位給 Letterbox，只留下 3D 演出；其餘時間由這裡
 * 組合左上角資訊、虛擬搖桿、互動按鈕與橫向提示。
 */
import { GameIcon } from '../../ui/GameIcons';
import VirtualJoystick, { type JoystickVector } from '../../ui/VirtualJoystick';
import MobileActionButton from '../../ui/MobileActionButton';
import { LoveEmaIcon, LoveSitBenchIcon, LoveStandIcon } from './LoveInteractionIcons';
import OrientationHint from '../../ui/OrientationHint';
import LoveHud from './LoveHud';
import type { Island } from '../../../types';
import type { LoveHeartEventPlayMode, LoveIntimacyLevel, LoveNpcId } from '../../../features/love/types';
import type { LoveViewMode } from './LoveIslandScene';
import { useI18n } from '../../../i18n';

type LoveIslandChromeProps = {
  island: Island;
  night: boolean;
  viewMode: LoveViewMode;
  collectedBottles: number;
  notice: string;
  playerName: string;
  hidden: boolean;
  paused: boolean;
  mobile: boolean;
  contextLabel: string | null;
  onBack: () => void;
  onToggleTheme: () => void;
  onToggleView: () => void;
  onOpenRadar: () => void;
  onOpenOmikuji: () => void;
  onPlayHeartEvent: (npcId: LoveNpcId, level: LoveIntimacyLevel, mode?: LoveHeartEventPlayMode) => void;
  /** 已解鎖的 CG ID，供 HUD 的「心動相簿」徽章與相簿使用。 */
  unlockedCgIds: string[];
  /** 尚未解鎖但可重新挑戰的 CG ID。 */
  rechallengeCgIds?: string[];
  onEditProfile: () => void;
  onVirtualMove: (vector: JoystickVector) => void;
  onAction: () => void;
};

export default function LoveIslandChrome({
  island, night, viewMode, collectedBottles, notice, playerName,
  hidden, paused, mobile, contextLabel,
  onBack, onToggleTheme, onToggleView, onOpenRadar, onOpenOmikuji,
  onPlayHeartEvent, unlockedCgIds, rechallengeCgIds = [], onEditProfile, onVirtualMove, onAction,
}: LoveIslandChromeProps) {
  const { t } = useI18n();
  const contextIcon = contextLabel === t('起身離開') ? <LoveStandIcon size={17} />
    : contextLabel === t('坐下休息') ? <LoveSitBenchIcon size={17} />
      : contextLabel === t('繪馬祈願') ? <LoveEmaIcon size={17} /> : null;
  return <>
    {!hidden && <>
      <LoveHud
        island={island}
        night={night}
        viewMode={viewMode}
        collectedBottles={collectedBottles}
        notice={notice}
        playerName={playerName}
        onBack={onBack}
        onToggleTheme={onToggleTheme}
        onToggleView={onToggleView}
        onOpenRadar={onOpenRadar}
        onOpenOmikuji={onOpenOmikuji}
        onPlayHeartEvent={onPlayHeartEvent}
        unlockedCgIds={unlockedCgIds}
        rechallengeCgIds={rechallengeCgIds}
        onEditProfile={onEditProfile}
      />
      <p className="walk-hint"><GameIcon name="list" size={12} /> {t('WASD／方向鍵移動・拖曳鏡頭・點擊 NPC 對話・神社搖鈴抽籤・點擊戀愛公告欄開啟瞬移雷達')}</p>
    </>}
    {mobile && !paused && <VirtualJoystick
      onChange={onVirtualMove}
      label={t('戀愛心動島虛擬搖桿：拖曳移動角色')}
    />}
    {mobile && !paused && <MobileActionButton label={contextLabel} icon={contextIcon} onClick={onAction} />}
    {!paused && <OrientationHint className="orientation-hint-walk" />}
  </>;
}
