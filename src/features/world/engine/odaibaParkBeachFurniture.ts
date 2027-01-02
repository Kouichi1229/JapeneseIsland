/**
 * 分區③：金色沙灘上的「木框躺椅＋海灘傘」（純幾何，禁 three／React）。
 *
 * 舊版的藍色躺椅只有「椅墊＋斜靠背」兩片扁盒，沒有椅腳、沒有木框，
 * 看起來就是兩片浮在半空的巧克力板。這裡改成完整落地的度假躺椅：
 * ① 四支深暖木椅腳，每一支都從自己的沙面往下深嵌 `legSink`（`minY <= groundY - 0.02`）；
 * ② 實心木框底座撐在四支椅腳上（椅腳頂端咬進木框）；
 * ③ 藍色椅墊緊貼木框頂面（底面與木框頂面完全重合，零縫隙）；
 * ④ 斜靠背的下緣與椅墊後緣「物理鉸接」：鉸點落在椅墊頂面、往內咬 2cm，
 *    後傾 34°，靠背與椅墊之間沒有任何懸空斷面。
 *
 * 座標與尺寸全部讀 `data/world/odaibaParkCoastLayout`，沙面高度一律查
 * `getOdaibaParkTerrainHeight`，元件內不得硬寫數字。
 */
import {
  ODAIBA_PARK_BEACH_SPOTS,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_LOUNGER as L,
} from '../../../data/world/odaibaParkLayout';
import { geo, mat, part, type PartGroup, type PartVec3 } from './districtParts';
import { one } from './odaibaParkKit';
import { getOdaibaParkTerrainHeight } from './odaibaParkTerrain';

const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 8);

export type LoungerLeg = { x: number; z: number; bottomY: number; topY: number; groundY: number };

export type LoungerPose = {
  x: number;
  z: number;
  /** 躺椅中心的地面（沙面）高度。 */
  groundY: number;
  /** 木框頂面高度（椅墊坐在這一層）。 */
  frameTopY: number;
  legs: LoungerLeg[];
  /** 椅墊：中心高度與前後緣。 */
  cushion: { centerY: number; bottomY: number; rearZ: number; frontZ: number };
  /** 斜靠背：鉸點、中心、長度與後傾角。 */
  backrest: { hingeY: number; hingeZ: number; centerY: number; centerZ: number; length: number; tilt: number };
  /** 海灘傘：插進沙面的立柱底部與傘面高度。 */
  parasol: { x: number; z: number; baseY: number; canopyY: number };
};

/**
 * 一張躺椅的完整落地骨架。
 *
 * 椅腳一律各自量自己的沙面高度，因此傾斜的沙面上四支腳都真的踩進沙裡，
 * 不會出現「內陸側兩支腳浮空」的巧克力板。
 */
export function odaibaParkLoungerPose(x: number, z: number): LoungerPose {
  const groundY = getOdaibaParkTerrainHeight(x, z);
  const frameTopY = groundY + L.deckHeight;
  const frameBottomY = frameTopY - L.frameThickness;
  const legs: LoungerLeg[] = [];
  for (const sideX of [-1, 1]) {
    for (const sideZ of [-1, 1]) {
      const legX = x + sideX * (L.frameWidth / 2 - L.legInset);
      const legZ = z + sideZ * (L.frameDepth / 2 - L.legInset);
      const legGround = getOdaibaParkTerrainHeight(legX, legZ);
      legs.push({ x: legX, z: legZ, bottomY: legGround - L.legSink, topY: frameTopY, groundY: legGround });
    }
  }
  const cushionBottomY = frameTopY;
  const cushionCenterZ = z - 0.12;
  const cushionRearZ = cushionCenterZ + L.cushionDepth / 2;
  const hingeZ = cushionRearZ - 0.02;
  const hingeY = cushionBottomY + L.cushionThickness - 0.01;
  const tilt = -L.backTilt;
  // 靠背長軸（本地 +Z）旋轉 `tilt` 後的方向：往上、往內陸。
  const direction: PartVec3 = [0, -Math.sin(tilt), Math.cos(tilt)];
  return {
    x,
    z,
    groundY,
    frameTopY,
    legs,
    cushion: {
      centerY: cushionBottomY + L.cushionThickness / 2,
      bottomY: cushionBottomY,
      rearZ: cushionRearZ,
      frontZ: cushionCenterZ - L.cushionDepth / 2,
    },
    backrest: {
      hingeY,
      hingeZ,
      centerY: hingeY + (L.backLength / 2) * direction[1],
      centerZ: hingeZ + (L.backLength / 2) * direction[2],
      length: L.backLength,
      tilt,
    },
    parasol: {
      x,
      z: z + L.parasolOffsetZ,
      baseY: getOdaibaParkTerrainHeight(x, z + L.parasolOffsetZ) - 0.12,
      canopyY: getOdaibaParkTerrainHeight(x, z + L.parasolOffsetZ) + L.parasolHeight,
    },
  };
}

/** 全場沙灘躺椅（守門測試與 3D 幾何共用同一份姿態）。 */
export function odaibaParkLoungers(): LoungerPose[] {
  return ODAIBA_PARK_BEACH_SPOTS.map(([x, z]) => odaibaParkLoungerPose(x, z));
}

/** 沙灘躺椅與海灘傘的全部幾何片段。 */
export function odaibaParkBeachFurnitureParts(): PartGroup[] {
  const loungers = odaibaParkLoungers();
  const legParts: PartVec3[] = [];
  const legScales: PartVec3[] = [];
  for (const lounger of loungers) {
    for (const leg of lounger.legs) {
      const height = leg.topY - leg.bottomY;
      legParts.push([leg.x, leg.bottomY + height / 2, leg.z] as PartVec3);
      legScales.push([L.legRadius, height, L.legRadius] as PartVec3);
    }
  }
  const frames = loungers.map((lounger) => ({
    position: [lounger.x, lounger.frameTopY - L.frameThickness / 2, lounger.z] as PartVec3,
    scale: [L.frameWidth, L.frameThickness, L.frameDepth] as PartVec3,
  }));
  const cushions = loungers.map((lounger) => ({
    position: [lounger.x, lounger.cushion.centerY, (lounger.cushion.rearZ + lounger.cushion.frontZ) / 2] as PartVec3,
    scale: [L.cushionWidth, L.cushionThickness, L.cushionDepth] as PartVec3,
  }));
  const backs = loungers.map((lounger) => ({
    position: [lounger.x, lounger.backrest.centerY, lounger.backrest.centerZ] as PartVec3,
    rotation: [lounger.backrest.tilt, 0, 0] as PartVec3,
    scale: [L.backWidth, L.backThickness, L.backLength] as PartVec3,
  }));
  const poles = loungers.map((lounger) => {
    const height = lounger.parasol.canopyY - lounger.parasol.baseY;
    return {
      position: [lounger.parasol.x, lounger.parasol.baseY + height / 2, lounger.parasol.z] as PartVec3,
      scale: [0.05, height, 0.05] as PartVec3,
    };
  });
  return [
    // 四支深暖木椅腳：柱底各自深嵌自己的沙面。
    part(UNIT_CYLINDER, mat(C.woodDark, { roughness: 0.95, flatShading: true }), legParts.map((position, index) => ({
      position,
      scale: legScales[index],
    })), { castShadow: true }),
    // 實心木框底座。
    part(geo.box(1, 1, 1), mat(C.wood, { roughness: 0.92, flatShading: true }), frames, { castShadow: true, receiveShadow: true }),
    // 藍色椅墊：底面與木框頂面完全重合。
    part(geo.box(1, 1, 1), mat(C.sail[4], { roughness: 0.82 }), cushions, { castShadow: true }),
    // 斜靠背：下緣鉸接在椅墊後緣。
    part(geo.box(1, 1, 1), mat(C.sail[4], { roughness: 0.82 }), backs, { castShadow: true }),
    // 海灘傘：立柱插進沙面 0.12m，傘面撐在 2.05m。
    part(UNIT_CYLINDER, mat(C.woodLight, { roughness: 0.92 }), poles, { castShadow: true }),
    ...loungers.map((lounger) => one(geo.cone(L.parasolRadius, 0.42, 8), C.sail[1], [
      lounger.parasol.x,
      lounger.parasol.canopyY,
      lounger.parasol.z,
    ], { roughness: 0.85, flatShading: true }, {}, { castShadow: true })),
  ];
}
