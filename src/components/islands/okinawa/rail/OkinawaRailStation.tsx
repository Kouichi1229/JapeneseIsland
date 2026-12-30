'use client';

import { Billboard } from '../zones/okinawaBillboard';
import { OKINAWA_MATS as M } from '../zones/okinawaPalette';
import type { OkinawaRailStation } from '../../../../data/okinawa/railStations';
import {
  OKINAWA_RAIL_BEAM_THICKNESS,
  OKINAWA_RAIL_BEAM_WIDTH,
  OKINAWA_RAIL_CANOPY_ROOF_RISE,
  OKINAWA_RAIL_CANOPY_SOFFIT_RISE,
  OKINAWA_RAIL_PLATFORM_Y,
  OKINAWA_RAIL_STATION_BASE_SINK,
  OKINAWA_RAIL_STATION_BASE_TOP_Y,
  OKINAWA_RAIL_STATION_SLAB_THICKNESS,
  OKINAWA_RAIL_STAIR_DEPTH,
  OKINAWA_RAIL_STAIR_RISE,
  OKINAWA_RAIL_STAIR_RUN,
  OKINAWA_RAIL_STAIR_STEPS,
} from '../../../../features/okinawa/engine/okinawaYuiRailLayout';
import {
  railStationCanopyPostVs,
  railStationFixtureLocal,
  railStationFrame,
  railStationSignU,
  railStationSignWidth,
} from '../../../../features/okinawa/engine/okinawaYuiRailPlatform';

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
  // 站名牌直接鎖在月台雨棚外緣：`signGateU` 只拿來決定靠哪一側，
  // 夾回月台長度內，不再把人行道中央立一支重複的「牧志駅」紅牌。
  const canopySignU = railStationSignU(station);
  // 雨棚立柱移到站名牌左右兩端外側，牌面文字完整露出、不被柱子遮住。
  const canopyV = railStationCanopyPostVs(station);
  const signWidth = railStationSignWidth(station);
  const baseBottomY = -OKINAWA_RAIL_STATION_BASE_SINK;
  const baseHeight = OKINAWA_RAIL_STATION_BASE_TOP_Y - baseBottomY;

  return <group position={[frame.x, 0, frame.z]} rotation={[0, frame.heading, 0]}>

    {/* 月台基座與踏面：基座頂面比踏面板底面低 4cm，兩塊量體不共面而閃爍 */}
    <mesh position={[mx(centerV), (OKINAWA_RAIL_STATION_BASE_TOP_Y + baseBottomY) / 2, 0]} material={M.stone} castShadow receiveShadow>
      <boxGeometry args={[station.platformWidth - 0.1, baseHeight, station.platformLength]} />
    </mesh>
    <mesh position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y - OKINAWA_RAIL_STATION_SLAB_THICKNESS / 2, 0]} material={M.stoneLight} castShadow receiveShadow>
      <boxGeometry args={[station.platformWidth + 0.12, OKINAWA_RAIL_STATION_SLAB_THICKNESS, station.platformLength + 0.12]} />
    </mesh>
    {/* 月台邊緣警示線（靠列車一側） */}
    <mesh position={[mx(station.platformInset + 0.14), OKINAWA_RAIL_PLATFORM_Y + 0.012, 0]} material={M.clothYellow}>
      <boxGeometry args={[0.16, 0.02, station.platformLength]} />
    </mesh>

    {/* 登車階梯：8 階實心階梯＋兩側護欄，只能從階梯走上月台 */}
    {/* 階梯底座：一整塊混凝土矮台沉進鋪面，階梯不會與地面切出灰白破面 */}
    <mesh
      position={[mx(centerV), 0.02, railU]}
      material={M.stone}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[station.stairWidth + 0.18, 0.12, OKINAWA_RAIL_STAIR_RUN + 0.24]} />
    </mesh>
    {steps.map((step) => <mesh key={step.key} position={[mx(centerV), (step.top - 0.06) / 2, step.u]} material={M.stoneDark} castShadow receiveShadow>
      <boxGeometry args={[station.stairWidth, step.top + 0.06, OKINAWA_RAIL_STAIR_DEPTH + 0.02]} />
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
    {/* 雨棚：四根立柱＋紅瓦屋頂，立柱落在月台走道外側，屋頂只覆蓋月台側 */}
    {[-1, 1].map((uSide) => canopyV.map((v) => <mesh
      key={`canopy-post-${uSide}-${v.toFixed(2)}`}
      position={[mx(v), (OKINAWA_RAIL_PLATFORM_Y + 1.9) / 2, uSide * (halfLength - 0.16)]}
      material={M.metal}
      castShadow
    >
      <boxGeometry args={[0.08, OKINAWA_RAIL_PLATFORM_Y + 1.9, 0.08]} />
    </mesh>))}
    <mesh position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y + OKINAWA_RAIL_CANOPY_ROOF_RISE, 0]} material={M.roof} castShadow>
      <boxGeometry args={[station.platformWidth + 0.7, 0.1, station.platformLength + 0.5]} />
    </mesh>
    <mesh position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y + OKINAWA_RAIL_CANOPY_SOFFIT_RISE, 0]} material={M.white}>
      <boxGeometry args={[station.platformWidth + 0.5, 0.05, station.platformLength + 0.3]} />
    </mesh>
    {/* 唯一一塊站名牌：平貼雨棚前端，簡潔標示「那覇空港駅／牧志駅／首里駅」 */}
    <Billboard
      text={station.nameJa}
      color="#d93829"
      width={signWidth}
      height={0.4}
      position={[mx(centerV), OKINAWA_RAIL_PLATFORM_Y + 1.62, canopySignU]}
      rotation={signYaw}
      fontSize={46}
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
