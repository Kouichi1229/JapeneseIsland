/**
 * 姬路城「白鷺城」大天守的純幾何片段（低多邊形建築工藝，無貼圖）。
 *
 * 五重層疊的白漆喰城牆，每一層都配寬大外展的深煙燻黑瓦飛簷，
 * 屋簷邊緣鑲亮白灰泥飾邊（白漆喰目地），立面交錯對稱的千鳥破風，
 * 最頂層的大入母屋屋脊兩端立起一對暗金鯱鉾；
 * 左右以白漆喰渡櫓連接兩座對稱小天守，城垣外圈點綴粉白櫻花。
 * 所有量體都是「同幾何＋同材質」的實例，draw call 只有十幾組。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import { HIMEJI_CASTLE_BASE } from '../../../data/world/himejiLayout';
import {
  HIMEJI_CASTLE_SAKURA,
  HIMEJI_KEEP,
  HIMEJI_KEEP_TIERS,
  HIMEJI_KEEP_TOP,
  HIMEJI_SAKURA_COLOR,
  HIMEJI_SMALL_KEEPS,
} from '../../../data/world/himejiKeepLayout';
import { geo, mat, mergeParts, part, transformParts, type PartGroup, type PartPose, type PartVec3 } from './districtParts';
import { sakuraTreeParts } from './districtNatureParts';
import { GABLE_PRISM, gableTrianglePose, hipRoofParts } from './wafuRoofParts';

const KEEP = HIMEJI_KEEP;

/** 四角柱（4 段圓柱）旋轉 45° 後的半邊長換算：半徑 = 半邊長 × √2。 */
const SQUARE_RADIUS = Math.SQRT2;

/** 飛簷上緣到上一層牆體下緣之間的收分瓦裙高度（層距扣掉牆高與兩片飛簷）。 */
const ROOF_SKIRT_HEIGHT = KEEP.tierPitch - KEEP.wallHeight - KEEP.trimThickness - KEEP.eaveThickness;

/**
 * 單層白漆喰牆體的垂直範圍。
 *
 * 中間各層的下緣再往下埋 `wallOverlap`（躲進下一層的飛簷與收分瓦裙裡），
 * 最頂層則把上緣往上埋 `wallOverlap`（躲進大入母屋屋瓦裡）：
 * 牆體與屋瓦永遠交疊，側視不會出現懸空縫隙。
 */
function tierWallSpan(index: number): { bottom: number; top: number } {
  const base = HIMEJI_CASTLE_BASE.topY + index * KEEP.tierPitch;
  const top = base + KEEP.wallHeight;
  if (index === HIMEJI_KEEP_TIERS.length - 1) {
    return { bottom: base, top: top + KEEP.wallOverlap };
  }
  return { bottom: base - KEEP.wallOverlap, top };
}

/** 五重白漆喰牆體：每層一個收分方盒，牆面完全貼齊下一層的飛簷。 */
function keepWallParts(): PartGroup {
  const walls = HIMEJI_KEEP_TIERS.map((tier, index) => {
    const span = tierWallSpan(index);
    return {
      position: [0, (span.bottom + span.top) / 2, 0] as PartVec3,
      scale: [tier.width, span.top - span.bottom, tier.width] as PartVec3,
    };
  });
  return part(geo.box(1, 1, 1), mat(KEEP.wallColor, { roughness: 0.84, flatShading: true }), walls, { castShadow: true, receiveShadow: true });
}

/** 最底層的漆喰牆基：比上層略寬、帶一點米白，讓石垣與白牆之間有過渡。 */
function keepPodiumParts(): PartGroup {
  const width = HIMEJI_KEEP_TIERS[0].width + 0.16;
  return part(geo.box(width, 0.1, width), mat(KEEP.podiumColor, { roughness: 0.9, flatShading: true }), {
    position: [0, HIMEJI_CASTLE_BASE.topY + 0.05, 0],
  }, { castShadow: true });
}

/** 每一層的黑瓦飛簷：亮白灰泥飾邊 ＋ 深煙燻黑瓦廣簷 ＋ 收到上一層牆腳的四角錐台瓦裙。 */
function keepEaveParts(): PartGroup[] {
  const trim = HIMEJI_KEEP_TIERS.map((tier, index) => ({
    position: [0, HIMEJI_CASTLE_BASE.topY + index * KEEP.tierPitch + KEEP.wallHeight + KEEP.trimThickness / 2, 0] as PartVec3,
    scale: [tier.width + (KEEP.eaveOverhang + 0.04) * 2, KEEP.trimThickness, tier.width + (KEEP.eaveOverhang + 0.04) * 2] as PartVec3,
  }));
  const eave = HIMEJI_KEEP_TIERS.map((tier, index) => ({
    position: [0, HIMEJI_CASTLE_BASE.topY + index * KEEP.tierPitch + KEEP.wallHeight + KEEP.trimThickness + KEEP.eaveThickness / 2, 0] as PartVec3,
    scale: [tier.width + KEEP.eaveOverhang * 2, KEEP.eaveThickness, tier.width + KEEP.eaveOverhang * 2] as PartVec3,
  }));
  // 收分瓦裙：底面貼齊飛簷外緣、頂面收到上一層牆腳，兩個接面都同寬，
  // 因此飛簷與上層白牆之間是完全封閉的斜面瓦，沒有任何懸空透光的縫。
  const skirt = HIMEJI_KEEP_TIERS.slice(0, -1).map((tier, index) => {
    const next = HIMEJI_KEEP_TIERS[index + 1];
    const bottomHalf = (tier.width + KEEP.eaveOverhang * 2) / 2;
    const topHalf = next.width / 2;
    return part(
      geo.cylinder(topHalf * SQUARE_RADIUS, bottomHalf * SQUARE_RADIUS, ROOF_SKIRT_HEIGHT, 4),
      mat(KEEP.roofColor, { roughness: 0.8, flatShading: true }),
      {
        position: [
          0,
          HIMEJI_CASTLE_BASE.topY + index * KEEP.tierPitch + KEEP.wallHeight + KEEP.trimThickness + KEEP.eaveThickness + ROOF_SKIRT_HEIGHT / 2,
          0,
        ] as PartVec3,
        rotation: [0, Math.PI / 4, 0] as PartVec3,
      },
      { castShadow: true },
    );
  });
  return [
    part(geo.box(1, 1, 1), mat(KEEP.trimColor, { roughness: 0.9 }), trim),
    part(geo.box(1, 1, 1), mat(KEEP.roofColor, { roughness: 0.84, flatShading: true }), eave, { castShadow: true }),
    ...skirt,
  ];
}

/** 千鳥破風：立面交錯對稱的三角形山牆（黑瓦博風框 ＋ 白漆喰山牆面）。 */
function chidoriHafuParts(): PartGroup[] {
  const tiers = HIMEJI_KEEP_TIERS;
  const frames: PartPose[] = [];
  const walls: PartPose[] = [];
  tiers.forEach((tier, index) => {
    const gableWidth = tier.width * 0.62;
    const gableHeight = index === tiers.length - 1 ? 0.24 : 0.2;
    const baseY = HIMEJI_CASTLE_BASE.topY + index * KEEP.tierPitch + KEEP.wallHeight * 0.32;
    const face = tier.width / 2 + 0.02;
    for (const side of [-1, 1]) {
      frames.push(gableTrianglePose({
        width: gableWidth,
        height: gableHeight,
        thickness: 0.05,
        position: [0, baseY + gableHeight / 3, side * face] as PartVec3,
      }));
      walls.push(gableTrianglePose({
        width: gableWidth * 0.86,
        height: gableHeight * 0.84,
        thickness: 0.05,
        position: [0, baseY + gableHeight * 0.3, side * (face + 0.03)] as PartVec3,
      }));
    }
  });
  return [
    part(GABLE_PRISM, mat(KEEP.gableFrameColor, { roughness: 0.82, flatShading: true }), frames, { castShadow: true }),
    part(GABLE_PRISM, mat(KEEP.gableWallColor, { roughness: 0.88, flatShading: true }), walls),
  ];
}

/** 連子窓：白牆立面的深棕色細格柵窗，夜裡透出暖光。 */
function renjiWindowParts({ night }: { night: boolean }): PartGroup[] {
  const slats: PartPose[] = [];
  const glow: PartPose[] = [];
  HIMEJI_KEEP_TIERS.forEach((tier, index) => {
    const baseY = HIMEJI_CASTLE_BASE.topY + index * KEEP.tierPitch + KEEP.wallHeight * 0.42;
    const face = tier.width / 2 + 0.015;
    const spacing = tier.width / (KEEP.windowsPerTier + 1);
    for (let row = 1; row <= KEEP.windowsPerTier; row += 1) {
      const x = -tier.width / 2 + spacing * row;
      for (const side of [-1, 1]) {
        glow.push({
          position: [x, baseY + KEEP.windowHeight / 2, side * (face - 0.012)] as PartVec3,
          scale: [KEEP.windowWidth, KEEP.windowHeight, 0.01] as PartVec3,
        });
        for (let slat = 0; slat < KEEP.windowSlats; slat += 1) {
          const offset = -KEEP.windowWidth / 2 + (KEEP.windowWidth * (slat + 0.5)) / KEEP.windowSlats;
          slats.push({
            position: [x + offset, baseY + KEEP.windowHeight / 2, side * face] as PartVec3,
            scale: [0.018, KEEP.windowHeight, 0.012] as PartVec3,
          });
        }
      }
    }
  });
  return [
    part(geo.box(1, 1, 1), mat(KEEP.windowColor, { roughness: 0.92 }), slats),
    part(geo.box(1, 1, 1), mat(night ? KEEP.windowGlow : KEEP.windowColor, {
      roughness: 0.9,
      emissive: night ? '#FFB765' : '#000000',
      emissiveIntensity: night ? 0.95 : 0,
    }), glow),
  ];
}

/** 最頂層的大入母屋屋瓦 ＋ 屋脊 ＋ 一對上翹的暗金鯱鉾。 */
function keepTopParts(): PartGroup[] {
  const top = HIMEJI_KEEP_TOP;
  const tier = HIMEJI_KEEP_TIERS[HIMEJI_KEEP_TIERS.length - 1];
  const baseY = HIMEJI_CASTLE_BASE.topY + (HIMEJI_KEEP_TIERS.length - 1) * KEEP.tierPitch + KEEP.wallHeight
    + KEEP.trimThickness + KEEP.eaveThickness;
  const ridgeY = baseY + top.roofHeight + 0.06;
  const half = top.ridgeLength / 2;
  const fin = 1;
  return mergeParts(
    transformParts(hipRoofParts({
      width: top.eaveWidth,
      height: top.roofHeight,
      tileColor: KEEP.roofColor,
      eave: 0.16,
      thickness: 0.05,
    }), { position: [0, baseY, 0] }),
    part(geo.box(top.ridgeLength, top.ridgeHeight, 0.09), mat(KEEP.roofColor, { roughness: 0.8 }), {
      position: [0, ridgeY, 0],
    }, { castShadow: true }),
    // 鯱鉾：水滴形魚身朝上外翻，頭部朝屋脊內側，一對左右對稱。
    part(geo.sphere(0.075, 8, 6), mat(KEEP.shachihokoColor, { metalness: 0.34, roughness: 0.44 }), [-1, 1].map((side) => ({
      position: [side * (half - 0.04), ridgeY + 0.08 * fin, 0] as PartVec3,
      scale: [0.86, 1.28, 0.86] as PartVec3,
    })), { castShadow: true }),
    part(geo.cone(0.05, 0.22, 5), mat(KEEP.shachihokoColor, { metalness: 0.34, roughness: 0.44 }), [-1, 1].map((side) => ({
      position: [side * (half + 0.02), ridgeY + 0.21 * fin, 0] as PartVec3,
      rotation: [0, 0, side * -0.62] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(0.05, 0.05, 0.14), mat(KEEP.shachihokoDarkColor, { metalness: 0.3, roughness: 0.5 }), [-1, 1].map((side) => ({
      position: [side * (half - 0.04), ridgeY + 0.01, 0] as PartVec3,
    }))),
    // 屋脊兩端的鬼瓦收頭。
    part(geo.cone(0.055, 0.09, 4), mat(KEEP.shachihokoDarkColor, { roughness: 0.6 }), [-1, 1].map((side) => ({
      position: [side * half, ridgeY + 0.02, 0] as PartVec3,
      rotation: [0, Math.PI / 4, 0] as PartVec3,
    }))),
    // 最頂層正面的千鳥破風（大入母屋的妻飾）。
    part(GABLE_PRISM, mat(KEEP.gableFrameColor, { roughness: 0.82, flatShading: true }), [-1, 1].map((side) => gableTrianglePose({
      width: tier.width * 0.66,
      height: 0.26,
      thickness: 0.05,
      position: [0, baseY + 0.09, side * (tier.width / 2 + 0.06)] as PartVec3,
    }))),
  );
}

/** 左右連立式小天守：白漆喰渡櫓接到兩層的小天守，屋瓦都是封閉四坡。 */
function smallKeepParts(): PartGroup[] {
  const small = HIMEJI_SMALL_KEEPS;
  const baseY = HIMEJI_CASTLE_BASE.topY;
  const sides = [-1, 1];
  const corridorX = small.corridor.x;
  const tower = small.tower;
  // 上層塔身下緣再往下埋 wallOverlap（躲進下層牆頂與白灰泥飾邊裡），
  // 屋瓦再壓低 roofOverlap 蓋住牆頂，兩段牆體與屋瓦全程交疊、層間零縫隙。
  const upperBottom = baseY + tower.lowerHeight + 0.09 - KEEP.wallOverlap;
  const upperTop = baseY + tower.lowerHeight + 0.09 + tower.upperHeight;
  return mergeParts(
    part(geo.box(small.corridor.length, small.corridor.height, small.corridor.depth), mat(small.wallColor, { roughness: 0.88, flatShading: true }), sides.map((side) => ({
      position: [side * corridorX, baseY + small.corridor.height / 2, small.corridor.z] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(small.corridor.length + 0.1, 0.04, small.corridor.depth + 0.12), mat(small.roofColor, { roughness: 0.84, flatShading: true }), sides.map((side) => ({
      position: [side * corridorX, baseY + small.corridor.height + 0.02, small.corridor.z] as PartVec3,
    }))),
    part(geo.box(tower.width, tower.lowerHeight, tower.depth), mat(small.wallColor, { roughness: 0.88, flatShading: true }), sides.map((side) => ({
      position: [side * tower.x, baseY + tower.lowerHeight / 2, tower.z] as PartVec3,
    })), { castShadow: true }),
    part(geo.box(tower.width + 0.14, 0.035, tower.depth + 0.14), mat(small.trimColor, { roughness: 0.9 }), sides.map((side) => ({
      position: [side * tower.x, baseY + tower.lowerHeight + 0.018, tower.z] as PartVec3,
    }))),
    part(geo.box(tower.upperWidth, upperTop - upperBottom, tower.upperDepth), mat(small.wallColor, { roughness: 0.88, flatShading: true }), sides.map((side) => ({
      position: [side * tower.x, (upperBottom + upperTop) / 2, tower.z] as PartVec3,
    })), { castShadow: true }),
    ...sides.map((side) => transformParts(hipRoofParts({
      width: tower.upperWidth,
      height: 0.16,
      tileColor: small.roofColor,
      eave: 0.1,
    }), { position: [side * tower.x, upperTop - small.roofOverlap, tower.z] })),
  );
}

/** 城垣外圈點綴的粉白櫻花樹（護城河外的草地上，不擋橋面走道）。 */
function sakuraParts(): PartGroup[] {
  return HIMEJI_CASTLE_SAKURA.flatMap((tree) => transformParts(
    sakuraTreeParts({ color: HIMEJI_SAKURA_COLOR }),
    { position: [tree.x, 0, tree.z], scale: tree.scale },
  ));
}

/** 大天守的全部量體：漆喰牆基、五重白牆、黑瓦飛簷、千鳥破風、連子窓、鯱鉾、小天守與櫻花。 */
export function himejiCastleKeepParts({ night = false }: { night?: boolean } = {}): PartGroup[] {
  return mergeParts(
    keepPodiumParts(),
    keepWallParts(),
    keepEaveParts(),
    chidoriHafuParts(),
    renjiWindowParts({ night }),
    keepTopParts(),
    smallKeepParts(),
    sakuraParts(),
  );
}
