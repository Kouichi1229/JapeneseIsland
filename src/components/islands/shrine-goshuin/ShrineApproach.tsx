"use client";

import { SHRINE_STATIONS, type ShrineStationId } from "@/data/culture/shrineRituals";

export interface ShrineApproachProps {
  currentStation: ShrineStationId;
  completedStations: ShrineStationId[];
  onSelect: (station: ShrineStationId) => void;
}

/**
 * 參道動線的 2D 導覽：入口鳥居 → 手水舍 → 拜殿 → 社務所。
 * 手機為單欄排版時，這份清單就是 3D 場景的替代操作入口（不依賴 hover）。
 */
export default function ShrineApproach({ currentStation, completedStations, onSelect }: ShrineApproachProps) {
  return <nav className="shrine-approach" aria-label="參道動線">
    <p className="shrine-approach-title">⛩️ 參道動線</p>
    <ol>
      {SHRINE_STATIONS.map((station) => {
        const done = completedStations.includes(station.id);
        const current = station.id === currentStation;
        return <li key={station.id}>
          <button
            type="button"
            className={`shrine-approach-step ${done ? "is-done" : ""} ${current ? "is-current" : ""}`}
            aria-current={current ? "step" : undefined}
            onClick={() => onSelect(station.id)}
          >
            <span className="shrine-approach-index">{done ? "✓" : station.order}</span>
            <span className="shrine-approach-body">
              <strong>{station.nameJa}<small>{station.nameZh}</small></strong>
              <span>{station.cueZh}</span>
            </span>
          </button>
        </li>;
      })}
    </ol>
    <p className="shrine-approach-note">實際神社配置與規範依現場公告為準。</p>
  </nav>;
}
