"use client";

import { SHRINE_STATIONS, type ShrineStationId } from "@/data/culture/shrineRituals";

export interface ShrineApproachProps {
  currentStation: ShrineStationId;
  completedStations: ShrineStationId[];
  /** 參拜禮儀（二拜二拍手一拜）是否已完成；未完成時社務所顯示上鎖。 */
  ritualCompleted: boolean;
  onSelect: (station: ShrineStationId) => void;
}

const STATION_ICONS: Record<ShrineStationId, string> = {
  torii: "⛩️",
  temizuya: "⛲",
  haiden: "🏯",
  shamusho: "🖋️",
};

/**
 * 參道動線的 2D 導覽：入口大鳥居 → 手水舍 → 拜殿 → 社務所。
 *
 * 上方是「大鳥居 → 林蔭參道（成對燈籠）→ 拜殿」的視覺縮影，
 * 下方是可點擊的站點清單；手機為單欄排版時，這份清單就是 3D 場景的替代操作入口。
 * 社務所需要完成參拜禮儀才會開門，避免玩家跳過互動直接收藏御朱印。
 */
export default function ShrineApproach({
  currentStation,
  completedStations,
  ritualCompleted,
  onSelect,
}: ShrineApproachProps) {
  return <nav className="shrine-approach" aria-label="參道動線">
    <p className="shrine-approach-title">⛩️ 參道動線</p>

    <div className="shrine-approach-strip" aria-hidden="true">
      <span className="shrine-strip-torii">⛩️</span>
      <span className="shrine-strip-lane">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="shrine-strip-hall">🏯</span>
    </div>

    <ol>
      {SHRINE_STATIONS.map((station) => {
        const done = completedStations.includes(station.id);
        const current = station.id === currentStation;
        const locked = station.id === "shamusho" && !ritualCompleted;
        return <li key={station.id}>
          <button
            type="button"
            className={`shrine-approach-step ${done ? "is-done" : ""} ${current ? "is-current" : ""} ${locked ? "is-locked" : ""}`}
            aria-current={current ? "step" : undefined}
            aria-disabled={locked ? true : undefined}
            onClick={() => onSelect(station.id)}
          >
            <span className="shrine-approach-index">{done ? "✓" : locked ? "🔒" : station.order}</span>
            <span className="shrine-approach-body">
              <strong>
                <span aria-hidden="true">{STATION_ICONS[station.id]}</span>
                <span lang="ja" className="font-jp">{station.nameJa}</span>
                <small>{station.nameZh}</small>
              </strong>
              <span>{locked ? "完成參拜禮儀後，社務所才會蓋章頒發御朱印。" : station.cueZh}</span>
            </span>
          </button>
        </li>;
      })}
    </ol>
    <p className="shrine-approach-note">實際神社配置與規範依現場公告為準。</p>
  </nav>;
}
