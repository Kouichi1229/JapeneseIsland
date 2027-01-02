/**
 * 遠景「芝浦／晴海天際線」的建築立面細節（純幾何推算，禁 three／React）。
 *
 * 舊版對岸高樓只是純灰無窗的方塊積木。這裡替每一棟量體補上：
 * ① 深淺錯落的玻璃帷幕窗格（三種灰藍色交替，形成直向帷幕帶）；
 * ② 夜間微光窗戶點陣（依樓層與棟號決定哪幾扇亮著，不是整片全亮）；
 * ③ 多樣化的樓頂結構：停機坪（含護欄圈）、屋頂天線（含碟盤）與階梯狀退縮塔頂。
 *
 * 窗格一律貼在**面向海灘的 +Z 立面**（`ODAIBA_PARK_SKYLINE.z + depth / 2`）外側
 * `window.inset`，與樓體外牆保持 ≥0.02 的間距，不會 Z-Fighting 閃爍。
 * 量體本身仍由 `odaibaParkRoads.skylineBlocks()` 提供，元件不寫死座標。
 */
import { ODAIBA_PARK_SURFACE } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYLINE } from '../../../data/world/odaibaParkRoads';
import { ODAIBA_PARK_SKYLINE_FACADE as FACADE } from '../../../data/world/odaibaParkBayLayout';
import type { PartPose, PartVec3 } from './districtParts';
import { skylineBlocks } from './odaibaParkRoads';

const WATER_Y = ODAIBA_PARK_SURFACE.water;

export type SkylineWindow = {
  building: number;
  shade: string;
  lit: boolean;
  pose: PartPose;
};

/** 這一棟樓的樓頂結構型別（0 停機坪、1 天線、2 階梯狀退縮塔頂）。 */
export function skylineRoofKind(index: number): 'helipad' | 'antenna' | 'setback' {
  return (['helipad', 'antenna', 'setback'] as const)[index % 3];
}

/** 窗格陣列：每一棟樓的 +Z 立面逐列逐欄排出窗片（亮／暗由棟號與行列決定）。 */
export function skylineWindows(): SkylineWindow[] {
  const blocks = skylineBlocks();
  const windows: SkylineWindow[] = [];
  const { window: spec, band } = FACADE;
  blocks.forEach((block, index) => {
    const columns = Math.max(2, Math.floor((block.width - 2.2) / spec.pitchU));
    const rows = Math.max(2, Math.floor((block.height - 3.4) / spec.pitchV));
    const faceZ = ODAIBA_PARK_SKYLINE.z + block.depth / 2 + spec.inset;
    const spanU = (columns - 1) * spec.pitchU;
    const spanV = (rows - 1) * spec.pitchV;
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        const shadeIndex = (Math.floor(row / band.rows) + column + index) % band.shades.length;
        // 夜間窗光：棟號、樓層與欄位組成穩定的點陣，約 `litRatio` 的窗亮著。
        const hash = (index * 37 + row * 11 + column * 7) % 100;
        windows.push({
          building: index,
          shade: band.shades[shadeIndex],
          lit: hash < FACADE.litRatio * 100,
          pose: {
            position: [
              block.x - spanU / 2 + column * spec.pitchU,
              block.baseY + (block.height - spanV) / 2 + row * spec.pitchV,
              faceZ,
            ] as PartVec3,
            scale: [spec.width, spec.height, spec.depth] as PartVec3,
          },
        });
      }
    }
  });
  return windows;
}

/** 樓頂結構：停機坪圓盤與護欄圈、天線桿與碟盤、階梯狀退縮塔頂。 */
export function skylineRoofs() {
  const blocks = skylineBlocks();
  const helipads: PartPose[] = [];
  const helipadRails: PartPose[] = [];
  const antennas: PartPose[] = [];
  const dishes: PartPose[] = [];
  const setbacks: PartPose[] = [];
  const roof = FACADE.roof;
  blocks.forEach((block, index) => {
    const kind = skylineRoofKind(index);
    const topY = block.topY;
    if (kind === 'helipad') {
      helipads.push({
        position: [block.x, topY + roof.helipad.thickness / 2, ODAIBA_PARK_SKYLINE.z] as PartVec3,
        scale: [roof.helipad.radius, roof.helipad.thickness, roof.helipad.radius] as PartVec3,
      });
      // 護欄圈用圓環（平躺在停機坪邊緣），不是再疊一片實心圓盤。
      helipadRails.push({
        position: [block.x, topY + roof.helipad.thickness + roof.helipad.railHeight / 2, ODAIBA_PARK_SKYLINE.z] as PartVec3,
        rotation: [Math.PI / 2, 0, 0] as PartVec3,
        scale: [roof.helipad.radius + 0.1, roof.helipad.radius + 0.1, roof.helipad.railHeight] as PartVec3,
      });
    } else if (kind === 'antenna') {
      antennas.push({
        position: [block.x, topY + roof.antenna.height / 2, ODAIBA_PARK_SKYLINE.z] as PartVec3,
        scale: [roof.antenna.radius, roof.antenna.height, roof.antenna.radius] as PartVec3,
      });
      dishes.push({
        position: [block.x, topY + roof.antenna.height * 0.62, ODAIBA_PARK_SKYLINE.z] as PartVec3,
        scale: [roof.antenna.dishRadius, 0.28, roof.antenna.dishRadius] as PartVec3,
      });
    } else {
      // 階梯狀退縮塔頂：每上一層就往內收，天際線不再是一片平屋頂。
      for (let tier = 1; tier <= roof.setback.tiers; tier += 1) {
        const shrink = Math.pow(roof.setback.shrink, tier);
        const height = roof.setback.height;
        setbacks.push({
          position: [block.x, topY + height * (tier - 0.5), ODAIBA_PARK_SKYLINE.z] as PartVec3,
          scale: [block.width * shrink, height, block.depth * shrink] as PartVec3,
        });
      }
    }
  });
  return { helipads, helipadRails, antennas, dishes, setbacks };
}

/**
 * 天際線立面稽核（守門測試要求空陣列）。
 *
 * ① 每一棟樓都有窗格（不再是一片純灰外牆），而且至少有一扇夜光窗；
 * ② 窗片貼在面向海灘的 +Z 立面外側、離牆 ≥0.02，不與樓體共面；
 * ③ 窗片全部落在樓體高度之內（不會浮在屋頂之上或沉進海裡）；
 * ④ 至少有三種樓頂結構（停機坪、天線、退縮塔頂）輪流出現在天際線上。
 */
export function odaibaParkSkylineAudit(): string[] {
  const problems: string[] = [];
  const blocks = skylineBlocks();
  const windows = skylineWindows();
  const roofs = skylineRoofs();
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const list = windows.filter((entry) => entry.building === index);
    if (list.length < 6) problems.push(`第 ${index} 棟高樓只有 ${list.length} 扇窗（立面還是純灰積木）`);
    if (!list.some((entry) => entry.lit)) problems.push(`第 ${index} 棟高樓沒有夜景窗光`);
    for (const entry of list) {
      const [x, y, z] = entry.pose.position as PartVec3;
      const faceZ = ODAIBA_PARK_SKYLINE.z + block.depth / 2;
      if (z - faceZ < 0.019) problems.push(`第 ${index} 棟高樓的窗片與牆面共面（會閃爍）`);
      if (y < block.baseY + 0.5 || y > block.topY - 0.5) problems.push(`第 ${index} 棟高樓的窗片跑出樓體高度`);
      if (Math.abs(x - block.x) > block.width / 2) problems.push(`第 ${index} 棟高樓的窗片跑出樓體寬度`);
    }
  }
  if (roofs.helipads.length < 2) problems.push('天際線缺少停機坪樓頂');
  if (roofs.antennas.length < 2 || roofs.dishes.length !== roofs.antennas.length) problems.push('天際線缺少屋頂天線');
  if (roofs.setbacks.length < 4) problems.push('天際線缺少階梯狀退縮塔頂');
  for (const pose of [...roofs.helipads, ...roofs.antennas, ...roofs.setbacks]) {
    if ((pose.position as PartVec3)[1] <= WATER_Y) problems.push('樓頂結構沉到海面以下');
  }
  return problems;
}
