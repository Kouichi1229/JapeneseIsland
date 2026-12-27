'use client';

import { Billboard } from '../zones/okinawaBillboard';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import type { OkinawaRailStation } from '../../../../data/okinawa/railStations';
import {
  OKINAWA_RAIL_BEAM_THICKNESS,
  OKINAWA_RAIL_BEAM_WIDTH,
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STAIR_DEPTH,
  OKINAWA_RAIL_STAIR_RISE,
  OKINAWA_RAIL_STAIR_RUN,
  OKINAWA_RAIL_STAIR_STEPS,
} from '../../../../features/okinawa/engine/okinawaYuiRailLayout';
import { railStationFixtureLocal, railStationFrame } from '../../../../features/okinawa/engine/okinawaYuiRailPlatform';

/**
 * 一座ゆいレール高架月台：混凝土月台、紅白雨棚、售票機、站名牌與 8 階登車階梯。
 *
 * 整座車站以引擎的「停車點＋軌道切線」為本地座標系組裝：
 * 本地 `z` 沿軌道方向（`u`）、本地 `x` 往月台外側（`v`）。
 * `platformSide` 決定月台在軌道左側或右側，所有 x 座標都乘上它，
 * 因此首里站（側 -1）的 3D 階梯與引擎高度函式在同一個世界座標上完全重合。
 */
export function OkinawaRailStation({ station }: { station: OkinawaRailStation }) {
  const frame = railStationFrame(station.id);
  const mirror = station.platformSide;
  const mx = (value: number) => value * mirror;
  const centerV = station.platformInset + station.platformWidth / 2;
  const halfLength = station.platformLength / 2;
  const stairSide = station.stairEnd;
  const stairAngle = Math.atan2(OKINAWA_RAIL_PLATFORM_Y, OKINAWA_RAIL_STAIR_RUN);
  const stepU = (index: number) => stairSide * (halfLength + (index + 0.5) * OKINAWA_RAIL_STAIR_DEPTH);
  const steps = Array.from({ length: OKINAWA_RAIL_STAIR_STEPS }, (_, index) => ({
    u: stepU(index),
    top: Math.max(0.06, OKINAWA_RAIL_PLATFORM_Y - (index + 1) * OKINAWA_RAIL_STAIR_RISE),
    key: `step-${index}`,
  }));
  const railU = stairSide * (halfLength + OKINAWA_RAIL_STAIR_RUN / 2);
  const railY = OKINAWA_RAIL_PLATFORM_Y / 2 + 0.92;
  const signYaw = stairSide > 0 ? 0 : Math.PI;
  const fixture = railStationFixtureLocal(station.id);
  // 雨棚立柱移到月台可走寬度之外，玩家走在月台上不會穿過柱子。
  const canopyV = [station.platformInset - 0.18, station.platformInset + station.platformWidth + 0.18];

  return <group position={[frame.x, 0, frame.z]} rotation={[0, frame.heading, 0]}>

    {/* 月台基座與踏面：上緣與 `OKINAWA_RAIL_PLATFORM_Y` 齊平 */}
    <mesh position={[mx(centerV), (OKINAWA_RAIL_PLATFORM_Y - 0.24) / 2, 0]} material={M.stone} castShadow receiveShadow>
      <boxGeometry args={[station.platformWidth - 0.1, OKINAWA_RAIL_PLATFORM_Y - 0.24, station.platformLength]} />
    </mesh>
    <mesh position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y - 0.11, 0]} material={M.stoneLight} castShadow receiveShadow>
      <boxGeometry args={[station.platformWidth + 0.12, 0.22, station.platformLength + 0.12]} />
    </mesh>
    {/* 月台邊緣警示線（靠列車一側） */}
    <mesh position={[mx(station.platformInset + 0.14), OKINAWA_RAIL_PLATFORM_Y + 0.012, 0]} material={M.clothYellow}>
      <boxGeometry args={[0.16, 0.02, station.platformLength]} />
    </mesh>

    {/* 登車階梯：8 階實心階梯＋兩側護欄，只能從階梯走上月台 */}
    {steps.map((step) => <mesh key={step.key} position={[mx(centerV), step.top / 2, step.u]} material={M.stoneDark} castShadow receiveShadow>
      <boxGeometry args={[station.stairWidth, step.top, OKINAWA_RAIL_STAIR_DEPTH + 0.01]} />
    </mesh>)}
    {[-1, 1].map((side) => {
      const v = mx(centerV + (side * station.stairWidth) / 2);
      return <group key={`stair-rail-${side}`}>
        <mesh position={[v, railY, railU]} rotation={[stairSide * stairAngle, 0, 0]} material={M.metal} castShadow>
          <boxGeometry args={[0.07, 0.09, OKINAWA_RAIL_STAIR_RUN + 0.2]} />
        </mesh>
        {[0, 0.5, 1].map((ratio) => {
          const u = stairSide * (halfLength + ratio * OKINAWA_RAIL_STAIR_RUN);
          const top = OKINAWA_RAIL_PLATFORM_Y * (1 - ratio);
          const postHeight = Math.max(0.2, top + 0.9);
          return <mesh key={`rail-post-${side}-${ratio}`} position={[v, postHeight / 2, u]} material={M.metal}>
            <boxGeometry args={[0.06, postHeight, 0.06]} />
          </mesh>;
        })}
      </group>;
    })}
    {/* 月台出口的站名牌：兩根立柱站在階梯兩側，玩家從中間穿過，不會卡在樓梯口 */}
    {[-1, 1].map((side) => <mesh
      key={`sign-post-${side}`}
      position={[mx(centerV + side * fixture.signPostSpread), 0.95, fixture.signGateU]}
      material={M.metal}
      castShadow
    >
      <boxGeometry args={[0.09, 1.9, 0.09]} />
    </mesh>)}
    <Billboard
      text={station.nameJa}
      color="#d93829"
      width={2.1}
      height={0.46}
      position={[mx(centerV), 1.86, fixture.signGateU]}
      rotation={signYaw}
    />

    {/* 雨棚：四根立柱＋紅瓦屋頂，立柱落在月台走道外側，屋頂只覆蓋月台側 */}
    {[-1, 1].map((uSide) => canopyV.map((v) => <mesh
      key={`canopy-post-${uSide}-${v.toFixed(2)}`}
      position={[mx(v), (OKINAWA_RAIL_PLATFORM_Y + 1.9) / 2, uSide * (halfLength - 0.16)]}
      material={M.metal}
      castShadow
    >
      <boxGeometry args={[0.08, OKINAWA_RAIL_PLATFORM_Y + 1.9, 0.08]} />
    </mesh>))}
    <mesh position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y + 1.94, 0]} material={M.roof} castShadow>
      <boxGeometry args={[station.platformWidth + 0.7, 0.1, station.platformLength + 0.5]} />
    </mesh>
    <mesh position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y + 1.86, 0]} material={M.white}>
      <boxGeometry args={[station.platformWidth + 0.5, 0.05, station.platformLength + 0.3]} />
    </mesh>
    <Billboard
      text={`${station.nameJa} ${station.kana}`}
      color="#263238"
      width={Math.min(2.4, station.platformLength)}
      height={0.4}
      position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y + 1.62, stairSide * (halfLength + 0.05)]}
      rotation={signYaw}
      fontSize={44}
    />

    {/* 自動售票機：靠近階梯一端，玩家走近即可購票 */}
    <group position={[mx(fixture.ticket.v), OKINAWA_RAIL_PLATFORM_Y, fixture.ticket.u]}>
      <mesh position={[0, 0.56, 0]} material={M.white} castShadow>
        <boxGeometry args={[0.38, 1.12, 0.62]} />
      </mesh>
      <mesh position={[0, 0.92, 0.32]} material={M.glass}>
        <boxGeometry args={[0.28, 0.34, 0.03]} />
      </mesh>
      <mesh position={[0, 1.16, 0]} material={M.red} castShadow>
        <boxGeometry args={[0.42, 0.13, 0.66]} />
      </mesh>
      <mesh position={[0, 0.74, 0.32]} material={M.glow}>
        <boxGeometry args={[0.2, 0.06, 0.02]} />
      </mesh>
    </group>

    {/* 月台長椅與導盲磚：長椅貼著外側護欄，中央走道保持淨空 */}
    <mesh position={[mx(fixture.bench.v), OKINAWA_RAIL_PLATFORM_Y + 0.22, fixture.bench.u]} material={M.wood} castShadow>
      <boxGeometry args={[0.3, 0.07, 1.0]} />
    </mesh>
    <mesh position={[mx(station.platformInset + 0.55), OKINAWA_RAIL_PLATFORM_Y + 0.014, 0]} material={M.clothYellow}>
      <boxGeometry args={[0.08, 0.02, station.platformLength - 0.3]} />
    </mesh>

    {/* 軌道樑在車站段的下緣補強，月台看起來是架在橋墩上 */}
    <mesh position={[mx(-OKINAWA_RAIL_BEAM_WIDTH / 2 - 0.16), OKINAWA_RAIL_PLATFORM_Y - OKINAWA_RAIL_BEAM_THICKNESS / 2, 0]} material={M.stoneDark} castShadow>
      <boxGeometry args={[0.22, OKINAWA_RAIL_PLATFORM_Y - OKINAWA_RAIL_BEAM_THICKNESS, station.platformLength + 0.6]} />
    </mesh>
  </group>;
}
