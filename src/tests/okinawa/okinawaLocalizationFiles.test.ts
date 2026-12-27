import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = join(__dirname, '../../..');
const lineCount = (path: string) => readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;

/** 沖繩英文版／語系偵測／廣播音量／Footer 授權本次新增與修改的檔案。 */
const TOUCHED_FILES = [
  'src/i18n/detectLocale.ts',
  'src/i18n/LocaleProvider.tsx',
  'src/i18n/index.ts',
  'src/data/siteNotices.ts',
  'src/data/okinawa/railStations.ts',
  'src/data/okinawa/kokusaiDori.ts',
  'src/data/okinawa/senagaTerrace.ts',
  'src/data/okinawa/senagaPlazaDecor.ts',
  'src/features/okinawa/audio/okinawaRailBroadcastGain.ts',
  'src/features/okinawa/audio/okinawaRailBroadcastPlayer.ts',
  'src/features/okinawa/engine/okinawaRailBroadcast.ts',
  'src/features/okinawa/engine/okinawaSpotDeck.ts',
  'src/components/layout/SiteFooter.tsx',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
  'src/components/islands/okinawa/OkinawaSpotCard.tsx',
  'src/components/islands/okinawa/OkinawaStageHeader.tsx',
  'src/components/islands/okinawa/OkinawaLevelList.tsx',
  'src/components/islands/okinawa/OkinawaGuideRadar.tsx',
  'src/components/islands/okinawa/OkinawaSouvenirBook.tsx',
  'src/components/islands/okinawa/SouvenirRewardModal.tsx',
  'src/components/islands/okinawa/FollowAlongPanel.tsx',
  'src/components/islands/okinawa/OkinawaAdminGate.tsx',
  'src/components/islands/okinawa/okinawaCopy.ts',
  'src/components/islands/okinawa/casual/okinawaCasualCopy.ts',
  'src/components/islands/okinawa/casual/OkinawaCasualChatCard.tsx',
  'src/components/islands/okinawa/casual/OkinawaGrandmaTalk.tsx',
  'src/components/islands/okinawa/casual/OkinawaAchievementsCard.tsx',
  'src/components/islands/okinawa/rail/okinawaRailCopy.ts',
  'src/components/islands/okinawa/rail/OkinawaRailMapPanel.tsx',
  'src/components/islands/okinawa/rail/OkinawaRailRideOverlay.tsx',
  'src/components/islands/okinawa/senaga/okinawaShavedIceCopy.ts',
  'src/components/islands/okinawa/senaga/SenagaShavedIcePanel.tsx',
  'src/tests/i18n/localeDetection.test.ts',
  'src/tests/i18n/en-residue.vitest.ts',
  'src/tests/love/keepsakeWardrobeInteraction.vitest.ts',
  'src/tests/app/siteFooter.vitest.ts',
  'src/tests/app/okinawaSandboxLayering.test.ts',
  'src/tests/okinawa/okinawaEnglishResidue.vitest.ts',
  'src/tests/okinawa/okinawaRailBroadcastGain.test.ts',
  'src/tests/okinawa/okinawaLocalizationFiles.test.ts',
  'src/tests/okinawa/okinawaPolishing.test.ts',
];

describe('沖繩英文版本次檔案規模守門', () => {
  it('所有本次新增與修改的檔案都在 400 行以內', () => {
    const over = TOUCHED_FILES
      .filter((path) => existsSync(join(ROOT, path)))
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    assert.deepEqual(over, []);
  });

  it('語系偵測與廣播增益的純邏輯不引入 React、three 或瀏覽器儲存', () => {
    for (const path of [
      'src/i18n/detectLocale.ts',
      'src/features/okinawa/audio/okinawaRailBroadcastGain.ts',
    ]) {
      const code = readFileSync(join(ROOT, path), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      assert.equal(/from\s+['"]react['"]|from\s+['"]three['"]|@react-three|localStorage/.test(code), false, path);
    }
  });
});
