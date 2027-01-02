/**
 * 分區⑤：台場公園（第三台場跡）的遺跡細節（純幾何，禁 three／React）。
 *
 * ① 砲眼胸牆：三門青銅古砲前方的石砌矮牆，牆心正對砲口（玩家從高台看過去就是砲眼）；
 * ② 火藥庫前的石砌前庭與門檻石：半地下拱門前的踏面，史跡不會浮在草皮上。
 *
 * 石垣分層與壓頂石已移到 `odaibaParkFortShellParts`（連續平順的斜坡梯形護岸），
 * 這裡只留下真正需要獨立量體的石砌細節。
 */
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_RELICS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT_BATTERY as BATTERY } from '../../../data/world/odaibaParkFortLayout';
import { geo, type PartGroup, type PartVec3 } from './districtParts';
import { many, one } from './odaibaParkKit';
import { odaibaParkFortBattery } from './odaibaParkFortPlan';

const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;

/** ① 砲眼胸牆：每門古砲前方一道石砌矮牆，牆心開一道砲眼。 */
function cannonEmbrasureParts(): PartGroup[] {
  return odaibaParkFortBattery().flatMap((gun) => {
    const { embrasure } = gun;
    return [
      one(
        geo.box(embrasure.width, embrasure.height, embrasure.thickness),
        C.stoneDark,
        [embrasure.x, PLATEAU_Y + embrasure.height / 2, embrasure.z],
        { roughness: 0.98, flatShading: true },
        { rotation: [0, gun.yaw, 0] },
        { castShadow: true, receiveShadow: true },
      ),
      one(
        geo.box(BATTERY.embrasure.width * 0.34, 0.24, 0.16),
        C.stoneLight,
        [embrasure.x, PLATEAU_Y + embrasure.height + 0.02, embrasure.z],
        { roughness: 0.97 },
        { rotation: [0, gun.yaw, 0] },
      ),
    ];
  });
}

/** 分區⑤的遺跡細節片段（火藥庫的前庭與門檻石已整合進 `odaibaParkFortMagazineParts`）。 */
export function odaibaParkFortDetailParts(): PartGroup[] {
  return [...cannonEmbrasureParts()];
}
