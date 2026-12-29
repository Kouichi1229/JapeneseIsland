/**
 * 沖繩主島外圈的收邊景觀（純計算）。
 *
 * 五大觀光區集中在島心，外圈草地靠近海岸麻繩前仍留有一圈空白綠地。
 * 這裡沿半徑 21.2～21.6m 交錯配置灌木、岩石與椰子樹，
 * 並自動避開五個觀光區的活動半徑，讓綠圓盤邊緣有自然的收邊層次。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { OKINAWA_ZONE_LAYOUT } from './okinawaWorldLayout';
import { distanceToSenagaCoastBoardwalk } from './okinawaSenagaBoardwalk';

export type OkinawaRimPropKind = 'shrub' | 'rock' | 'palm';

export interface OkinawaRimProp {
  kind: OkinawaRimPropKind;
  x: number;
  z: number;
  scale: number;
  rotation: number;
}

const RIM_SLOTS = 26;
const RIM_RADIUS = 21.4;
/** 觀光區活動半徑再外擴一點，避免收邊灌木長進店家或沙灘。 */
const ZONE_CLEARANCE = 1.2;

/** 該方位是否落在任一觀光區的活動圈內。 */
export function isRimAngleInsideZone(angle: number): boolean {
  const x = Math.cos(angle) * RIM_RADIUS;
  const z = Math.sin(angle) * RIM_RADIUS;
  return OKINAWA_ZONE_LAYOUT.some((zone) => (
    Math.hypot(x - zone.center.x, z - zone.center.z) < zone.radius + ZONE_CLEARANCE
  ));
}

/** 海岸木棧道中心線 3.5m 內不留任何收邊灌木與椰子樹；岩石只要不壓在板面上即可。 */
const BOARDWALK_CLEARANCE = 3.5;
const BOARDWALK_ROCK_CLEARANCE = 1.5;

/** 外圈收邊景觀：每隔一個方位擺一組，椰子樹每三組出現一次。 */
export const OKINAWA_RIM_PROPS: readonly OkinawaRimProp[] = Array.from(
  { length: RIM_SLOTS },
  (_, index) => (index / RIM_SLOTS) * Math.PI * 2,
)
  .filter((angle) => !isRimAngleInsideZone(angle))
  .flatMap((angle, index) => {
    const kind: OkinawaRimPropKind = index % 3 === 1 ? 'palm' : index % 2 === 0 ? 'shrub' : 'rock';
    const radius = RIM_RADIUS + (index % 2 === 0 ? 0.12 : -0.1);
    const jitter = (index % 4) * 0.15;
    return [{
      kind,
      x: Math.cos(angle + jitter * 0.02) * radius,
      z: Math.sin(angle + jitter * 0.02) * radius,
      scale: kind === 'palm' ? 0.82 + (index % 3) * 0.06 : 0.75 + (index % 4) * 0.12,
      rotation: angle + Math.PI / 2,
    }];
  })
  .filter((prop) => {
    const distance = distanceToSenagaCoastBoardwalk(prop.x, prop.z);
    return prop.kind === 'rock' ? distance >= BOARDWALK_ROCK_CLEARANCE : distance >= BOARDWALK_CLEARANCE;
  });
