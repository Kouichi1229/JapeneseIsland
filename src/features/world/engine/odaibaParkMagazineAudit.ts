/**
 * 火薬庫跡（弾薬庫跡）石砌建築的幾何稽核（純數學，禁 three／React）。
 *
 * 稽核項目全部是「可量測的不變量」：立面砌石、砌縫寬度、雙層拱圈內凹、
 * 木門板內凹、鐵件門環、石製通風口、壓頂石、覆土斜坡包覆與解說牌淨距。
 * 幾何推算在 `odaibaParkMagazinePlan`，3D 片段在 `odaibaParkFortMagazineParts`。
 */
import { ODAIBA_PARK_FORT } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_MAGAZINE as MAG } from '../../../data/world/odaibaParkFortLayout';
import { odaibaParkHexRadius } from './odaibaParkTerrain';
import {
  PLATEAU_Y,
  magazineBoxBounds,
  odaibaParkMagazineArchRings,
  odaibaParkMagazineBoxes,
  odaibaParkMagazineCoping,
  odaibaParkMagazineDoorPlanks,
  odaibaParkMagazineDoorRings,
  odaibaParkMagazineFacadeBlocks,
  odaibaParkMagazineFrame,
  odaibaParkMagazineMound,
  odaibaParkMagazineSignSpot,
  odaibaParkMagazineVents,
} from './odaibaParkMagazinePlan';

/**
 * 火藥庫稽核（守門測試要求空陣列）：
 * ① 立面砌石逐層砌滿、砌縫 ≥1cm（不是一整片貼皮）；
 * ② 雙層拱圈：外圈在前、內圈退後，門洞淨寬＝內圈直徑；
 * ③ 木門板收在門洞內、鐵件門環貼在門板外側；
 * ④ 石製通風口在拱圈上方、壓頂石在最上層；
 * ⑤ 覆土斜坡左右與後方各一道、全部從地面起坡並高過屋簷（只有正面露出立面）；
 * ⑥ 解說牌站在正面入口旁、離任何量體 ≥0.8m。
 */
export function odaibaParkMagazineAudit(): string[] {
  const problems: string[] = [];
  const frame = odaibaParkMagazineFrame();
  const blocks = odaibaParkMagazineFacadeBlocks();
  if (blocks.length < 12) problems.push(`立面砌石只有 ${blocks.length} 塊（不是石砌立面）`);
  for (const block of blocks) {
    if (block.size[0] < 0.1 || block.size[1] < 0.1) problems.push(`${block.id} 的砌石太小`);
    if (MAG.facade.joint < 0.01) problems.push('砌縫寬度不足 1cm（砌石會黏成一整片）');
  }
  const rings = odaibaParkMagazineArchRings();
  const [outer, inner] = rings;
  if (outer.w >= inner.w) problems.push('雙層拱圈沒有內凹（內圈必須退後）');
  if (Math.abs(inner.radius * 2 - MAG.door.width - 0.04) > 0.2) problems.push('門洞淨寬與木門板尺寸不搭');
  const planks = odaibaParkMagazineDoorPlanks();
  for (const plank of planks) {
    if (Math.abs(plank.u) + plank.size[0] / 2 > frame.openingHalf + 1e-9) problems.push('木門板凸出拱圈門洞');
    if (plank.w <= frame.frontW + MAG.arch.recess) problems.push('木門板沒有內凹進門洞（貼在立面外側）');
    if (PLATEAU_Y + plank.size[1] > frame.openingTop + 0.02) problems.push('木門板高過拱圈起拱點');
  }
  for (const ring of odaibaParkMagazineDoorRings()) {
    if (ring.y < PLATEAU_Y + 0.3 || ring.y > PLATEAU_Y + MAG.door.height) problems.push('鐵件門環沒有裝在門板上');
  }
  for (const vent of odaibaParkMagazineVents()) {
    if (vent.y - vent.size[1] / 2 <= frame.openingTop) problems.push('石製通風口壓在拱圈上');
    if (vent.y + vent.size[1] / 2 >= frame.bodyTop) problems.push('石製通風口高過立面');
  }
  const coping = odaibaParkMagazineCoping();
  if (coping.y - coping.size[1] / 2 < frame.bodyTop - 1e-9) problems.push('屋簷壓頂石沒有壓在立面頂端');
  const mound = odaibaParkMagazineMound();
  if (mound.length !== 3) problems.push(`覆土斜坡不是兩側＋後方各一道（實際 ${mound.length} 道）`);
  const bodyBounds = magazineBoxBounds(odaibaParkMagazineBoxes()[0]);
  for (const slope of mound) {
    const bounds = magazineBoxBounds(slope);
    if (bounds.maxY < frame.bodyTop + 0.05) problems.push(`${slope.id} 沒有蓋住立面頂端（建築會露出上半截）`);
    if (bounds.minY > PLATEAU_Y + 0.02) problems.push(`${slope.id} 沒有從地面起坡（下方會懸空）`);
    // 斜坡必須把建築的側面／背面蓋住（包圍盒要跨過對應的外牆）。
    if (slope.id === 'mound-back' && bounds.maxZ < bodyBounds.maxZ - 0.2) problems.push('後方覆土沒有蓋住後牆');
    if (slope.id.startsWith('mound-side')) {
      const covers = slope.u < 0 ? bounds.minX <= bodyBounds.minX - 0.2 : bounds.maxX >= bodyBounds.maxX + 0.2;
      if (!covers) problems.push(`${slope.id} 沒有蓋住側牆`);
    }
  }
  for (const slope of mound) {
    const bounds = magazineBoxBounds(slope);
    for (const corner of [[bounds.minX, bounds.minZ], [bounds.maxX, bounds.minZ], [bounds.minX, bounds.maxZ], [bounds.maxX, bounds.maxZ]]) {
      if (odaibaParkHexRadius(corner[0], corner[1]) > ODAIBA_PARK_FORT.terraceRadius - 0.25) {
        problems.push(`${slope.id} 的覆土斜坡溢出石垣頂面`);
      }
    }
  }
  const spot = odaibaParkMagazineSignSpot();
  if (!spot) problems.push('火薬庫跡的解說牌找不到無遮擋的落點');
  return problems;
}
