/**
 * 好古園池泉庭園的點景片段（純幾何）：弧形切石橋、竹製添水（鹿威し）、
 * 石水鉢（蹲踞）、六角笠石燈籠與修剪圓潤的低矮杜鵑花叢。
 *
 * 全部貼地、零懸空，並與茶室、築地塀、池水保持排他淨距（見 `kokoTeaHouseAudit`）。
 * 為了壓低 draw call，所有點景共用四份單位幾何（方盒／圓柱／圓錐／球），
 * 尺寸一律用逐實例縮放表示。本檔禁止引入 three／React／瀏覽器 API。
 */
import { KOKO_GARDEN_DETAILS, KOKO_GARDEN_POND } from '../../../data/world/himejiLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';

const POND = KOKO_GARDEN_POND;
const DETAIL = KOKO_GARDEN_DETAILS;

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 6);
const UNIT_CONE = geo.cone(1, 1, 6);
const UNIT_SPHERE = geo.sphere(1, 8, 6);

/** 弧形切石橋：九段切石沿正弦弧線排成拱形，兩端各壓一座貼地橋墩。 */
export function stoneArchBridgeParts(): PartGroup[] {
  const bridge = POND.stoneArchBridge;
  const segments = bridge.segments;
  const segmentDepth = (bridge.halfLength * 2) / segments;
  const deckSegments: PartPose[] = [];
  const kerbs: PartPose[] = [];
  const cos = Math.cos(bridge.yaw);
  const sin = Math.sin(bridge.yaw);
  for (let index = 0; index < segments; index += 1) {
    const t = (index + 0.5) / segments;
    const along = -bridge.halfLength + bridge.halfLength * 2 * t;
    const x = bridge.x + sin * along;
    const z = bridge.z + cos * along;
    const y = 0.06 + Math.sin(t * Math.PI) * bridge.riseY;
    // 弧線切線角：+Z 端往上升，切石段之間彼此重疊 0.03 不留縫。
    const slope = (bridge.riseY * Math.PI * Math.cos(t * Math.PI)) / (bridge.halfLength * 2);
    deckSegments.push({
      position: [x, y, z] as PartVec3,
      rotation: [-Math.atan(slope), bridge.yaw, 0] as PartVec3,
      scale: [bridge.halfWidth * 2, bridge.deckThickness, segmentDepth + 0.03] as PartVec3,
      color: index % 2 === 0 ? bridge.deckColor : bridge.deckColorAlt,
    });
    for (const side of [-1, 1]) {
      kerbs.push({
        position: [x + cos * side * bridge.halfWidth, y + 0.06, z - sin * side * bridge.halfWidth] as PartVec3,
        rotation: [-Math.atan(slope), bridge.yaw, 0] as PartVec3,
        scale: [0.09, 0.16, segmentDepth + 0.03] as PartVec3,
      });
    }
  }
  const piers = [-1, 1].map((side) => ({
    position: [bridge.x + sin * side * (bridge.halfLength + 0.12), 0.06, bridge.z + cos * side * (bridge.halfLength + 0.12)] as PartVec3,
    rotation: [0, bridge.yaw, 0] as PartVec3,
    scale: [bridge.halfWidth * 2 + 0.12, 0.12, 0.24] as PartVec3,
  }));
  return mergeParts(
    part(UNIT_BOX, mat(bridge.deckColor, { roughness: 0.95, flatShading: true }), deckSegments, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(bridge.kerbColor, { roughness: 0.96, flatShading: true }), kerbs),
    part(UNIT_BOX, mat(bridge.pierColor, { roughness: 0.96, flatShading: true }), piers),
  );
}

/** 竹製添水（鹿威し）：兩根竹支柱撐起蹺蹺板竹筒，筒尾敲在庭石上。 */
export function shishiOdoshiParts(): PartGroup[] {
  const shishi = DETAIL.shishiOdoshi;
  const yaw = shishi.yaw;
  const rotate = [0, yaw, 0] as PartVec3;
  const dark: PartPose[] = [-1, 1].map((side) => ({
    position: [shishi.x + side * shishi.supportSpan * Math.cos(yaw), shishi.supportHeight / 2, shishi.z - side * shishi.supportSpan * Math.sin(yaw)] as PartVec3,
    rotation: rotate,
    scale: [shishi.supportRadius, shishi.supportHeight, shishi.supportRadius] as PartVec3,
  }));
  // 橫軸與引水竹管：把兩根竹支柱串起來，也把後方水源接到竹筒上方。
  dark.push(
    {
      position: [shishi.x, shishi.supportHeight, shishi.z] as PartVec3,
      rotation: [0, yaw, Math.PI / 2] as PartVec3,
      scale: [0.02, shishi.supportSpan * 2 + 0.08, 0.02] as PartVec3,
    },
    {
      position: [shishi.x - Math.sin(yaw) * 0.28, shishi.spoutHeight / 2, shishi.z - Math.cos(yaw) * 0.28] as PartVec3,
      rotation: rotate,
      scale: [0.028, shishi.spoutHeight, 0.028] as PartVec3,
    },
  );
  const light: PartPose[] = [
    // 蹺蹺板竹筒：斜插在橫軸上，筒尾朝敲石。
    {
      position: [shishi.x + Math.sin(yaw) * 0.06, shishi.supportHeight + 0.02, shishi.z + Math.cos(yaw) * 0.06] as PartVec3,
      rotation: [Math.PI / 2 - shishi.tubeTilt, yaw, 0] as PartVec3,
      scale: [shishi.tubeRadius, shishi.tubeLength, shishi.tubeRadius] as PartVec3,
    },
    {
      position: [shishi.x - Math.sin(yaw) * 0.14, shishi.spoutHeight - 0.02, shishi.z - Math.cos(yaw) * 0.14] as PartVec3,
      rotation: [Math.PI / 2, yaw, 0] as PartVec3,
      scale: [0.024, 0.3, 0.024] as PartVec3,
    },
  ];
  return mergeParts(
    part(UNIT_CYLINDER, mat(shishi.colorDark, { roughness: 0.92, flatShading: true }), dark, { castShadow: true }),
    part(UNIT_CYLINDER, mat(shishi.color, { roughness: 0.88, flatShading: true }), light, { castShadow: true }),
    // 筒口流出的細水線。
    part(UNIT_CYLINDER, mat('#BFE8EF', { roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.8 }), {
      position: [shishi.x + Math.sin(yaw) * 0.3, shishi.supportHeight - 0.06, shishi.z + Math.cos(yaw) * 0.3] as PartVec3,
      scale: [0.008, 0.22, 0.008] as PartVec3,
    }),
    // 敲石：竹筒落下時敲擊的庭石。
    part(geo.dodecahedron(shishi.strikeRadius, 0), mat('#8D887E', { roughness: 0.98, flatShading: true }), {
      position: [shishi.x + Math.sin(yaw) * 0.34, shishi.strikeHeight / 2, shishi.z + Math.cos(yaw) * 0.34] as PartVec3,
      rotation: [0, yaw, 0] as PartVec3,
    }, { receiveShadow: true }),
  );
}

/** 石水鉢（蹲踞）：圓石盆、水面、竹柄水杓與三顆踏石。 */
export function waterBasinParts(): PartGroup[] {
  const basin = DETAIL.waterBasin;
  const stones = [0.4, 1.9, 3.6].map((angle) => ({
    position: [basin.x + Math.cos(angle) * (basin.radius + 0.16), 0.05, basin.z + Math.sin(angle) * (basin.radius + 0.16)] as PartVec3,
    rotation: [0, angle, 0] as PartVec3,
    scale: 0.9 + (angle % 1) * 0.2,
  }));
  return mergeParts(
    part(UNIT_CYLINDER, mat(basin.color, { roughness: 0.97, flatShading: true }), {
      position: [basin.x, basin.height / 2, basin.z] as PartVec3,
      scale: [basin.radius, basin.height, basin.radius * 1.12] as PartVec3,
    }, { castShadow: true, receiveShadow: true }),
    part(geo.torus(basin.radius * 0.96, 0.022, 4, 12), mat(basin.colorDark, { roughness: 0.96, flatShading: true }), {
      position: [basin.x, basin.height, basin.z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.circle(basin.radius * 0.82, 12), mat(basin.waterColor, { roughness: 0.16, metalness: 0.2 }), {
      position: [basin.x, basin.height - 0.015, basin.z] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.dodecahedron(0.11, 0), mat(basin.colorDark, { roughness: 0.98, flatShading: true }), stones),
    // 竹柄水杓：柄與杓身共用同一份圓柱幾何。
    part(UNIT_CYLINDER, mat(basin.ladleColor, { roughness: 0.9 }), [
      {
        position: [basin.x, basin.height + 0.05, basin.z] as PartVec3,
        rotation: [0, 0.5, Math.PI / 2] as PartVec3,
        scale: [0.012, 0.28, 0.012] as PartVec3,
      },
      {
        position: [basin.x + 0.13, basin.height + 0.05, basin.z + 0.07] as PartVec3,
        scale: [0.045, 0.05, 0.045] as PartVec3,
      },
    ]),
  );
}

/** 六角笠石燈籠：基座、竿、中台、六角火袋、六角笠與宝珠。 */
export function hexLanternParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  const lantern = DETAIL.hexLantern;
  const scale = lantern.scale;
  const pose = (y: number, radius: number, height: number): PartPose => ({
    position: [lantern.x, y * scale, lantern.z] as PartVec3,
    scale: [radius * scale, height * scale, radius * scale] as PartVec3,
  });
  return mergeParts(
    part(UNIT_CYLINDER, mat(lantern.colorDark, { roughness: 0.98, flatShading: true }), [
      pose(0.05, 0.13, 0.1),
      pose(0.62, 0.12, 0.2),
    ], { receiveShadow: true, castShadow: true }),
    part(UNIT_CYLINDER, mat(lantern.color, { roughness: 0.98, flatShading: true }), [
      pose(0.28, 0.055, 0.36),
      pose(0.49, 0.115, 0.06),
    ]),
    part(UNIT_CYLINDER, mat(lantern.lightColor, {
      roughness: 0.9,
      emissive: night ? '#FFB765' : '#000000',
      emissiveIntensity: night ? 0.9 : 0,
    }), pose(0.62, 0.085, 0.19)),
    part(UNIT_CONE, mat(lantern.color, { roughness: 0.98, flatShading: true }), pose(0.8, 0.26, 0.16), { castShadow: true }),
    part(UNIT_SPHERE, mat(lantern.colorDark, { roughness: 0.96, flatShading: true }), pose(0.9, 0.05, 0.05)),
  );
}

/** 修剪圓潤的低矮杜鵑花叢：扁球堆疊，沒有尖刺多面體。 */
export function azaleaBushParts(): PartGroup[] {
  const lobes: PartPose[] = [];
  const lobesDark: PartPose[] = [];
  const flowers: PartPose[] = [];
  for (const [index, bush] of DETAIL.azaleas.entries()) {
    const scale = bush.scale;
    lobes.push({
      position: [bush.x, 0.13 * scale, bush.z] as PartVec3,
      scale: [0.24 * scale, 0.132 * scale, 0.24 * scale] as PartVec3,
    });
    for (const [offset, angle] of [[0.16, 0.6], [0.15, 2.5]] as const) {
      const x = bush.x + Math.cos(angle + index) * offset * scale;
      const z = bush.z + Math.sin(angle + index) * offset * scale;
      lobesDark.push({
        position: [x, 0.1 * scale, z] as PartVec3,
        scale: [0.137 * scale, 0.076 * scale, 0.137 * scale] as PartVec3,
      });
      flowers.push({
        position: [x + 0.06 * scale, 0.17 * scale, z + 0.04 * scale] as PartVec3,
        scale: 0.041 * scale,
      });
    }
    flowers.push({
      position: [bush.x - 0.1 * scale, 0.19 * scale, bush.z + 0.08 * scale] as PartVec3,
      scale: 0.045 * scale,
    });
  }
  return mergeParts(
    part(UNIT_SPHERE, mat(DETAIL.azaleaLeafColor, { roughness: 0.94 }), lobes, { receiveShadow: true }),
    part(UNIT_SPHERE, mat(DETAIL.azaleaLeafDarkColor, { roughness: 0.94 }), lobesDark),
    part(UNIT_SPHERE, mat(DETAIL.azaleaFlowerColor, { roughness: 0.9 }), flowers),
  );
}
