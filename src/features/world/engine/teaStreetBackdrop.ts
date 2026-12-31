/**
 * 金澤茶街・攝影棚街道遠景延伸（純幾何）。
 *
 * 街道盡頭不再擺一座比例失真的縮小版白橋，而是把右側町家排屋、米黃石板路、
 * 左側石砌矮河堤與復古鐵鑄街燈整組往北再延伸 24m，只當純遠景布景：
 * 玩家被空氣牆擋在河岸佈告欄前 3m，走不到布景交界，鏡頭看過去仍是一條
 * 自然的日本老街。本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  MACHIYA_ROW,
  REVETMENT,
  TEA_STREET,
  TEA_STREET_AIR_WALL_Z,
} from './teaStreetLayout';

/** 空氣牆座標由 `teaStreetLayout` 定義（佈告欄再往前 3m），這裡只轉出給場景與測試。 */
export { TEA_STREET_AIR_WALL_Z };

export const TEA_STREET_BACKDROP = {
  /** 純遠景延伸長度（公尺）：從街道盡頭往北再鋪 24m。 */
  length: 24,
  /** 延伸段起點＝主街盡頭。 */
  startZ: TEA_STREET.endZ,
  /** 延伸段終點。 */
  endZ: TEA_STREET.endZ - 24,
  /** 遠景町家棟寬，與主街町家同一個 5m 開間。 */
  unitWidth: MACHIYA_ROW.unitWidth,
  /** 山嵐霧氣從這裡開始漸濃（距延伸段終點的距離）。 */
  mistLength: 9,
  /** 遠景石板路的米黃色比主街淡一階，避免和可走動地面搶視覺。 */
  pavingY: 0.024,
  colors: {
    paving: '#d3c2a2',
    pavingGroove: '#bcac8d',
    machiyaBody: '#57413a',
    machiyaWood: '#463029',
    machiyaRoof: '#2f363c',
    machiyaShoji: '#f4d7a4',
    revetmentWall: '#7b776b',
    revetmentCap: '#989283',
    lampPost: '#2f4a3c',
    lampGlow: '#ffc46b',
    mist: '#e8eef4',
  },
} as const;

export interface TeaStreetBackdropUnit {
  /** 棟中心 z（往北遞減）。 */
  z: number;
  /** 0（最靠近主街）～1（最遠端）：遠景元件依這個比例收斂。 */
  depthRatio: number;
}

/** 遠景町家開間：從街道盡頭一路排到延伸段終點。 */
export function backdropMachiyaUnits(): TeaStreetBackdropUnit[] {
  const { startZ, endZ, unitWidth } = TEA_STREET_BACKDROP;
  const span = startZ - endZ;
  const count = Math.max(1, Math.round(span / unitWidth));
  return Array.from({ length: count }, (_, index) => {
    const centerZ = startZ - unitWidth * (index + 0.5);
    return { z: centerZ, depthRatio: Math.min(1, Math.max(0, (startZ - centerZ) / span)) };
  });
}

/** 遠景鐵鑄街燈：沿護岸每 12m 一盞，與主街 `TEA_STREET_LAMPS` 同節奏。 */
export function backdropLampZs(): number[] {
  const { startZ, endZ } = TEA_STREET_BACKDROP;
  const step = 12;
  const lamps: number[] = [];
  for (let z = startZ - 4; z > endZ + 1.5; z -= step) lamps.push(z);
  return lamps;
}

/** 遠景町家排屋的平面包圍盒（與主街同一條立面線，只往北延伸）。 */
export function backdropMachiyaBox(): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} {
  return {
    minX: MACHIYA_ROW.facadeX,
    maxX: MACHIYA_ROW.backX,
    minZ: TEA_STREET_BACKDROP.endZ - 1,
    maxZ: TEA_STREET_BACKDROP.startZ,
  };
}

/** 遠景石砌河堤的平面範圍（與主街護岸同寬、同高）。 */
export function backdropRevetmentBox(): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
  depth: number;
} {
  const { startZ, endZ } = TEA_STREET_BACKDROP;
  const minX = Math.min(REVETMENT.innerX, REVETMENT.outerX);
  const maxX = Math.max(REVETMENT.innerX, REVETMENT.outerX);
  return {
    minX,
    maxX,
    minZ: endZ,
    maxZ: startZ,
    centerX: (minX + maxX) / 2,
    centerZ: (startZ + endZ) / 2,
    depth: startZ - endZ,
  };
}

/** 山嵐霧氣濃度：靠主街端 0、延伸段終點 1（smoothstep 淡出）。 */
export function backdropMistAt(z: number): number {
  const { startZ, endZ, mistLength } = TEA_STREET_BACKDROP;
  if (z >= startZ) return 0;
  if (z <= endZ) return 1;
  const travelled = startZ - z;
  const t = Math.min(1, Math.max(0, (travelled - (startZ - endZ - mistLength)) / mistLength));
  return t * t * (3 - 2 * t);
}

/** 遠景布景是否落在主街可走動範圍之外：玩家永遠走不進布景裡。 */
export function backdropBeyondWalkArea(): boolean {
  return TEA_STREET_BACKDROP.startZ < TEA_STREET.walkMinZ
    && TEA_STREET_AIR_WALL_Z === TEA_STREET.walkMinZ;
}

/** 遠景收邊：街道盡頭與延伸段終點都要被霧氣蓋住，看不到硬邊。 */
export function backdropFadeRange(): { near: number; far: number } {
  return { near: TEA_STREET_BACKDROP.startZ - 2, far: TEA_STREET_BACKDROP.endZ - 3 };
}
