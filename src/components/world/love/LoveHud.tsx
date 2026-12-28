'use client';

/**
 * 戀愛心動島的左上角 HUD：區域名稱、主人翁名片、視角／晝夜／雷達／御神籤按鈕。
 * 只負責顯示與事件上拋，狀態仍由 LoveIslandSandbox 統一管理。
 */
import { useState } from 'react';
import type { Island } from '../../../types';
import { LOVE_ZONES } from '../../../data/love/island';
import type { LoveViewMode } from './LoveIslandScene';
import type { LoveHeartEventPlayMode, LoveIntimacyLevel, LoveNpcId } from '../../../features/love/types';
import { GameIcon } from '../../ui/GameIcons';
import LoveVoiceCredit from './LoveVoiceCredit';
import LoveAlbumIcon from './LoveAlbumIcon';
import LoveCgGalleryModal from './LoveCgGalleryModal';
import { LOVE_CG_TOTAL } from '../../../data/love/loveCgs';
import { useI18n } from '../../../i18n';

type LoveHudProps = {
  island: Island;
  night: boolean;
  viewMode: LoveViewMode;
  collectedBottles: number;
  notice: string;
  playerName: string;
  onBack: () => void;
  onToggleTheme: () => void;
  onToggleView: () => void;
  onOpenRadar: () => void;
  onOpenOmikuji: () => void;
  onEditProfile: () => void;
  /** 播放心動劇場：相簿重溫（replay）或重新挑戰（challenge）。 */
  onPlayHeartEvent: (npcId: LoveNpcId, level: LoveIntimacyLevel, mode?: LoveHeartEventPlayMode) => void;
  /** 已解鎖的 CG ID，用於「心動相簿」徽章與相簿內容。 */
  unlockedCgIds: string[];
  /** 尚未解鎖但可重新挑戰的 CG ID。 */
  rechallengeCgIds?: string[];
};

export default function LoveHud({
  island, night, viewMode, collectedBottles, notice, playerName,
  onBack, onToggleTheme, onToggleView, onOpenRadar, onOpenOmikuji, onEditProfile,
  onPlayHeartEvent, unlockedCgIds, rechallengeCgIds = [],
}: LoveHudProps) {
  const { t } = useI18n();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return <>
  <div className={`walk-hud love-hud ${expanded ? 'is-expanded' : 'is-collapsed'}`}>
    <div className="love-hud-bar">
      <h2>{island.name} <small>／ ときめき恋の島</small></h2>
      <button
        type="button"
        className="love-hud-toggle"
        aria-expanded={expanded}
        aria-controls="love-hud-details"
        onClick={() => setExpanded((value) => !value)}
      >
        <GameIcon name="chevronDown" size={13} /> {expanded ? t('收合') : t('展開')}
      </button>
    </div>
    {expanded && <div id="love-hud-details" className="love-hud-details">
      <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="heart" size={14} /> ときめき恋の島・140m × 110m 環狀箱庭</p>
      <div className="love-hud-profile">
        <span className="love-hud-profile-label">{t('主人翁')}</span>
        <b>{playerName}</b>
        <button type="button" className="love-hud-profile-edit" onClick={onEditProfile}>
          {t('修改名片')}
        </button>
      </div>
      <p className="walk-progress"><GameIcon name="compass" size={13} /> {viewMode === 'god' ? t('上帝視角') : t('跟隨視角')}・{night ? t('夜海燈籠') : t('奶茶米晴日')}・{t('6 位 NPC')}・{t('漂流瓶收藏 {count}/5', { count: collectedBottles })}</p>
      <div className="love-zone-chips">
        {LOVE_ZONES.map((zone) => <span key={zone.id} className="love-zone-chip">
          <small>{t(zone.eyebrow)}</small>{t(zone.name)}
        </span>)}
      </div>
      <div className="walk-hud-actions love-hud-actions">
        <button type="button" className="walk-back-button" onClick={onBack}><GameIcon name="map" size={13} /> {t('返回群島')}</button>
        <button type="button" className="love-hud-button" onClick={onToggleTheme}><GameIcon name={night ? 'moon' : 'sun'} size={13} /> {night ? t('切回奶茶米白天') : t('切到夜海燈籠')}</button>
        <button type="button" className={`love-hud-button ${viewMode === 'god' ? 'active' : ''}`} onClick={onToggleView}><GameIcon name="camera" size={13} /> {viewMode === 'god' ? t('上帝視角') : t('跟隨視角')}</button>
        <button type="button" className="love-hud-button" onClick={onOpenRadar}><GameIcon name="pin" size={13} /> {t('NPC 位置雷達')}</button>
        <button type="button" className="love-hud-button" onClick={onOpenOmikuji}><GameIcon name="bell" size={13} /> {t('戀愛御神籤')}</button>
        <button type="button" className="love-hud-button love-hud-gallery" onClick={() => setGalleryOpen(true)}>
          <LoveAlbumIcon size={18} className="love-hud-gallery-icon" />
          {t('心動相簿')}
          <span className="love-hud-gallery-badge">{unlockedCgIds.length}/{LOVE_CG_TOTAL}</span>
        </button>
      </div>
      <LoveVoiceCredit compact />
    </div>}
    {notice && <p className="walk-npc-tip love-notice"><GameIcon name="heart" size={13} /> {notice}</p>}
  </div>
  {galleryOpen && <LoveCgGalleryModal
    unlockedIds={unlockedCgIds}
    rechallengeIds={rechallengeCgIds}
    onClose={() => setGalleryOpen(false)}
    onReplay={(npcId, level) => { setGalleryOpen(false); onPlayHeartEvent(npcId, level, 'replay'); }}
    onRechallenge={(npcId, level) => { setGalleryOpen(false); onPlayHeartEvent(npcId, level, 'challenge'); }}
  />}
  </>;
}
