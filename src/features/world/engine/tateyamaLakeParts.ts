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

/** 鞍部連接段：兩峰之間補一座較矮的圓錐，山脊因此連續不斷。 */
function saddlePoses(): Array<{ x: number; z: number; radius: number; height: number }> {
  return LAKE.peaks.slice(1).map((peak, index) => {
    const previous = LAKE.peaks[index];
    const gap = Math.hypot(peak.x - previous.x, peak.z - previous.z);
    return {
      x: (peak.x + previous.x) / 2,
      z: (peak.z + previous.z) / 2,
      radius: gap / 2 + LAKE.saddlePad,
      height: Math.min(peak.height, previous.height) * LAKE.saddleHeightRatio,
    };
  });
}

/**
 * 立山連峰：山腳丘陵 ＋ 五座高低錯落的岩峰 ＋ 四段鞍部連接，
 * 整片山體彼此咬合成連續稜線（不是五根分離的細長三角錐）。
 * 殘雪是逐峰不同的雪頂：底緣半徑剛好等於岩壁在該高度的半徑，完全貼合山坡。
 */
function tateyamaPeaks(): PartGroup[] {
  const rock: PartPose[] = [];
  const rockDark: PartPose[] = [];
  const feet: PartPose[] = [];
  const snowCaps: PartPose[] = [];
  LAKE.peaks.forEach((peak, index) => {
    const pose = {
      position: [peak.x, peak.height / 2, peak.z] as PartVec3,
      rotation: [0, (index * 1.7) % (Math.PI * 2), 0] as PartVec3,
      scale: [peak.radius, peak.height, peak.radius] as PartVec3,
    };
    if (index % 2 === 0) rock.push(pose);
    else rockDark.push(pose);
    feet.push({
      position: [peak.x, LAKE.footHeight / 2 - 0.015, peak.z] as PartVec3,
      rotation: [0, (index * 2.399963) % (Math.PI * 2), 0] as PartVec3,
      scale: [peak.radius * LAKE.footScale, LAKE.footHeight, peak.radius * LAKE.footScale * 0.94] as PartVec3,
    });
    const snowBase = LAKE.snowlines[index % LAKE.snowlines.length];
    const snowHeight = peak.height * (1 - snowBase);
    snowCaps.push({
      // 雪頂底緣 = 岩壁在該高度的半徑，整顆雪帽貼在坡面上，不會浮在山體外。
      position: [peak.x, peak.height * snowBase + snowHeight / 2, peak.z] as PartVec3,
      scale: [peak.radius * (1 - snowBase) * 1.01, snowHeight, peak.radius * (1 - snowBase) * 1.01] as PartVec3,
    });
  });
  const saddles = saddlePoses();
  return [
    part(UNIT_CONE, mat(LAKE.peakFootColor, { roughness: 0.99, flatShading: true }), feet, { castShadow: true }),
    part(UNIT_CONE, mat(LAKE.peakRockColor, { roughness: 0.98, flatShading: true }), rock, { castShadow: true }),
    part(UNIT_CONE, mat(LAKE.peakRockDarkColor, { roughness: 0.98, flatShading: true }), rockDark, { castShadow: true }),
    // 鞍部：岩峰之間的連接段，山脊從頭到尾相連。
    part(UNIT_CONE, mat(LAKE.peakRockDarkColor, { roughness: 0.98, flatShading: true }), saddles.map((saddle, index) => ({
      position: [saddle.x, saddle.height / 2, saddle.z] as PartVec3,
      rotation: [0, 0.6 + index * 1.1, 0] as PartVec3,
      scale: [saddle.radius, saddle.height, saddle.radius * 0.96] as PartVec3,
    })), { castShadow: true }),
    part(UNIT_CONE, mat(LAKE.snowColor, { roughness: 0.95, flatShading: true }), snowCaps),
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

/** 觀景平台坐在環湖木棧道上的方位（徑向對齊島心）。 */
export function mikurigaikePlatformPose() {
  const platform = LAKE.platform;
  const radius = LAKE.boardwalk.radius;
  return {
    x: Math.cos(platform.angle) * radius,
    z: Math.sin(platform.angle) * radius,
    yaw: -platform.angle,
    width: platform.width,
    depth: platform.depth,
    height: platform.height,
    railHeight: platform.railHeight,
  };
}

/**
 * 木棧道木板的方位角：觀景平台那一段留空當平台基座，
 * 木板與平台因此零重疊，走道也不會壓在平台護欄上。
 */
export function mikurigaikePlankAngles(): number[] {
  const walk = LAKE.boardwalk;
  const platform = LAKE.platform;
  /** 平台切向半寬 ＋ 木板切向半寬換算成角度，再多留 0.04 弧度淨距。 */
  const halfWindow = (platform.depth / 2 + walk.plankDepth / 2) / walk.radius + 0.04;
  const angles: number[] = [];
  for (let index = 0; index < walk.planks; index += 1) {
    const angle = (index / walk.planks) * Math.PI * 2;
    const delta = Math.abs(Math.atan2(
      Math.sin(angle - platform.angle),
      Math.cos(angle - platform.angle),
    ));
    if (delta < halfWindow) continue;
    angles.push(angle);
  }
  return angles;
}

/**
 * 環湖木棧道與木製觀景平台。
 * 走道只鋪在外圈（內緣 1.48），湖畔安山岩塊最外只到 1.25；
 * 平台則坐在走道的缺口上，與木板、岩石都保持淨距，互不壓迫。
 */
function boardwalkRing(): PartGroup[] {
  const walk = LAKE.boardwalk;
  const angles = mikurigaikePlankAngles();
  const planks: PartPose[] = [];
  const posts: PartPose[] = [];
  for (const angle of angles) {
    const x = Math.cos(angle) * walk.radius;
    const z = Math.sin(angle) * walk.radius;
    planks.push({
      position: [x, walk.height * 0.5 + 0.06, z] as PartVec3,
      rotation: [0, -angle, 0] as PartVec3,
      scale: [walk.plankWidth, 0.06, walk.plankDepth] as PartVec3,
    });
    // 每塊木板底下都有一根木樁，木棧道不懸空。
    posts.push({ position: [x, 0.04, z] as PartVec3, scale: [0.05, 0.08, 0.05] as PartVec3 });
  }
  const platform = mikurigaikePlatformPose();
  const radialX = Math.cos(LAKE.platform.angle);
  const radialZ = Math.sin(LAKE.platform.angle);
  const tangentX = -radialZ;
  const tangentZ = radialX;
  const at = (radial: number, tangent: number, y: number, length: number): PartPose => ({
    position: [
      platform.x + radialX * radial + tangentX * tangent,
      y,
      platform.z + radialZ * radial + tangentZ * tangent,
    ] as PartVec3,
    rotation: [0, platform.yaw, 0] as PartVec3,
    scale: [length, 0.03, 0.03] as PartVec3,
  });
  const deckTop = platform.height;
  const railY = deckTop + platform.railHeight;
  const rails: PartPose[] = [
    // 外側（背湖）扶手與兩側扶手；靠木棧道的一側留空當出入口。
    at(platform.width / 2, 0, railY, 0.03),
    at(0, platform.depth / 2, railY, 0.03),
    at(0, -platform.depth / 2, railY, 0.03),
  ].map((pose, index) => ({
    ...pose,
    scale: index === 0
      ? [0.03, 0.03, platform.depth] as PartVec3
      : [platform.width, 0.03, 0.03] as PartVec3,
  }));
  const railPosts: PartPose[] = [
    at(platform.width / 2, platform.depth / 2, deckTop + platform.railHeight / 2, 0.035),
    at(platform.width / 2, -platform.depth / 2, deckTop + platform.railHeight / 2, 0.035),
    at(0, platform.depth / 2, deckTop + platform.railHeight / 2, 0.035),
    at(0, -platform.depth / 2, deckTop + platform.railHeight / 2, 0.035),
  ].map((pose) => ({ ...pose, scale: [0.035, platform.railHeight, 0.035] as PartVec3 }));
  return [
    part(UNIT_BOX, mat(walk.color, { roughness: 0.94, flatShading: true }), planks, { receiveShadow: true }),
    part(UNIT_BOX, mat(walk.postColor, { roughness: 0.92 }), posts),
    part(UNIT_BOX, mat(walk.colorLight, { roughness: 0.94, flatShading: true }), {
      position: [platform.x, platform.height / 2, platform.z] as PartVec3,
      rotation: [0, platform.yaw, 0] as PartVec3,
      scale: [platform.width, platform.height, platform.depth] as PartVec3,
    }, { receiveShadow: true }),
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
