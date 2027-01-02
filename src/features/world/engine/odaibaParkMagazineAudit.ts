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
  magazinePoint,
  odaibaParkMagazineArchRings,
  odaibaParkMagazineDoorPlanks,
  odaibaParkMagazineDoorRings,
  odaibaParkMagazineFacadeBlocks,
  odaibaParkMagazineFrame,
  odaibaParkMagazineVents,
} from './odaibaParkMagazinePlan';
import {
  magazineBoxBounds,
  magazineMoundBox,
  odaibaParkMagazineCoping,
  odaibaParkMagazineMound,
  odaibaParkMagazinePortalBlocks,
  odaibaParkMagazineSignSpot,
} from './odaibaParkMagazineMound';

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
  // ⑤ 覆土土丘：一顆實心圓潤的壓扁半橢球體（不是三片綠色紙板屏風）。
  const mound = odaibaParkMagazineMound();
  const moundBounds = magazineBoxBounds(magazineMoundBox());
  if (Math.min(...mound.radii) < 0.8) problems.push(`覆土土丘太薄（最小半軸 ${Math.min(...mound.radii).toFixed(2)}m，會變成紙板屏風）`);
  if (mound.topY < frame.bodyTop + 0.05) problems.push('覆土土丘沒有蓋住立面頂端（建築會露出上半截）');
  if (mound.baseY > PLATEAU_Y - 0.5) problems.push('覆土土丘沒有往下沉進砲台高台（下方會懸空）');
  if (mound.frontW - frame.frontW < -1e-9) problems.push('覆土土丘的球面突到石砌拱門牆前面（會蓋住拱門入口）');
  if (mound.backW < frame.halfD + 1) problems.push('覆土土丘沒有往建築後方收成完整草坡');
  if (mound.radii[0] < frame.halfW) problems.push('覆土土丘比石砌立面還窄（兩側露出牆體斷面）');
  // 土丘是圓的：沿橢圓周取樣 24 個點驗證足跡（不能拿外接矩形的四角誤判）。
  for (let step = 0; step < 24; step += 1) {
    const angle = (step / 24) * Math.PI * 2;
    const [x, z] = magazinePoint(
      Math.cos(angle) * mound.radii[0],
      MAG.mound.centerW + Math.sin(angle) * mound.radii[2],
    );
    if (odaibaParkHexRadius(x, z) > ODAIBA_PARK_FORT.terraceRadius - 0.25) {
      problems.push('覆土土丘溢出石垣頂面');
      break;
    }
  }
  if (moundBounds.maxY < mound.topY - 1e-9) problems.push('覆土土丘的包圍盒沒有蓋住丘頂');
  // 石砌拱門正面牆必須是實心量體（左右門垛＋過樑），而且接得上後方土丘。
  const portal = odaibaParkMagazinePortalBlocks();
  if (portal.length !== 3) problems.push(`石砌拱門正面牆不是「兩道門垛＋過樑」（實際 ${portal.length} 塊）`);
  for (const block of portal) {
    if (block.size[2] < MAG.facade.portalDepth - 1e-9) problems.push(`${block.id} 的進深不足（又變成一片薄石皮）`);
    if (block.w - block.size[2] / 2 > mound.frontW + 1e-9) problems.push(`${block.id} 與後方土丘之間留了一道縫`);
  }
  const spot = odaibaParkMagazineSignSpot();
  if (!spot) problems.push('火薬庫跡的解說牌找不到無遮擋的落點');
  return problems;
}
