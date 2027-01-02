/**
 * 富田農場的經典荷蘭風車（純幾何片段）。
 *
 * 由下往上：石砌基座（埋進草地）→ 白牆八角塔身 → 紅瓦八角屋頂，
 * 塔身上段正面伸出一截短木軸筒，十字四葉扇葉就繞著這根木軸旋轉。
 * 塔身、木軸與扇葉軸心**全部由同一份塔身中心座標推導**（`furanoWindmillFrame`），
 * 元件不得再自己寫死輪轂高度或偏移，否則塔身與轉輪會分家浮空。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */

import { FURANO_WINDMILL } from './furanoClusters';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const SIDES = 8;
/** 八角塔身的外接圓半徑換成正面牆面（內切圓）的半徑。 */
const FRONT_FACE_RATIO = Math.cos(Math.PI / SIDES);

/**
 * 塔身框架：唯一一份座標來源。
 *
 * 所有部件（基座、塔身、腰線、屋頂、木門、暖窗、木軸筒、輪轂）與扇葉軸心都
 * 從這裡取座標；`axisDistance` 是「塔身中心軸 → 輪轂中心」的水平距離，
 * 必須小於「該高度塔身半徑 + 0.15」，扇葉才算真的長在塔身上。
 */
export function furanoWindmillFrame() {
  const windmill = FURANO_WINDMILL;
  /** 基座頂面：牆體底部與基座重疊 0.02。 */
  const baseTopY = 0.1;
  const wallTopY = baseTopY + windmill.towerHeight;
  /** 屋頂下緣向下包覆牆頂 0.12，簷口不透空。 */
  const roofBaseY = wallTopY - 0.12;
  const roofTopY = roofBaseY + windmill.roofHeight;
  /** 塔身在任意高度 y 的外接圓半徑（圓台線性收分）。 */
  const radiusAt = (y: number) => {
    const t = Math.min(1, Math.max(0, (y - baseTopY) / windmill.towerHeight));
    return windmill.baseRadius + (windmill.topRadius - windmill.baseRadius) * t;
  };
  const hubRadius = radiusAt(windmill.hubY);
  /** 正面牆面（八角形內切圓）離塔身中心軸的距離。 */
  const frontFaceZ = hubRadius * FRONT_FACE_RATIO;
  /** 輪轂中心：牆面外再突出 `hubOutset`，木軸筒因此與塔身實體相接。 */
  const hubZ = frontFaceZ + windmill.hubOutset;
  return {
    /** 塔身中心（島內本地座標）。 */
    originX: windmill.x,
    originZ: windmill.z,
    baseTopY,
    wallTopY,
    roofBaseY,
    roofTopY,
    roofEaveRadius: windmill.topRadius + windmill.roofOverhang,
    radiusAt,
    hubRadius,
    frontFaceZ,
    hubZ,
    hubY: windmill.hubY,
    /** 木軸筒長度：一端埋進牆體（`axleInset`），一端伸出牆面（`hubOutset`）。 */
    axleLength: windmill.axleInset + windmill.hubOutset,
    axleCenterZ: frontFaceZ + (windmill.hubOutset - windmill.axleInset) / 2,
    /** 塔身中心軸 → 輪轂中心的水平距離（零分離守門值）。 */
    axisDistance: hubZ,
    /** 扇葉最低點：旋轉時不得切進草地。 */
    bladeLowestY: windmill.hubY - windmill.bladeRadius,
  };
}

/** 輪轂（扇葉軸心）的島內本地座標：地標元件與測試共用這一份。 */
export function furanoWindmillHubPosition(): PartVec3 {
  const frame = furanoWindmillFrame();
  return [frame.originX, frame.hubY, frame.originZ + frame.hubZ] as PartVec3;
}

/** 塔身：石基座 → 白牆塔身 → 紅瓦屋頂 → 木門與暖窗 → 短木軸筒與輪轂。 */
export function furanoWindmillBodyParts(): PartGroup[] {
  const {
    baseRadius, topRadius, towerHeight, roofHeight, roofOverhang,
    wallColor, roofColor, trimColor, doorColor,
  } = FURANO_WINDMILL;
  const frame = furanoWindmillFrame();
  /** 塔身本地座標 → 島內座標（塔身中心是唯一基準，不再寫死 0）。 */
  const at = (localX: number, y: number, localZ: number): PartVec3 => [
    frame.originX + localX,
    y,
    frame.originZ + localZ,
  ] as PartVec3;
  return mergeParts(
    // 石砌基座：底部沉進草地 0.06，風車不會浮空。
    part(geo.cylinder(baseRadius + 0.12, baseRadius + 0.18, 0.16, SIDES), mat('#9E978A', { roughness: 0.98, flatShading: true }), {
      position: at(0, 0.02, 0),
    }, { receiveShadow: true }),
    part(geo.cylinder(topRadius, baseRadius, towerHeight, SIDES), mat(wallColor, { roughness: 0.92, flatShading: true }), {
      position: at(0, frame.baseTopY + towerHeight / 2, 0),
    }, { castShadow: true, receiveShadow: true }),
    // 塔身腰線木飾帶（三圈），讓白牆不至於一片死白。
    part(geo.cylinder(1, 1, 0.05, SIDES), mat(trimColor, { roughness: 0.94 }), [0.3, 0.62, 0.9].map((t) => ({
      position: at(0, frame.baseTopY + towerHeight * t, 0),
      scale: [topRadius + (baseRadius - topRadius) * (1 - t) + 0.02, 1, topRadius + (baseRadius - topRadius) * (1 - t) + 0.02] as PartVec3,
    }))),
    // 紅瓦八角屋頂：下緣外展包覆塔身頂端 0.12，沒有懸空縫隙。
    part(geo.cone(topRadius + roofOverhang, roofHeight, SIDES), mat(roofColor, { roughness: 0.88, flatShading: true }), {
      position: at(0, frame.roofBaseY + roofHeight / 2, 0),
    }, { castShadow: true }),
    // 木門（正面 +Z）與兩扇暖窗。
    part(geo.box(0.24, 0.42, 0.04), mat(doorColor, { roughness: 0.9 }), {
      position: at(0, 0.31, baseRadius - 0.02),
    }),
    part(geo.box(0.16, 0.2, 0.04), mat('#FFD98F', { emissive: '#FFB84D', emissiveIntensity: 0.5, roughness: 0.8 }), [
      { position: at(baseRadius * 0.62, 1.35, baseRadius * 0.6), rotation: [0, Math.PI / 4, 0] as PartVec3 },
      { position: at(-baseRadius * 0.62, 1.6, baseRadius * 0.6), rotation: [0, -Math.PI / 4, 0] as PartVec3 },
    ]),
    // 短木軸筒：一端埋進塔身正面牆體，一端伸出牆面承接扇葉輪轂。
    part(geo.cylinder(FURANO_WINDMILL.axleRadius, FURANO_WINDMILL.axleRadius, frame.axleLength, SIDES), mat(trimColor, { roughness: 0.9 }), {
      position: at(0, frame.hubY, frame.axleCenterZ),
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
    }, { castShadow: true }),
    // 輪轂圓盤：扇葉軸心的實體座，緊貼木軸筒外端。
    part(geo.cylinder(FURANO_WINDMILL.hubDiscRadius, FURANO_WINDMILL.hubDiscRadius, 0.06, 12), mat('#5A3E28', { roughness: 0.86, flatShading: true }), {
      position: at(0, frame.hubY, frame.hubZ),
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
    }, { castShadow: true }),
  );
}

/**
 * 標準十字四葉風車扇葉（相對輪轂的座標）。
 *
 * 每一片葉子都是「深木色主樑 ＋ 一側的米白帆面 ＋ 橫向木格柵」，
 * 四片以 90 度對稱分布，中央再壓一個圓軸盤。
 * 由 `FuranoWindmillRotor` 掛在輪轂座標上，繞塔身正面（+Z）軸線平穩轉動。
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
    // 中央圓軸盤：四片扇葉的交會點，對準塔身正面的輪轂。
    part(geo.cylinder(bladeWidth * 0.52, bladeWidth * 0.52, bladeThickness * 2, 10), mat(bladeTrim, { roughness: 0.9 }), {
      position: [0, 0, bladeThickness] as PartVec3,
      rotation: [Math.PI / 2, 0, 0] as PartVec3,
    }),
  );
}
