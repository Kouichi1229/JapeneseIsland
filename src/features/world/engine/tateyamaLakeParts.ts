/**
 * 立山黑部・室堂平（御庫裏池火山湖）的純幾何片段。
 *
 * 原本插在平地上的兩座白三角錐，改成島嶼後方環繞的立山連峰（雄山・大汝山）：
 * 深灰岩壁配白色殘雪稜線。御庫裏池是深邃寶藍色漸層火口湖（外圈淺藍、
 * 內圈深靛藍），湖畔圍繞火山安山岩塊，鋪設木棧道環湖步道與木製觀景平台，
 * 岩石旁點綴白色小雷鳥與低矮高山偃松。本檔禁止引入 three／React／瀏覽器 API。
 */
import { MIKURIGAIKE as LAKE } from '../../../data/world/tateyamaLayout';
import { geo, mat, mergeParts, part, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { districtGroundParts } from './districtStructureParts';

const UNIT_BOX = geo.box(1, 1, 1);
const UNIT_CYLINDER = geo.cylinder(1, 1, 1, 8);
const UNIT_CONE = geo.cone(1, 1, 6);
const UNIT_SPHERE = geo.sphere(1, 8, 6);

/** 立山連峰：深灰岩壁 + 白色殘雪稜線。 */
function tateyamaPeaks(): PartGroup[] {
  const rock: PartPose[] = [];
  const rockDark: PartPose[] = [];
  const snowCaps: PartPose[] = [];
  const snowRidges: PartPose[] = [];
  for (const [index, peak] of LAKE.peaks.entries()) {
    const pose = {
      position: [peak.x, peak.height / 2, peak.z] as PartVec3,
      scale: [peak.radius, peak.height, peak.radius] as PartVec3,
    };
    if (index % 2 === 0) rock.push(pose);
    else rockDark.push(pose);
    // 山頂殘雪：小一號的雪錐套在岩峰頂端。
    snowCaps.push({
      position: [peak.x, peak.height * 0.79, peak.z] as PartVec3,
      scale: [peak.radius * 0.56, peak.height * 0.44, peak.radius * 0.56] as PartVec3,
    });
    // 稜線殘雪：沿山腰斜插的細長雪溝，營造岩壁與殘雪交錯的紋理。
    for (const [offset, tilt] of [[-0.34, 0.34], [0.3, -0.28]] as const) {
      snowRidges.push({
        position: [peak.x + peak.radius * offset, peak.height * 0.42, peak.z + peak.radius * 0.62] as PartVec3,
        rotation: [0.16, 0, tilt] as PartVec3,
        scale: [peak.radius * 0.16, peak.height * 0.42, 0.03] as PartVec3,
      });
    }
  }
  return [
    part(UNIT_CONE, mat(LAKE.peakRockColor, { roughness: 0.98, flatShading: true }), rock, { castShadow: true }),
    part(UNIT_CONE, mat(LAKE.peakRockDarkColor, { roughness: 0.98, flatShading: true }), rockDark, { castShadow: true }),
    part(UNIT_CONE, mat(LAKE.snowColor, { roughness: 0.95, flatShading: true }), snowCaps),
    part(UNIT_BOX, mat(LAKE.snowShadeColor, { roughness: 0.96 }), snowRidges),
  ];
}

/** 御庫裏池：外圈淺藍、內圈深靛藍的漸層火口湖。 */
function craterLake(): PartGroup[] {
  return [
    part(geo.circle(LAKE.lakeRadius, 24), mat(LAKE.lakeShallowColor, { roughness: 0.22, metalness: 0.18 }), {
      position: [0, LAKE.lakeY, 0] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }, { receiveShadow: true }),
    part(geo.circle(LAKE.lakeMidRadius, 22), mat(LAKE.lakeMidColor, { roughness: 0.2, metalness: 0.2 }), {
      position: [0, LAKE.lakeY + 0.012, 0] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
    part(geo.circle(LAKE.lakeDeepRadius, 20), mat(LAKE.lakeDeepColor, { roughness: 0.18, metalness: 0.22 }), {
      position: [0, LAKE.lakeY + 0.024, 0] as PartVec3,
      rotation: [-Math.PI / 2, 0, 0] as PartVec3,
    }),
  ];
}

/** 湖畔火山安山岩塊。 */
function lakesideBoulders(): PartGroup[] {
  const dark: PartPose[] = [];
  const light: PartPose[] = [];
  for (const [index, boulder] of LAKE.boulders.entries()) {
    const pose: PartPose = {
      position: [Math.cos(boulder.angle) * boulder.radius, boulder.size * 0.6, Math.sin(boulder.angle) * boulder.radius] as PartVec3,
      rotation: [0, boulder.angle, 0] as PartVec3,
      scale: boulder.size / 0.15,
    };
    if (index % 2 === 0) dark.push(pose);
    else light.push(pose);
  }
  return [
    part(geo.dodecahedron(0.15, 0), mat(LAKE.rockColor, { roughness: 0.98, flatShading: true }), dark, { receiveShadow: true }),
    part(geo.dodecahedron(0.15, 0), mat(LAKE.rockColorAlt, { roughness: 0.98, flatShading: true }), light, { receiveShadow: true }),
  ];
}

/** 環湖木棧道與木製觀景平台。 */
function boardwalkRing(): PartGroup[] {
  const walk = LAKE.boardwalk;
  const planks: PartPose[] = [];
  const posts: PartPose[] = [];
  for (let index = 0; index < walk.planks; index += 1) {
    const angle = (index / walk.planks) * Math.PI * 2;
    planks.push({
      position: [Math.cos(angle) * walk.radius, walk.height * 0.5 + 0.06, Math.sin(angle) * walk.radius] as PartVec3,
      rotation: [0, -angle, 0] as PartVec3,
      scale: [walk.plankWidth, 0.06, walk.plankDepth] as PartVec3,
    });
    // 每塊木板底下都有一根木樁，木棧道不懸空。
    posts.push({
      position: [Math.cos(angle) * walk.radius, 0.04, Math.sin(angle) * walk.radius] as PartVec3,
      scale: [0.05, 0.08, 0.05] as PartVec3,
    });
  }
  const platform = LAKE.platform;
  const deck: PartPose = {
    position: [platform.x, platform.height / 2, platform.z] as PartVec3,
    scale: [platform.width, platform.height, platform.depth] as PartVec3,
  };
  const rails: PartPose[] = [
    { position: [platform.x, platform.height + platform.railHeight, platform.z + platform.depth / 2] as PartVec3, scale: [platform.width, 0.025, 0.025] as PartVec3 },
    { position: [platform.x, platform.height + platform.railHeight, platform.z - platform.depth / 2] as PartVec3, scale: [platform.width, 0.025, 0.025] as PartVec3 },
    { position: [platform.x + platform.width / 2, platform.height + platform.railHeight, platform.z] as PartVec3, scale: [0.025, 0.025, platform.depth] as PartVec3 },
  ];
  const railPosts: PartPose[] = [-1, 1].flatMap((sideX) => [-1, 1].map((sideZ) => ({
    position: [platform.x + sideX * platform.width / 2, platform.height + platform.railHeight / 2, platform.z + sideZ * platform.depth / 2] as PartVec3,
    scale: [0.035, platform.railHeight, 0.035] as PartVec3,
  })));
  return [
    part(UNIT_BOX, mat(walk.color, { roughness: 0.94, flatShading: true }), planks, { receiveShadow: true }),
    part(UNIT_BOX, mat(walk.postColor, { roughness: 0.92 }), posts),
    part(UNIT_BOX, mat(walk.colorLight, { roughness: 0.94, flatShading: true }), deck, { receiveShadow: true }),
    part(UNIT_BOX, mat(walk.color, { roughness: 0.92 }), rails),
    part(UNIT_BOX, mat(walk.postColor, { roughness: 0.92 }), railPosts),
  ];
}

/** 白色小雷鳥與低矮高山偃松。 */
function alpineWildlife(): PartGroup[] {
  const bodies: PartPose[] = [];
  const heads: PartPose[] = [];
  const beaks: PartPose[] = [];
  for (const bird of LAKE.ptarmigans) {
    bodies.push({
      position: [bird.x, 0.075 * bird.scale, bird.z] as PartVec3,
      rotation: [0, bird.yaw, 0] as PartVec3,
      scale: [0.075 * bird.scale, 0.065 * bird.scale, 0.1 * bird.scale] as PartVec3,
    });
    heads.push({
      position: [bird.x + Math.sin(bird.yaw) * 0.085 * bird.scale, 0.14 * bird.scale, bird.z + Math.cos(bird.yaw) * 0.085 * bird.scale] as PartVec3,
      scale: 0.042 * bird.scale,
    });
    beaks.push({
      position: [bird.x + Math.sin(bird.yaw) * 0.125 * bird.scale, 0.138 * bird.scale, bird.z + Math.cos(bird.yaw) * 0.125 * bird.scale] as PartVec3,
      rotation: [Math.PI / 2, bird.yaw, 0] as PartVec3,
      scale: [0.016 * bird.scale, 0.04 * bird.scale, 0.016 * bird.scale] as PartVec3,
    });
  }
  const pineDark: PartPose[] = [];
  const pineLight: PartPose[] = [];
  for (const pine of LAKE.creepingPines) {
    pineDark.push({
      position: [pine.x, 0.14 * pine.scale, pine.z] as PartVec3,
      scale: [0.3 * pine.scale, 0.13 * pine.scale, 0.3 * pine.scale] as PartVec3,
    });
    pineLight.push({
      position: [pine.x + 0.16 * pine.scale, 0.11 * pine.scale, pine.z - 0.1 * pine.scale] as PartVec3,
      scale: [0.17 * pine.scale, 0.08 * pine.scale, 0.17 * pine.scale] as PartVec3,
    });
  }
  return [
    part(UNIT_SPHERE, mat(LAKE.ptarmiganBodyColor, { roughness: 0.9 }), bodies, { castShadow: true }),
    part(UNIT_SPHERE, mat(LAKE.ptarmiganBodyColor, { roughness: 0.9 }), heads),
    part(UNIT_CONE, mat(LAKE.ptarmiganBeakColor, { roughness: 0.8 }), beaks),
    part(UNIT_SPHERE, mat(LAKE.creepingPineColor, { roughness: 0.94 }), pineDark, { receiveShadow: true }),
    part(UNIT_SPHERE, mat(LAKE.creepingPineLightColor, { roughness: 0.94 }), pineLight),
  ];
}

export function mikurigaikeParts(): PartGroup[] {
  return mergeParts(
    districtGroundParts({ radius: 2.5, tone: '#E2E9EC' }),
    tateyamaPeaks(),
    craterLake(),
    lakesideBoulders(),
    boardwalkRing(),
    alpineWildlife(),
    // 湖畔一盞低矮石燈（夜間點亮）。
    part(UNIT_CYLINDER, mat(LAKE.rockColorAlt, { roughness: 0.97, flatShading: true }), [
      { position: [-1.62, 0.12, 1.1] as PartVec3, scale: [0.12, 0.24, 0.12] as PartVec3 },
    ]),
  );
}
