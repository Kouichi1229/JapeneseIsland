'use client';

import { SHIRAKAWA_ZONES } from '../../../data/shirakawa/zones';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { shirakawaBusStop } from '../../../data/shirakawa/busRoute';
import type { ShirakawaCopy } from '../../../data/shirakawa/ui';

/** 接駁巴士面板：選一個下車分區，一走進雪夜巴士站就能轉場。 */
export default function ShirakawaBusPanel({
  copy,
  zoneId,
  onDepart,
  onClose,
}: {
  copy: ShirakawaCopy;
  zoneId: ShirakawaZoneId;
  onDepart: (destination: ShirakawaZoneId) => void;
  onClose: () => void;
}) {
  return <div className="shirakawa-bus-panel" role="dialog" aria-modal="true" aria-label={copy.busPanelTitle}>
    <div className="shirakawa-bus-panel-body">
      <h2>{copy.busPanelTitle}</h2>
      <p>{copy.busPanelHint}</p>
      <ul>
        {SHIRAKAWA_ZONES.filter((zone) => zone.id !== zoneId).map((zone) => {
          const stop = shirakawaBusStop(zone.id);
          return <li key={zone.id}>
            <button type="button" onClick={() => onDepart(zone.id)}>
              <span className="shirakawa-bus-stop-index">{zone.order}</span>
              <span className="shirakawa-bus-stop-name">
                <strong lang="ja" className="font-jp">{stop.nameJa}</strong>
                <small>{copy.zones[zone.id].title}</small>
              </span>
              <span className="shirakawa-bus-stop-go">{copy.busDepart}</span>
            </button>
          </li>;
        })}
      </ul>
      <button type="button" className="shirakawa-secondary" onClick={onClose}>{copy.close}</button>
    </div>
  </div>;
}
