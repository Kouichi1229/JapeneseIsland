/**
 * 富田農場的經典荷蘭風車（純幾何片段）。
 *
 * 由下往上：石砌基座（埋進草地）→ 白牆八角塔身 → 紅瓦八角屋頂，
 * 屋頂頂端接上輪轂與四葉扇葉。塔身是靜態片段（併進地標的 InstancedMesh），
 * 扇葉另外交給 `FuranoWindmill` 元件掛在會旋轉的群組上。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

import { FURANO_WINDMILL } from './furanoClusters';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const SIDES = 8;

/** 塔身：石基座 → 白牆塔身 → 紅瓦屋頂 → 木門與暖窗 → 輪轂。 */
export function furanoWindmillBodyParts(): PartGroup[] {
  const {
    baseRadius, topRadius, towerHeight, roofHeight, roofOverhang,
    hubY, hubZ, wallColor, roofColor, trimColor, doorColor,
  } = FURANO_WINDMILL;
  return mergeParts(
    // 石砌基座：底部沉進草地 0.06，風車不會浮空。
    part(geo.cylinder(baseRadius + 0.12, baseRadius + 0.18, 0.16, SIDES), mat('#9E978A', { roughness: 0.98, flatShading: true }), {
      position: [0, 0.02, 0] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.cylinder(topRadius, baseRadius, towerHeight, SIDES), mat(wallColor, { roughness: 0.92, flatShading: true }), {
      position: [0, 0.1 + towerHeight / 2, 0] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    // 塔身腰線木飾帶（三圈），讓白牆不至於一片死白。
    part(geo.cylinder(1, 1, 0.05, SIDES), mat(trimColor, { roughness: 0.94 }), [0.3, 0.62, 0.9].map((t) => ({
      position: [0, 0.1 + towerHeight * t, 0] as PartVec3,
      scale: [topRadius + (baseRadius - topRadius) * (1 - t) + 0.02, 1, topRadius + (baseRadius - topRadius) * (1 - t) + 0.02] as PartVec3,
    }))),
    // 紅瓦八角屋頂：下緣外展包覆塔身頂端 0.12，沒有懸空縫隙。
    part(geo.cone(topRadius + roofOverhang, roofHeight, SIDES), mat(roofColor, { roughness: 0.88, flatShading: true }), {
      position: [0, 0.1 + towerHeight + roofHeight / 2 - 0.12, 0] as PartVec3,
    }, { castShadow: true }),
    // 木門（正面 +Z）與兩扇暖窗。
    part(geo.box(0.24, 0.42, 0.04), mat(doorColor, { roughness: 0.9 }), {
      position: [0, 0.31, baseRadius - 0.02] as PartVec3,
    }),
    part(geo.box(0.16, 0.2, 0.04), mat('#FFD98F', { emissive: '#FFB84D', emissiveIntensity: 0.5, roughness: 0.8 }), [
      { position: [baseRadius * 0.62, 1.35, baseRadius * 0.6] as PartVec3, rotation: [0, Math.PI / 4, 0] as PartVec3 },
      { position: [-baseRadius * 0.62, 1.6, baseRadius * 0.6] as PartVec3, rotation: [0, -Math.PI / 4, 0] as PartVec3 },
    ]),
    // 輪轂：從塔身正面伸出，扇葉繞它旋轉。
    part(geo.cylinder(0.1, 0.1, 0.22, 8), mat(trimColor, { roughness: 0.9 }), {
      position: [0, hubY, hubZ - 0.08] as PartVec3,
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.sphere(0.1, 10, 8), mat('#5A3E28', { roughness: 0.86, flatShading: true }), {
      position: [0, hubY, hubZ + 0.05] as PartVec3,
    }),
  );
}

/**
 * 標準十字四葉風車扇葉（相對輪轂的座標）。
 *
 * 每一片葉子都是「深木色主樑 ＋ 一側的米白帆面 ＋ 橫向木格柵」，
 * 四片以 90 度對稱分布，中央再壓一個圓軸盤。
 * 由 `FuranoWindmillRotor` 掛進會旋轉的群組，繞塔身正面（+Z）軸線平穩轉動。
 */
export function furanoWindmillBladeParts(): PartGroup[] {
  const { bladeRadius, bladeWidth, bladeStock, bladeThickness, bladeColor, bladeTrim, bladeRungs } = FURANO_WINDMILL;
  const sails: PartPose[] = [];
  const stocks: PartPose[] = [];
  const rungs: PartPose[] = [];
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * Math.PI) / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    /** 以「沿葉片方向 ly、垂直葉片方向 lx」描述，再繞輪轂轉到該葉的方位。 */
    const at = (lx: number, ly: number): PartVec3 => [lx * cos - ly * sin, lx * sin + ly * cos, 0] as PartVec3;
    const facing = [0, 0, angle] as PartVec3;
    // 主樑：從輪轂一路延伸到葉尖。
    stocks.push({ position: at(0, bladeRadius * 0.5), rotation: facing, scale: [bladeStock, bladeRadius, bladeThickness] as PartVec3 });
    // 帆面：貼在主樑的一側（真實風車的帆布面）。
    sails.push({
      position: at((bladeStock + bladeWidth) / 2, bladeRadius * 0.55),
      rotation: facing,
      scale: [bladeWidth, bladeRadius * 0.82, bladeThickness * 0.62] as PartVec3,
    });
    // 橫向木格柵：等距分布在帆面上。
    for (let rung = 1; rung <= bladeRungs; rung += 1) {
      const ly = bladeRadius * (0.16 + (0.72 * rung) / (bladeRungs + 1));
      rungs.push({
        position: at((bladeStock + bladeWidth) / 2, ly),
        rotation: facing,
        scale: [bladeStock + bladeWidth * 1.08, 0.028, bladeThickness * 1.1] as PartVec3,
      });
    }
    // 帆面內外緣的木框。
    rungs.push({
      position: at((bladeStock + bladeWidth) / 2, bladeRadius * 0.12),
      rotation: facing,
      scale: [bladeStock + bladeWidth * 1.08, 0.034, bladeThickness * 1.2] as PartVec3,
    });
    rungs.push({
      position: at((bladeStock + bladeWidth) / 2, bladeRadius * 0.97),
      rotation: facing,
      scale: [bladeStock + bladeWidth * 1.08, 0.034, bladeThickness * 1.2] as PartVec3,
    });
  }
  return mergeParts(
    part(geo.box(1, 1, 1), mat(bladeColor, { roughness: 0.92, flatShading: true }), sails, { castShadow: true }),
    part(geo.box(1, 1, 1), mat(bladeTrim, { roughness: 0.92 }), [...stocks, ...rungs]),
    // 中央圓軸盤：四片扇葉的交會點，對齊塔頂正面的輪轂。
    part(geo.cylinder(bladeWidth * 0.52, bladeWidth * 0.52, bladeThickness * 2, 10), mat(bladeTrim, { roughness: 0.9 }), {
      position: [0, 0, bladeThickness] as PartVec3,
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
    }),
  );
}
