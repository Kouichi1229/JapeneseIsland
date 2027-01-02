import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import { HIMEJI_CASTLE_BASE, HIMEJI_CASTLE_CENTER } from '../../data/world/himejiLayout';
import {
  HIMEJI_CASTLE_SAKURA,
  HIMEJI_KEEP,
  HIMEJI_KEEP_TIERS,
  HIMEJI_SAKURA_COLOR,
  HIMEJI_SMALL_KEEPS,
} from '../../data/world/himejiKeepLayout';
import { poseMatrix, type PartGroup, type PartPose } from '../../features/world/engine/districtParts';
import { himejiCastleKeepParts } from '../../features/world/engine/himejiKeepParts';
import { islandShopPosition } from '../../components/world/islandLayout';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** 櫻花樹冠的水平半徑（`sakuraTreeParts` 的二十面體 0.42 與偏移 0.2 ＋ 十二面體 0.28）。 */
const SAKURA_CROWN_RADIUS = 0.48;
/** 特產店攤位（`SouvenirShopBooth`）的包圍盒半寬／半深：屋簷 1.12 × 0.98。 */
const SHOP_BOOTH_HALF = { x: 0.56, z: 0.49 } as const;

function findVerbIsland(): Island {
  const island = islands.find((entry) => entry.landmarkType === 'himeji-castle');
  assert.ok(island, '找不到兵庫縣・姬路島（動詞鍛造島）');
  return island;
}

interface VerticalSpan {
  x: number;
  z: number;
  bottom: number;
  top: number;
  width: number;
}

/** 把方盒量體換算成「垂直區間 ＋ 寬度」，用來檢查層與層之間有沒有縫。 */
function boxSpans(parts: PartGroup[], color: string, geometry?: string): VerticalSpan[] {
  return parts
    .filter((group) => group.material.color.toLowerCase() === color.toLowerCase())
    .filter((group) => !geometry || group.geometry === geometry)
    .filter((group) => group.geometry.startsWith('box|'))
    .flatMap((group) => group.poses.map((pose) => {
      const matrix = pose.matrix ?? poseMatrix(pose);
      const height = Math.abs(matrix[5]);
      return {
        x: matrix[12],
        z: matrix[14],
        bottom: matrix[13] - height / 2,
        top: matrix[13] + height / 2,
        width: Math.abs(matrix[0]),
      };
    }));
}

function posesOf(parts: PartGroup[], color: string, geometry?: string) {
  return parts
    .filter((group) => group.material.color.toLowerCase() === color.toLowerCase())
    .filter((group) => !geometry || group.geometry === geometry)
    .flatMap((group) => group.poses);
}

function translations(parts: PartGroup[], color: string, geometry?: string) {
  return posesOf(parts, color, geometry).map((pose) => {
    const matrix = pose.matrix ?? poseMatrix(pose);
    return { x: matrix[12], y: matrix[13], z: matrix[14] };
  });
}

/** 五重漆喰牆用的統一量體方盒（小天守用的是各自尺寸的方盒，不會混進來）。 */
const UNIT_BOX = 'box|1|1|1';
const GABLE_PRISM_KEY = 'cylinder|1|1|1|3';

describe('姬路城（白鷺城）大天守重製', () => {
  const parts = himejiCastleKeepParts();

  it('五重層疊的白漆喰城牆：每層都有獨立收分，不是三個白方塊疊起來', () => {
    assert.equal(HIMEJI_KEEP_TIERS.length, 5, '大天守必須是五重');
    const walls = translations(parts, HIMEJI_KEEP.wallColor, UNIT_BOX);
    assert.equal(walls.length, HIMEJI_KEEP_TIERS.length, '每一層都要有自己的漆喰牆');
    const sorted = [...walls].sort((a, b) => a.y - b.y);
    for (let index = 1; index < sorted.length; index += 1) {
      assert.ok(sorted[index].y > sorted[index - 1].y, '每層牆體的高度要逐層往上');
    }
    assert.equal(HIMEJI_KEEP.wallColor, '#F5F3EE');
  });

  it('每層都有寬大外展的深煙燻黑瓦飛簷，邊緣鑲亮白灰泥飾邊', () => {
    assert.equal(HIMEJI_KEEP.roofColor, '#26292E');
    assert.equal(HIMEJI_KEEP.trimColor, '#FFFFFF');
    const eaves = translations(parts, HIMEJI_KEEP.roofColor, UNIT_BOX);
    assert.equal(eaves.length, HIMEJI_KEEP_TIERS.length, '每層都要有一片黑瓦飛簷');
    // 收分瓦裙：飛簷外緣往上收到上一層牆腳的四角錐台（4 段圓柱＝方形錐台）。
    const skirts = parts.filter((group) => group.material.color === HIMEJI_KEEP.roofColor
      && group.geometry.startsWith('cylinder|') && group.geometry.endsWith('|4'));
    assert.equal(
      skirts.reduce((sum, group) => sum + group.poses.length, 0),
      HIMEJI_KEEP_TIERS.length - 1,
      '四層飛簷上都要有收到上層牆腳的收分瓦裙，側面才不會透空',
    );
    // 最頂層仍是大入母屋的四坡屋瓦。
    const pyramids = translations(parts, HIMEJI_KEEP.roofColor, 'cone|1|1|4');
    assert.ok(pyramids.length >= 3, '最頂層與兩座小天守都要有四坡屋瓦');
    const trim = translations(parts, HIMEJI_KEEP.trimColor, UNIT_BOX);
    assert.equal(trim.length, HIMEJI_KEEP_TIERS.length, '每層屋簷下都要有一道白漆喰目地');
    // 飛簷一定比同層的白牆更寬（外展）。
    const wallGroups = parts.filter((group) => group.material.color === HIMEJI_KEEP.wallColor && group.geometry === UNIT_BOX);
    const eaveGroups = parts.filter((group) => group.material.color === HIMEJI_KEEP.roofColor && group.geometry === UNIT_BOX);
    assert.ok(wallGroups.length > 0 && eaveGroups.length > 0);
    const scaleX = (pose: PartPose) => (typeof pose.scale === 'number' ? pose.scale : pose.scale?.[0] ?? 0);
    const wallWidth = Math.max(...wallGroups.flatMap((group) => group.poses.map(scaleX)));
    const eaveWidth = Math.max(...eaveGroups.flatMap((group) => group.poses.map(scaleX)));
    assert.ok(eaveWidth > wallWidth, `飛簷（${eaveWidth}）必須比牆體（${wallWidth}）寬才外展得出來`);
  });

  it('立面交錯對稱的白色千鳥破風山牆', () => {
    const frames = translations(parts, HIMEJI_KEEP.gableFrameColor, GABLE_PRISM_KEY);
    const gables = translations(parts, HIMEJI_KEEP.gableWallColor, GABLE_PRISM_KEY);
    assert.ok(frames.length >= HIMEJI_KEEP_TIERS.length * 2, '每層前後都要有破風的博風邊框');
    assert.ok(gables.length >= HIMEJI_KEEP_TIERS.length * 2, '每層前後都要有白漆喰破風山牆面');
    // 對稱：每一個 +Z 面的破風都要有一個 -Z 面的對應件。
    const front = frames.filter((pose) => pose.z > 0.4).map((pose) => pose.z.toFixed(3));
    const back = frames.filter((pose) => pose.z < -0.4).map((pose) => pose.z.toFixed(3));
    assert.equal(front.length, back.length, '千鳥破風必須前後對稱');
  });

  it('拆除山頂怪異的黑方塊與黃錐子，改成屋脊兩端一對暗金鯱鉾', () => {
    const source = read('src/features/world/engine/himejiKeepParts.ts');
    assert.doesNotMatch(source, /#D1A84E/, '黃色錐子必須拆除');
    assert.doesNotMatch(source, /#3D4652/, '頂端的黑方塊必須拆除');
    assert.doesNotMatch(source, /#263E59/, '舊的黑瓦配色已淘汰');
    const fins = translations(parts, HIMEJI_KEEP.shachihokoColor);
    assert.ok(fins.length >= 4, '鯱鉾至少要有魚身與上翻的尾鰭');
    const tips = fins.filter((pose) => pose.y > HIMEJI_CASTLE_BASE.topY + 2.2);
    assert.ok(tips.length >= 2, '鯱鉾必須立在最頂層屋脊上');
    const left = fins.filter((pose) => pose.x < 0);
    const right = fins.filter((pose) => pose.x > 0);
    assert.equal(left.length, right.length, '鯱鉾必須左右成對');
    const highest = Math.max(...left.map((pose) => pose.y));
    assert.ok(highest > Math.max(...translations(parts, HIMEJI_KEEP.roofColor).map((pose) => pose.y)), '鯱鉾要高過屋脊');
    assert.equal(HIMEJI_KEEP.shachihokoColor, '#B08A3E', '鯱鉾要用暗金／青銅色');
  });

  it('白牆立面配置深棕色連子窓（細格柵窗）', () => {
    const slats = translations(parts, HIMEJI_KEEP.windowColor);
    assert.ok(slats.length >= HIMEJI_KEEP_TIERS.length * HIMEJI_KEEP.windowsPerTier * HIMEJI_KEEP.windowSlats,
      '每層每扇窗都要有細格柵');
    assert.equal(HIMEJI_KEEP.windowColor, '#3B2820');
  });

  it('左右連立式小天守：白漆喰渡櫓連接兩座對稱小天守', () => {
    const small = HIMEJI_SMALL_KEEPS;
    const walls = translations(parts, small.wallColor);
    for (const side of [-1, 1]) {
      const towers = walls.filter((pose) => Math.abs(pose.x - side * small.tower.x) < 0.02);
      assert.ok(towers.length >= 2, '每一側的小天守要有上下兩層');
      const corridors = walls.filter((pose) => Math.abs(pose.x - side * small.corridor.x) < 0.02);
      assert.ok(corridors.length >= 1, '每一側都要有渡櫓連接');
    }
    assert.equal(small.roofColor, '#26292E');
  });

  it('城垣外圈點綴粉白櫻花樹', () => {
    assert.equal(HIMEJI_SAKURA_COLOR, '#F6D8E4');
    assert.ok(HIMEJI_CASTLE_SAKURA.length >= 4);
    for (const tree of HIMEJI_CASTLE_SAKURA) {
      assert.ok(Math.hypot(tree.x, tree.z) > 4.9, '櫻花要種在護城河外圈草地上');
    }
    assert.ok(posesOf(parts, HIMEJI_SAKURA_COLOR).length >= HIMEJI_CASTLE_SAKURA.length, '櫻花冠的片段不可少');
  });

  it('天守量體全部坐在石垣平台上，沒有浮在半空或壓到護城河水面', () => {
    const keepParts = parts.filter((group) => group.material.color !== HIMEJI_SAKURA_COLOR
      && group.material.color !== '#5a3e28');
    const platformTop = HIMEJI_CASTLE_BASE.topY;
    for (const group of keepParts) {
      for (const pose of group.poses) {
        const matrix = pose.matrix ?? poseMatrix(pose);
        const y = matrix[13];
        const radius = Math.hypot(matrix[12], matrix[14]);
        assert.ok(y > platformTop - 0.06, `量體不可沉到平台之下（y=${y.toFixed(2)}）`);
        assert.ok(radius < HIMEJI_CASTLE_BASE.radiusTop + 0.3, `量體不可超出石垣平台（r=${radius.toFixed(2)}）`);
      }
    }
  });

  it('五重天守的飛簷與白牆全程交疊，側視沒有任何層間懸空縫隙', () => {
    const parts = himejiCastleKeepParts();
    const walls = boxSpans(parts, HIMEJI_KEEP.wallColor, UNIT_BOX).sort((a, b) => a.bottom - b.bottom);
    const trim = boxSpans(parts, HIMEJI_KEEP.trimColor, UNIT_BOX).sort((a, b) => a.bottom - b.bottom);
    const eaves = boxSpans(parts, HIMEJI_KEEP.roofColor, UNIT_BOX)
      .filter((span) => Math.abs(span.x) < 0.4)
      .sort((a, b) => a.bottom - b.bottom);
    assert.equal(walls.length, HIMEJI_KEEP_TIERS.length);
    assert.equal(trim.length, HIMEJI_KEEP_TIERS.length);
    // 中間每一層牆體下緣都埋進下一層的飛簷與白灰泥飾邊裡 `wallOverlap`（0.15m）。
    // 最頂層改成往上埋進大入母屋屋瓦，另外驗證。
    for (let index = 1; index < walls.length - 1; index += 1) {
      const tierBase = HIMEJI_CASTLE_BASE.topY + index * HIMEJI_KEEP.tierPitch;
      assert.ok(
        Math.abs(tierBase - walls[index].bottom - HIMEJI_KEEP.wallOverlap) < 1e-9,
        `第 ${index + 1} 層牆體沒有埋進下層屋簷 ${HIMEJI_KEEP.wallOverlap}m（實際 ${(tierBase - walls[index].bottom).toFixed(3)}m）`,
      );
      assert.ok(walls[index].bottom < eaves[index - 1].top, '牆體下緣必須落在下層黑瓦飛簷的厚度內');
      assert.ok(walls[index].bottom < trim[index - 1].top, '牆體下緣必須落在下層白漆喰目地內');
      // 下層的飛簷與飾邊都要比上一層的牆更寬，牆腳才藏得進屋簷裡。
      assert.ok(eaves[index - 1].width >= walls[index].width, '飛簷必須比上一層牆體更寬');
      assert.ok(trim[index - 1].width >= walls[index].width, '白漆喰目地必須比上一層牆體更寬');
    }
    // 最頂層牆體上緣再往上埋 `wallOverlap`，收進大入母屋屋瓦裡。
    const topTierBase = HIMEJI_CASTLE_BASE.topY + (walls.length - 1) * HIMEJI_KEEP.tierPitch;
    assert.ok(
      Math.abs(walls[walls.length - 1].top - (topTierBase + HIMEJI_KEEP.wallHeight + HIMEJI_KEEP.wallOverlap)) < 1e-9,
      '最頂層牆體要再往上埋 0.15m 進大入母屋屋瓦',
    );
    const topPlate = eaves.reduce((lowest, span) => (span.width > lowest.width ? span : lowest), eaves[0]);
    assert.ok(topPlate.bottom < walls[walls.length - 1].top, '最頂層牆頂必須被大入母屋屋瓦壓住');
    assert.ok(topPlate.width >= walls[walls.length - 1].width, '大入母屋屋瓦必須比頂層牆體更寬');

    // 把所有牆體、飾邊、飛簷、收分瓦裙疊起來，垂直方向必須完全連續（零透光縫）。
    const bands: Array<[number, number]> = [
      ...walls.map((span) => [span.bottom, span.top] as [number, number]),
      ...trim.map((span) => [span.bottom, span.top] as [number, number]),
      ...eaves.map((span) => [span.bottom, span.top] as [number, number]),
      ...parts
        .filter((group) => group.material.color === HIMEJI_KEEP.roofColor
          && group.geometry.startsWith('cylinder|') && group.geometry.endsWith('|4'))
        .flatMap((group) => group.poses.map((pose) => {
          const matrix = pose.matrix ?? poseMatrix(pose);
          const height = Math.abs(matrix[5]);
          return [matrix[13] - height / 2, matrix[13] + height / 2] as [number, number];
        })),
    ].sort((a, b) => a[0] - b[0]);
    let covered = bands[0][1];
    for (const [bottom, top] of bands.slice(1)) {
      assert.ok(bottom <= covered + 1e-9, `層間出現 ${(bottom - covered).toFixed(3)}m 的懸空縫隙`);
      covered = Math.max(covered, top);
    }
  });

  it('小天守的上下兩層牆體與屋瓦同樣交疊，沒有懸空縫隙', () => {
    const parts = himejiCastleKeepParts();
    const small = HIMEJI_SMALL_KEEPS;
    const towerWalls = boxSpans(parts, small.wallColor)
      .filter((span) => Math.abs(Math.abs(span.x) - small.tower.x) < 0.02 && Math.abs(span.z - small.tower.z) < 0.02)
      .sort((a, b) => a.bottom - b.bottom);
    const towerRoofs = boxSpans(parts, small.roofColor)
      .filter((span) => Math.abs(Math.abs(span.x) - small.tower.x) < 0.02 && Math.abs(span.z - small.tower.z) < 0.02)
      .sort((a, b) => a.bottom - b.bottom);
    // 左右各兩層牆體（下層塔身 ＋ 上層塔身）。
    assert.equal(towerWalls.length, 4, '每座小天守都要有上下兩層牆體');
    assert.ok(towerRoofs.length >= 2, '每座小天守都要有屋瓦');
    for (const side of [-1, 1]) {
      const walls = towerWalls.filter((span) => Math.sign(span.x) === side);
      const upper = walls[walls.length - 1];
      const lower = walls[0];
      assert.ok(
        upper.bottom < lower.top - 1e-6,
        `小天守上層牆體要往下埋進下層牆頂（upper=${upper.bottom.toFixed(2)}, lowerTop=${lower.top.toFixed(2)}）`,
      );
      const roof = towerRoofs.find((span) => Math.sign(span.x) === side);
      assert.ok(roof, '找不到小天守屋瓦');
      assert.ok(roof.bottom < upper.top, '小天守屋瓦下緣必須低於上層牆頂');
      assert.ok(roof.width >= upper.width, '小天守屋瓦必須比塔身更寬');
    }
  });

  it('石垣基座深嵌地面，天守不會懸空', () => {
    assert.ok(HIMEJI_CASTLE_BASE.bottomY <= HIMEJI_CASTLE_BASE.topY - 0.5, '石垣基座要有足夠厚度');
    const parts = himejiCastleKeepParts();
    const podium = boxSpans(parts, HIMEJI_KEEP.podiumColor);
    assert.ok(podium.length > 0, '找不到漆喰牆基');
    assert.ok(podium[0].bottom <= HIMEJI_CASTLE_BASE.topY + 1e-9, '漆喰牆基要坐在石垣平台上');
  });

  it('特產店・白鷺土產所與櫻花樹冠保持 1.5m 淨距，白色花團不再嵌進攤位', () => {
    const island = findVerbIsland();
    const [shopX, shopZ] = islandShopPosition(island.radius ?? 3.5, island);
    for (const tree of HIMEJI_CASTLE_SAKURA) {
      const x = tree.x + HIMEJI_CASTLE_CENTER[0];
      const z = tree.z + HIMEJI_CASTLE_CENTER[1];
      const dx = Math.max(Math.abs(x - shopX) - SHOP_BOOTH_HALF.x, 0);
      const dz = Math.max(Math.abs(z - shopZ) - SHOP_BOOTH_HALF.z, 0);
      const clearance = Math.hypot(dx, dz) - SAKURA_CROWN_RADIUS * tree.scale;
      assert.ok(
        clearance >= 1.5,
        `櫻花 (${x.toFixed(2)}, ${z.toFixed(2)}) 與特產店只剩 ${clearance.toFixed(2)}m 淨距，樹冠會嵌進攤位`,
      );
    }
  });

  it('整組城郭已後移，後方重複的白色小城堡已刪除', () => {
    assert.deepEqual([...HIMEJI_CASTLE_CENTER], [0, -2]);
    const landmark = read('src/components/world/scenes/landmarks/himeji.tsx');
    assert.match(landmark, /HIMEJI_CASTLE_CENTER/, '3D 群組要吃到後移的圓心');
    assert.match(landmark, /position=\{\[HIMEJI_CASTLE_CENTER\[0\], 0, HIMEJI_CASTLE_CENTER\[1\]\]\}/);
    const district = read('src/components/world/districts/foundationDistricts.tsx');
    const branch = /case 'verb-spot-1':([\s\S]*?)case 'verb-spot-2':/.exec(district);
    assert.ok(branch, '找不到目錄島後方的觀景平台分支');
    assert.doesNotMatch(branch[1], /castleKeepParts/, '後方不可再放一座重複的白色小城堡');
    assert.doesNotMatch(district, /castleKeepParts/, '白色積木小城堡的片段要從動詞島徹底移除');
  });
});
