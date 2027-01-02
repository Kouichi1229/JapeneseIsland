import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const DISTRICT_FILES = [
  'src/components/world/spotDistricts.tsx',
  'src/components/world/districts/DistrictInstancedBatch.tsx',
  'src/components/world/districts/DistrictSpot.tsx',
  'src/components/world/districts/paths.tsx',
  'src/components/world/districts/nature.tsx',
  'src/components/world/districts/structures.tsx',
  'src/components/world/districts/props.tsx',
  'src/components/world/districts/palette.ts',
  'src/components/world/districts/foundationDistricts.tsx',
  'src/components/world/districts/modifierDistricts.tsx',
  'src/components/world/districts/tenseDistricts.tsx',
  'src/components/world/districts/expressionDistricts.tsx',
  'src/components/world/districts/masteryDistricts.tsx',
  'src/components/world/districts/tateyamaDistricts.tsx',
  'src/components/world/districts/tateyamaSign.tsx',
  'src/features/world/engine/districtParts.ts',
  'src/features/world/engine/districtKit.ts',
  'src/features/world/engine/districtStructureParts.ts',
  'src/features/world/engine/districtNatureParts.ts',
  'src/features/world/engine/districtPathParts.ts',
];

describe('首頁世界群島・互動與動畫物件維持獨立 mesh', () => {
  it('打卡點的點擊事件仍綁在整組街區上，漂浮標記仍逐幀動畫', () => {
    const spot = read('src/components/world/SpotLandmarkMesh.tsx');
    assert.match(spot, /onClick=\{\(event\) => \{ event.stopPropagation\(\); onVisit\(\); \}\}/);
    assert.match(spot, /useFrame/);
    assert.match(spot, /<SpotDistrict id=\{spot\.id\}/);
  });

  it('島嶼層級的點擊與雙擊入口沒有被批次元件吃掉', () => {
    const islands = read('src/components/world/scenes/WorldIslands.tsx');
    assert.match(islands, /onVisit=\{\(\) => tapVisit\(spot\)\}/);
    assert.match(islands, /onDoubleClick=\{mobile \? undefined : \(event\) => \{ event\.stopPropagation\(\); onEnterWalk\?\.\(item\.id\); \}\}/);
  });

  it('DistrictSpot 只合併靜態片段，互動／動畫元件仍以 children 畫在旁邊', () => {
    const wrapper = read('src/components/world/districts/DistrictSpot.tsx');
    assert.match(wrapper, /<DistrictInstancedBatch groups=\{parts\} \/>/);
    assert.match(wrapper, /\{children\}/);
    assert.doesNotMatch(wrapper, /onClick/);
  });

  it('逐幀動畫或帶點擊的裝飾物仍由原本的獨立元件繪製', () => {
    const expectations: Array<[string, string[]]> = [
      ['src/components/world/districts/foundationDistricts.tsx', ['<WoodenBoat', '<RiceScoopMonument']],
      ['src/components/world/districts/tenseDistricts.tsx', ['<ChimeCorridor', '<SuspensionBridge', '<FujiTVBuilding', '<LibertyStatue', '<RainbowBridge', '<GasshoHouse']],
      // 立山黑部三景點改成純 InstancedMesh 街區，只剩高度標尺牌是帶貼圖的獨立元件。
      ['src/components/world/districts/tateyamaDistricts.tsx', ['<DistrictSpot', '<TateyamaHeightSign']],
      ['src/components/world/districts/expressionDistricts.tsx', ['<VolcanoRocks', '<OnsenPool', '<SteamPuffs', '<PirateShip', '<BambooGrove']],
      ['src/components/world/districts/masteryDistricts.tsx', ['<Waterfall']],
    ];
    for (const [file, tags] of expectations) {
      const source = read(file);
      for (const tag of tags) assert.ok(source.includes(tag), `${file} 少了獨立元件 ${tag}`);
    }
  });

  it('富良野島三個打卡點依施工單改為純 InstancedMesh 街區（歐風大風車已移除）', () => {
    const source = read('src/components/world/districts/modifierDistricts.tsx');
    assert.match(source, /furanoSpotParts\(id, night\)/);
    assert.equal(source.includes('<Windmill'), false);
    assert.equal(source.includes('<mesh'), false);
  });

  it('蒸氣與風車轉子仍是 useFrame 動畫，沒有被併進 InstancedMesh', () => {
    const props = read('src/components/world/districts/props.tsx');
    assert.match(props, /useFrame/);
    assert.doesNotMatch(props, /DistrictInstancedBatch/);
  });

  it('純邏輯片段層不得帶事件或動畫', () => {
    for (const file of [
      'src/features/world/engine/districtParts.ts',
      'src/features/world/engine/districtKit.ts',
      'src/features/world/engine/districtStructureParts.ts',
      'src/features/world/engine/districtNatureParts.ts',
      'src/features/world/engine/districtPathParts.ts',
      'src/features/world/engine/tateyamaSnowParts.ts',
      'src/features/world/engine/tateyamaDamParts.ts',
      'src/features/world/engine/tateyamaLakeParts.ts',
      'src/features/world/engine/tateyamaTrailheadParts.ts',
      'src/features/world/engine/kokoTeaHouseGrid.ts',
      'src/features/world/engine/kokoTeaHouseParts.ts',
      'src/features/world/engine/kokoGardenDetailParts.ts',
    ]) {
      const source = read(file);
      assert.doesNotMatch(source, /onClick|useFrame|useThree/, `${file} 不該出現互動或逐幀動畫`);
      assert.doesNotMatch(source, /from 'three'|from 'react'/, `${file} 必須是純 TS`);
    }
  });

  it('批次 Mesh 使用共用幾何／材質並登記共用資源表，卸載不誤釋放', () => {
    const batch = read('src/components/world/districts/DistrictInstancedBatch.tsx');
    assert.match(batch, /dispose=\{null\}/);
    assert.match(batch, /registerSharedResources/);
    assert.match(batch, /setMatrixAt/);
    assert.match(batch, /computeBoundingSphere/);
  });
});

describe('首頁世界群島・街區檔案行數上限', () => {
  it('所有動到的檔案都必須在 400 行以內', () => {
    const over = DISTRICT_FILES
      .map((path) => ({ path, lines: read(path).split('\n').length }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });
});
