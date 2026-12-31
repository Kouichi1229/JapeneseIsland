import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const lineCount = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

/** 白川鄉假設句型單新增與修改的檔案：一律必須 ≤ 400 行。 */
const TOUCHED_FILES = [
  'src/data/shirakawa/kasetsu/types.ts',
  'src/data/shirakawa/kasetsu/station1.ts',
  'src/data/shirakawa/kasetsu/station2.ts',
  'src/data/shirakawa/kasetsu/station3.ts',
  'src/data/shirakawa/kasetsu/station4.ts',
  'src/data/shirakawa/kasetsu/station5.ts',
  'src/data/shirakawa/kasetsu/station6.ts',
  'src/data/shirakawa/kasetsu/chiefChallengesA.ts',
  'src/data/shirakawa/kasetsu/chiefChallengeB.ts',
  'src/data/shirakawa/kasetsu/index.ts',
  'src/data/shirakawa/stamps.ts',
  'src/data/shirakawa/voiceCredits.ts',
  'src/data/shirakawa/npcs.ts',
  'src/data/shirakawa/ui.ts',
  'src/data/shirakawa/passport.ts',
  'src/data/shirakawa/kasetsu/scramble.ts',
  'src/data/islandShops.ts',
  'src/features/shirakawa/engine/shirakawaKasetsuFlow.ts',
  'src/features/shirakawa/engine/shirakawaKasetsuCopy.ts',
  'src/features/shirakawa/engine/shirakawaStationFlow.ts',
  'src/features/shirakawa/engine/shirakawaChiefChallenge.ts',
  'src/features/shirakawa/engine/shirakawaCertificate.ts',
  'src/features/shirakawa/engine/shirakawaFinaleCamera.ts',
  'src/features/shirakawa/engine/shirakawaScramble.ts',
  'src/features/shirakawa/engine/shirakawaGoldSealShowcase.ts',
  'src/features/shirakawa/audio/shirakawaKasetsuVoice.ts',
  'src/features/shirakawa/hooks/useShirakawaSouvenirs.ts',
  'src/features/shirakawa/hooks/useShirakawaGoldSealShowcase.ts',
  'src/features/shirakawa/hooks/useShirakawaJourney.ts',
  'src/components/islands/shirakawa/ShirakawaIslandPage.tsx',
  'src/components/islands/shirakawa/ShirakawaKasetsuDialog.tsx',
  'src/components/islands/shirakawa/ShirakawaScrambleBoard.tsx',
  'src/components/islands/shirakawa/ShirakawaGoldSealShowcase.tsx',
  'src/components/islands/shirakawa/ShirakawaGoldSealBanner.tsx',
  'src/components/islands/shirakawa/ShirakawaPlayer.tsx',
  'src/components/islands/shirakawa/ShirakawaStampCard.tsx',
  'src/components/islands/shirakawa/ShirakawaCertificateModal.tsx',
  'src/components/islands/shirakawa/ShirakawaContextPill.tsx',
  'src/components/islands/shirakawa/ShirakawaFormulaCard.tsx',
  'src/components/islands/shirakawa/ShirakawaBusPanel.tsx',
  'src/components/islands/shirakawa/ShirakawaHud.tsx',
  'src/components/islands/shirakawa/ShirakawaMenu.tsx',
  'src/components/islands/shirakawa/ShirakawaScene.tsx',
  'src/components/islands/shirakawa/ShirakawaWalkRig.tsx',
  'src/components/islands/shirakawa/ShirakawaInterior.tsx',
  'src/components/islands/shirakawa/ShirakawaNpcField.tsx',
  'src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx',
  'src/components/islands/shirakawa/zones/DeaiBridgeZone.tsx',
  'src/components/progress/ShirakawaCertificateSection.tsx',
  'src/components/progress/ProgressHandheldPassport.tsx',
  'src/app/progress/page.tsx',
  'src/tests/shirakawa/shirakawaKasetsu.test.ts',
  'src/tests/shirakawa/shirakawaKasetsuFlow.test.ts',
  'src/tests/shirakawa/shirakawaKasetsuUi.test.ts',
  'src/tests/shirakawa/shirakawaNpc.test.ts',
  'src/tests/shirakawa/shirakawaScramble.test.ts',
  'src/tests/shirakawa/shirakawaGoldSeal.test.ts',
  'src/tests/app/shirakawaKasetsuLayering.test.ts',
];

/** 純邏輯檔：不得引入 three／React，也不碰瀏覽器 API。 */
const ENGINE_FILES = [
  'src/features/shirakawa/engine/shirakawaKasetsuFlow.ts',
  'src/features/shirakawa/engine/shirakawaKasetsuCopy.ts',
  'src/features/shirakawa/engine/shirakawaStationFlow.ts',
  'src/features/shirakawa/engine/shirakawaChiefChallenge.ts',
  'src/features/shirakawa/engine/shirakawaCertificate.ts',
  'src/features/shirakawa/engine/shirakawaFinaleCamera.ts',
  'src/features/shirakawa/engine/shirakawaScramble.ts',
  'src/features/shirakawa/engine/shirakawaGoldSealShowcase.ts',
];

/** 3D 元件與場景：不得直接呼叫 localStorage。 */
const VIEW_FILES = [
  'src/components/islands/shirakawa/ShirakawaScene.tsx',
  'src/components/islands/shirakawa/ShirakawaWalkRig.tsx',
  'src/components/islands/shirakawa/ShirakawaInterior.tsx',
  'src/components/islands/shirakawa/ShirakawaNpcField.tsx',
  'src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx',
  'src/components/islands/shirakawa/zones/DeaiBridgeZone.tsx',
];

describe('白川鄉假設句型體驗・分層與檔案行數守則', () => {
  it('本單動到的檔案全部在 400 行以內', () => {
    const over = TOUCHED_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('句型狀態機、站點流程與鏡頭曲線留在 features/engine 且保持純邏輯', () => {
    for (const path of ENGINE_FILES) {
      const code = stripComments(read(path));
      assert.equal(
        /from\s+['"]three['"]|from\s+['"]react['"]|from\s+['"]@react-three/.test(code),
        false,
        `${path} 不得引入 3D／React`,
      );
      assert.equal(/localStorage|window\.|document\.|new Audio/.test(code), false, `${path} 不得碰瀏覽器 API`);
    }
  });

  it('3D 場景與角色元件不直接讀寫存檔', () => {
    for (const path of VIEW_FILES) {
      assert.equal(stripComments(read(path)).includes('localStorage'), false, `${path} 不得碰 localStorage`);
    }
  });

  it('語音播放器放在 audio 層，與 engine 的純邏輯分開', () => {
    const voice = stripComments(read('src/features/shirakawa/audio/shirakawaKasetsuVoice.ts'));
    assert.match(voice, /from '\.\.\/\.\.\/audio\/context\/audioSession'/);
    assert.match(voice, /from '\.\.\/engine\/shirakawaKasetsuCopy'/);
    assert.equal(/from\s+['"]react['"]|from\s+['"]three['"]/.test(voice), false);
  });
});
