'use client';

import { useState } from 'react';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaViewCopy } from '../../../data/shirakawa/uiView';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { SHIRAKAWA_ZONES } from '../../../data/shirakawa/zones';
import { fillShirakawaTemplate } from '../../../features/shirakawa/engine/shirakawaKasetsuCopy';
import { GameIcon } from '../../ui/GameIcons';
import ShirakawaMenu from './ShirakawaMenu';
import ShirakawaStampCard from './ShirakawaStampCard';

/**
 * 白川鄉雪夜實境體驗的 HUD：左上角點燈印章卡、分區進度、旅途站點、
 * 接駁巴士入口與分區專屬操作（走上展望台、全村點燈、走出和田家）。
 *
 * 和田家的室內說明卡在手機／矮視口會收成單行迷你膠囊（≤40px），
 * 詳細說明改由「? 提示」按鈕展開，讓女將、圍爐裏與門口出口光圈完整露出。
 */
export default function ShirakawaHud({
  copy,
  viewCopy,
  english,
  zoneId,
  interior,
  illuminated,
  illuminationLocked,
  stampCount,
  stampTotal,
  stampsEarned,
  goldEarned,
  freeReview,
  pendingInterior,
  onOpenBus,
  onClimbObservatory,
  onBinocularLook,
  onToggleIllumination,
  onExitInterior,
}: {
  copy: ShirakawaCopy;
  /** 室內說明卡「? 提示」按鈕的文案（與語系表同一份）。 */
  viewCopy: ShirakawaViewCopy;
  english: boolean;
  zoneId: ShirakawaZoneId;
  interior: boolean;
  illuminated: boolean;
  /** 印章還沒集滿時，點燈只能手動預覽。 */
  illuminationLocked: boolean;
  stampCount: number;
  stampTotal: number;
  /** 已蓋章的站號（印章卡展開時顯示收集狀態）。 */
  stampsEarned: readonly number[];
  goldEarned: boolean;
  /** 六站完成後解鎖全村自由複習。 */
  freeReview: boolean;
  /** 下一個站點的村民在和田家屋內。 */
  pendingInterior: boolean;
  onOpenBus: () => void;
  /** 只有荻町城跡展望台所在的分區才顯示「走上城跡展望台」。 */
  onClimbObservatory: () => void;
  /** 展望台的雙筒望遠鏡：按下即進入賞景模式。 */
  onBinocularLook: () => void;
  onToggleIllumination: () => void;
  onExitInterior: () => void;
}) {
  const zone = SHIRAKAWA_ZONES.find((entry) => entry.id === zoneId) ?? SHIRAKAWA_ZONES[0];
  const [interiorHintsOpen, setInteriorHintsOpen] = useState(false);
  const zoneCopy = copy.zones[zoneId];
  const showsObservatory = zoneId === 'bus_observatory' && Boolean(zone.altCamera);
  const stationLabel = fillShirakawaTemplate(copy.npcStationProgress, {
    current: stampCount,
    total: stampTotal,
  });

  return <>
    <header className="shirakawa-header">
      <div className="shirakawa-header-left">
        <ShirakawaStampCard
          copy={copy}
          english={english}
          earned={stampsEarned}
          goldEarned={goldEarned}
        />
        {interior && <button type="button" className="shirakawa-exit-button" onClick={onExitInterior}>
          <span aria-hidden="true">🚪</span> {copy.exitInterior}
        </button>}
      </div>
      <div className="shirakawa-header-title">
        <p className="shirakawa-eyebrow"><GameIcon name="snow" size={12} /> {copy.eyebrow}</p>
        <h1>{copy.title}</h1>
      </div>
      <div className="shirakawa-header-right">
        <div className="shirakawa-zone-progress">
          {fillShirakawaTemplate(copy.zoneProgress, {
            current: zone.order,
            total: SHIRAKAWA_ZONES.length,
          })}
        </div>
        <ShirakawaMenu copy={copy} english={english} />
      </div>
    </header>

    {interior ? <section
      className={`shirakawa-interior-card${interiorHintsOpen ? ' is-expanded' : ''}`}
      aria-label={copy.interiorTitle}
    >
      <div className="shirakawa-interior-head">
        <p className="shirakawa-eyebrow"><GameIcon name="flame" size={13} /> {copy.interiorTitle}</p>
        <button
          type="button"
          className="shirakawa-interior-hint-toggle"
          aria-expanded={interiorHintsOpen}
          aria-label={viewCopy.interiorHintToggle}
          onClick={() => setInteriorHintsOpen((open) => !open)}
        >
          <span aria-hidden="true">?</span> {viewCopy.interiorHintToggle}
        </button>
      </div>
      <div className="shirakawa-interior-hints">
        <p>{copy.interiorHint}</p>
        <p className="shirakawa-hint"><GameIcon name="sparkle" size={12} /> {copy.interiorExitHint}</p>
        <p className="shirakawa-hint"><GameIcon name="snow" size={12} /> {copy.npcHint}</p>
      </div>
    </section> : <section className="shirakawa-zone-card">
      <div className="shirakawa-zone-heading">
        <span className="shirakawa-zone-index">{zone.order}</span>
        <div>
          <h2>{zoneCopy.title}</h2>
          <p>{zoneCopy.subtitle}</p>
        </div>
        <span className="shirakawa-station-progress">{stationLabel}</span>
      </div>
      <p className="shirakawa-hint"><GameIcon name="sparkle" size={12} /> {copy.interactionHint}</p>
      <p className="shirakawa-hint"><GameIcon name="snow" size={12} /> {copy.npcHint}</p>
      {zoneId === 'wada_village' && pendingInterior && <p className="shirakawa-hint">
        <GameIcon name="walk" size={12} /> {copy.stationIndoorHint}
      </p>}
      {zoneId === 'wada_village' && <p className="shirakawa-hint">
        <GameIcon name="torii" size={12} /> {copy.chiefChallengeHint}
      </p>}
      {freeReview && <p className="shirakawa-hint">
        <GameIcon name="check" size={12} /> {copy.freeReviewHint}
      </p>}
      <div className="shirakawa-actions">
        <button type="button" className="shirakawa-primary" onClick={onOpenBus}>
          <GameIcon name="ticket" size={15} /> {copy.busButton}
        </button>
        {showsObservatory && <button type="button" className="shirakawa-secondary" onClick={onClimbObservatory}>
          <GameIcon name="hiker" size={14} /> {copy.observatoryUp}
        </button>}
        {showsObservatory && <button type="button" className="shirakawa-secondary" onClick={onBinocularLook}>
          <GameIcon name="sparkle" size={14} /> {copy.binocularLook}
        </button>}
        {zoneId === 'deai_bridge' && <button type="button" className="shirakawa-secondary" onClick={onToggleIllumination}>
          <GameIcon name="lantern" size={14} /> {illuminated ? copy.illuminationOff : copy.illuminationOn}
        </button>}
      </div>
      {zoneId === 'deai_bridge' && <p className="shirakawa-hint">{copy.illuminationHint}</p>}
      {zoneId === 'deai_bridge' && illuminationLocked && <p className="shirakawa-hint">
        <GameIcon name="lock" size={12} /> {copy.illuminationLocked}
      </p>}
    </section>}
  </>;
}
