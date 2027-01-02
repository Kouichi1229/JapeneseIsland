/**
 * 立山黑部・黑部水壩（觀光放水）的純幾何片段。
 *
 * 壩體不再是直角灰牆與懸空薄板，而是沿圓弧排成的重力式拱壩：
 * 下層厚、上層薄，壩頂有帶欄杆的壩頂步道與兩座白色展望台小屋。
 * 中央兩座洩洪閘門斜射出白色泡沫水柱，落進壩下深藍綠水潭，
 * 水霧上方再疊一道半透明七彩弧形彩虹光帶與白色浪花圈。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { KUROBE_DAM as DAM } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 8);
const UNIT_SPHERE = geo.sphere(1, 8, 6);

/** 弧形壩體上某一角度（弧度）的位置與切線朝向。 */
export function damPointAt(angle: number, radiusOffset = 0) {
  const radius = DAM.arcRadius + radiusOffset;
  return {
    x: Math.sin(angle) * radius,
    z: DAM.centerZ - Math.cos(angle) * radius,
    yaw: -angle,
  };
}

/** 壩體：下層厚實、上層收薄的弧形重力式拱壩，壩頂步道與欄杆。 */
function damBody(): PartGroup[] {
  const step = (DAM.arcHalfAngle * 2) / DAM.segments;
  const segmentLength = DAM.arcRadius * step + 0.03;
  const lowerHeight = DAM.height * 0.52;
  const lower: PartPose[] = [];
  const upper: PartPose[] = [];
  const crest: PartPose[] = [];
  const railPosts: PartPose[] = [];
  const railBars: PartPose[] = [];
  for (let index = 0; index < DAM.segments; index += 1) {
    const angle = -DAM.arcHalfAngle + step * (index + 0.5);
    const point = damPointAt(angle);
    lower.push({
      position: [point.x, lowerHeight / 2, point.z] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [segmentLength, lowerHeight, DAM.thickness * 1.3] as PartVec3,
    });
    upper.push({
      position: [point.x, lowerHeight + (DAM.height - lowerHeight) / 2, point.z] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [segmentLength, DAM.height - lowerHeight, DAM.thickness] as PartVec3,
    });
    crest.push({
      position: [point.x, DAM.height + 0.03, point.z] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [segmentLength + 0.02, 0.06, DAM.crestWidth] as PartVec3,
    });
    // 壩頂護欄：欄杆柱每兩段一根，扶手沿著弧線連續排開。
    if (index % 2 === 0) {
      railPosts.push({
        position: [point.x, DAM.height + 0.16, point.z + DAM.crestWidth * 0.42] as PartVec3,
        rotation: [0, point.yaw, 0] as PartVec3,
        scale: [0.03, 0.2, 0.03] as PartVec3,
      });
    }
    railBars.push({
      position: [point.x, DAM.height + 0.25, point.z + DAM.crestWidth * 0.42] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [segmentLength + 0.02, 0.026, 0.026] as PartVec3,
    });
  }
  return [
    part(UNIT_BOX, mat(DAM.concreteDark, { roughness: 0.93, flatShading: true }), lower, { castShadow: true, receiveShadow: true }),
    part(UNIT_BOX, mat(DAM.concrete, { roughness: 0.92, flatShading: true }), upper, { castShadow: true }),
    part(UNIT_BOX, mat(DAM.crestColor, { roughness: 0.9 }), crest, { receiveShadow: true }),
    part(UNIT_BOX, mat(DAM.railColor, { roughness: 0.8, metalness: 0.25 }), railPosts),
    part(UNIT_BOX, mat(DAM.railColor, { roughness: 0.8, metalness: 0.25 }), railBars),
  ];
}

/** 壩頂兩座白色展望台小屋。 */
function crestHuts(): PartGroup[] {
  const bodies: PartPose[] = [];
  const roofs: PartPose[] = [];
  const windows: PartPose[] = [];
  for (const hut of DAM.huts) {
    const point = damPointAt(hut.angle);
    bodies.push({
      position: [point.x, DAM.height + 0.06 + hut.height / 2, point.z] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [hut.width, hut.height, hut.depth] as PartVec3,
    });
    roofs.push({
      position: [point.x, DAM.height + 0.06 + hut.height + 0.03, point.z] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [hut.width * 1.14, 0.06, hut.depth * 1.14] as PartVec3,
    });
    windows.push({
      position: [point.x, DAM.height + 0.06 + hut.height * 0.58, point.z + hut.depth * 0.51] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [hut.width * 0.62, hut.height * 0.42, 0.02] as PartVec3,
    });
  }
  return [
    part(UNIT_BOX, mat(DAM.hutColor, { roughness: 0.88 }), bodies, { castShadow: true }),
    part(UNIT_BOX, mat(DAM.hutRoofColor, { roughness: 0.8, metalness: 0.2 }), roofs),
    part(UNIT_BOX, mat('#3A4750', { roughness: 0.4, metalness: 0.2 }), windows),
  ];
}

/**
 * 左右兩座洩洪閘門同時對稱放水：兩道白色泡沫水柱從閘門斜射而下，
 * 落進壩下水潭時各濺起一圈白色浪花。兩座閘門以 ±`DAM.gates` 對稱擺放，
 * 水柱長度與落點高度完全一致，不會只噴單邊。
 */
function spillway(): PartGroup[] {
  const gates: PartPose[] = [];
  const jets: PartPose[] = [];
  const foam: PartPose[] = [];
  const startY = 0.36 + DAM.gateHeight;
  const dropY = DAM.jetLength * Math.cos(DAM.jetTilt);
  const runZ = DAM.jetLength * Math.sin(DAM.jetTilt);
  for (const gateAngle of DAM.gates) {
    const point = damPointAt(gateAngle);
    const faceZ = point.z + DAM.thickness * 0.62;
    gates.push({
      position: [point.x, DAM.gateHeight / 2 + 0.36, faceZ] as PartVec3,
      rotation: [0, point.yaw, 0] as PartVec3,
      scale: [DAM.gateWidth, DAM.gateHeight, 0.06] as PartVec3,
    });
    // 水柱：從閘門口斜射而下（先往 +Z 再落進水潭），柱底剛好貼在水面上。
    jets.push({
      position: [point.x, startY - dropY / 2, faceZ + runZ / 2] as PartVec3,
      rotation: [-Math.PI / 2 - DAM.jetTilt, 0, 0] as PartVec3,
      scale: [DAM.jetRadius, DAM.jetLength, DAM.jetRadius] as PartVec3,
    });
    foam.push({
      position: [point.x, DAM.poolWaterY - 0.005, faceZ + runZ] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
      scale: 1,
    });
  }
  return [
    part(UNIT_BOX, mat(DAM.gateColor, { roughness: 0.6, metalness: 0.35 }), gates),
    part(UNIT_CYLINDER, mat(DAM.jetColor, {
      roughness: 0.25,
      transparent: true,
      opacity: 0.92,
      emissive: '#CFEFF7',
      emissiveIntensity: 0.25,
    }), jets),
    part(geo.torus(0.28, 0.035, 4, 16), mat(DAM.foamColor, { roughness: 0.4, transparent: true, opacity: 0.85 }), foam),
  ];
}

/** 壩下深藍綠水潭與岸緣浪花。 */
function reservoirPool(): PartGroup[] {
  return [
    part(geo.circle(DAM.poolRadius, 20), mat(DAM.poolDeepColor, { roughness: 0.3, metalness: 0.15 }), {
      position: [0, DAM.poolWaterY - 0.012, DAM.poolZ] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.circle(DAM.poolRadius * 0.82, 20), mat(DAM.poolColor, { roughness: 0.2, metalness: 0.2 }), {
      position: [0, DAM.poolWaterY, DAM.poolZ] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.torus(DAM.poolRadius * 0.98, 0.035, 4, 24), mat(DAM.poolRimColor, { roughness: 0.5, transparent: true, opacity: 0.8 }), {
      position: [0, DAM.poolWaterY + 0.006, DAM.poolZ] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
  ];
}

/**
 * 半透明七彩彩虹：上半圓拱（`arc = Math.PI`），不是 360 度的呼拉圈。
 *
 * 圓弧平面正對觀景遊客（+Z），七道同心圓弧疊成一道拱橋；弧心高度＝
 * 水潭水面 ＋ 管徑，兩端弧腳精準停在水面上，不會穿進水底。
 */
function rainbowArc(): PartGroup[] {
  return DAM.rainbowColors.map((color, index) => part(
    geo.torusArc(DAM.rainbowRadius - index * 0.032, DAM.rainbowTube, 6, 26, DAM.rainbowArc),
    mat(color, {
      roughness: 0.4,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      toneMapped: false,
    }),
    {
      position: [0, DAM.rainbowCenterY, DAM.rainbowCenterZ] as PartVec3,
      rotation: [0, 0, 0] as PartVec3,
    },
  ));
}

export function kurobeDamParts(): PartGroup[] {
  return mergeParts(
    districtGroundParts({ radius: 2.6, tone: '#D3D5D2' }),
    reservoirPool(),
    damBody(),
    crestHuts(),
    spillway(),
    rainbowArc(),
    // 壩下岸邊的安山岩塊。
    part(geo.dodecahedron(0.13, 0), mat('#7A7873', { roughness: 0.98, flatShading: true }), [
      { position: [-1.7, 0.07, 0.9] as PartVec3, scale: 1.1 },
      { position: [1.75, 0.06, 0.75] as PartVec3, scale: 0.9 },
      { position: [1.55, 0.05, 1.6] as PartVec3, scale: 0.7 },
    ]),
    part(UNIT_SPHERE, mat('#4F6B4A', { roughness: 0.94 }), [
      // 岸邊矮灌木：球心壓到半徑高度，底緣貼著地面不懸空。
      { position: [-1.9, 0.13, 1.55] as PartVec3, scale: [0.24, 0.14, 0.24] as PartVec3 },
      { position: [1.9, 0.12, -0.35] as PartVec3, scale: [0.2, 0.12, 0.2] as PartVec3 },
    ]),
  );
}
