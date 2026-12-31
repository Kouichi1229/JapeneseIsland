'use client';

import type { ShirakawaCopy } from '../../../data/shirakawa/ui';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { SHIRAKAWA_ZONES } from '../../../data/shirakawa/zones';
import type { ShirakawaCameraView } from '../../../features/shirakawa/engine/shirakawaSceneMaps';
import { GameIcon } from '../../ui/GameIcons';
import ShirakawaMenu from './ShirakawaMenu';

/** 白川鄉雪夜實境體驗的 HUD：分區進度、主線站點、接駁巴士入口與分區專屬操作。 */
export default function ShirakawaHud({
  copy,
  zoneId,
  view,
  interior,
  illuminated,
  station,
  stationTotal,
  onOpenBus,
  onToggleView,
  onToggleIllumination,
  onExitInterior,
}: {
  copy: ShirakawaCopy;
  zoneId: ShirakawaZoneId;
  view: ShirakawaCameraView;
  interior: boolean;
  illuminated: boolean;
  station: number;
  stationTotal: number;
  onOpenBus: () => void;
  onToggleView: () => void;
  onToggleIllumination: () => void;
  onExitInterior: () => void;
}) {
  const zone = SHIRAKAWA_ZONES.find((entry) => entry.id === zoneId) ?? SHIRAKAWA_ZONES[0];
  const zoneCopy = copy.zones[zoneId];
  const hasAlt = Boolean(zone.altCamera);
  const stationLabel = copy.npcStationProgress
    .replace('{current}', String(station))
    .replace('{total}', String(stationTotal));

  return <>
    <header className="shirakawa-header">
      <div className="shirakawa-header-left">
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
          {copy.zoneProgress.replace('{current}', String(zone.order)).replace('{total}', String(SHIRAKAWA_ZONES.length))}
        </div>
        <ShirakawaMenu copy={copy} />
      </div>
    </header>

    {interior ? <section className="shirakawa-interior-card" aria-label={copy.interiorTitle}>
      <p className="shirakawa-eyebrow"><GameIcon name="flame" size={13} /> {copy.interiorTitle}</p>
      <p>{copy.interiorHint}</p>
      <p className="shirakawa-hint"><GameIcon name="sparkle" size={12} /> {copy.interiorExitHint}</p>
      <p className="shirakawa-hint"><GameIcon name="snow" size={12} /> {copy.npcHint}</p>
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
      <div className="shirakawa-actions">
        <button type="button" className="shirakawa-primary" onClick={onOpenBus}>
          <GameIcon name="ticket" size={15} /> {copy.busButton}
        </button>
        {hasAlt && <button type="button" className="shirakawa-secondary" onClick={onToggleView}>
          <GameIcon name="hiker" size={14} /> {view === 'alt' ? copy.observatoryDown : copy.observatoryUp}
        </button>}
        {zoneId === 'deai_bridge' && <button type="button" className="shirakawa-secondary" onClick={onToggleIllumination}>
          <GameIcon name="lantern" size={14} /> {illuminated ? copy.illuminationOff : copy.illuminationOn}
        </button>}
      </div>
      {zoneId === 'deai_bridge' && <p className="shirakawa-hint">{copy.illuminationHint}</p>}
    </section>}
  </>;
}
