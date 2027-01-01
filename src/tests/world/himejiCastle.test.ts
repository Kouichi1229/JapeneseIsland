import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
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

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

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
    const pyramids = translations(parts, HIMEJI_KEEP.roofColor, 'cone|1|1|4');
    // 五層收分瓦面 ＋ 最頂層大入母屋 ＋ 兩座小天守的屋頂都用同一個四角錐幾何。
    assert.ok(pyramids.length >= HIMEJI_KEEP_TIERS.length, '每層飛簷上都要有收分的瓦面，側面才不會透空');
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
