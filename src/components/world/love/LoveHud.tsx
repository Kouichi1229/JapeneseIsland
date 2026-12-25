'use client';

/**
 * 戀愛心動島的左上角 HUD：區域名稱、主人翁名片、視角／晝夜／雷達／御神籤按鈕。
 * 只負責顯示與事件上拋，狀態仍由 LoveIslandSandbox 統一管理。
 */
import { useState } from 'react';
import type { Island } from '../../../types';
import { LOVE_ZONES } from '../../../data/love/island';
import type { LoveViewMode } from './LoveIslandScene';
import type { LoveIntimacyLevel, LoveNpcId } from '../../../features/love/types';
import { GameIcon } from '../../ui/GameIcons';
import LoveVoiceCredit from './LoveVoiceCredit';
import LoveDirectorPanel from './LoveDirectorPanel';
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
  /** QA 導演模式：開啟劇本重播器。 */
  onOpenDirector: () => void;
  onPlayDirector: (npcId: LoveNpcId, level: LoveIntimacyLevel) => void;
  /** 已解鎖的 CG ID，用於「🖼️ 心動相簿」徽章與相簿內容。 */
  unlockedCgIds: string[];
};

export default function LoveHud({
  island, night, viewMode, collectedBottles, notice, playerName,
  onBack, onToggleTheme, onToggleView, onOpenRadar, onOpenOmikuji, onEditProfile, onOpenDirector,
  onPlayDirector, unlockedCgIds,
}: LoveHudProps) {
  const { t } = useI18n();
  const [directorOpen, setDirectorOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  return <>
  <div className="walk-hud love-hud">
    <p className="eyebrow inline-flex items-center gap-1"><GameIcon name="heart" size={14} /> ときめき恋の島・140m × 110m 環狀箱庭</p>
    <h2>{island.name} <small>／ ときめき恋の島</small></h2>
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
      <button type="button" className="love-hud-button love-hud-director" onClick={() => { onOpenDirector(); setDirectorOpen(true); }}><GameIcon name="video" size={13} /> {t('🎬 劇本重播器')}</button>
      <button type="button" className="love-hud-button love-hud-gallery" onClick={() => setGalleryOpen(true)}>
        🖼️ {t('心動相簿')}
        <span className="love-hud-gallery-badge">{unlockedCgIds.length}/{LOVE_CG_TOTAL}</span>
      </button>
    </div>
    {notice && <p className="walk-npc-tip love-notice"><GameIcon name="heart" size={13} /> {notice}</p>}
    <LoveVoiceCredit compact />
  </div>
  {directorOpen && <LoveDirectorPanel
    onPlay={(npcId, level) => { setDirectorOpen(false); onPlayDirector(npcId, level); }}
    onClose={() => setDirectorOpen(false)}
  />}
  {galleryOpen && <LoveCgGalleryModal
    unlockedIds={unlockedCgIds}
    onClose={() => setGalleryOpen(false)}
    onReplay={(npcId, level) => { setGalleryOpen(false); onPlayDirector(npcId, level); }}
  />}
  </>;
}
