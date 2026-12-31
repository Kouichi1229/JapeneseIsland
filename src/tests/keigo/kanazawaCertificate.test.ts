import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SOUVENIR_IDS } from '@/data/islandShops';
import { KANAZAWA_CERTIFICATE, KANAZAWA_CERTIFICATE_SOUVENIR_ID } from '@/data/keigo/certificate';
import { createDefaultProgress } from '@/features/progress/persistence/progressMigration';
import { applySouvenirGrant } from '@/features/progress/selectors/progressSelectors';
import {
  KANAZAWA_CERTIFICATE_STATIONS,
  hasKanazawaCertificate,
  kanazawaCompletedStations,
} from '@/features/keigo/engine/kanazawaCertificate';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;

describe('金澤茶屋街・見習修了證書串接冒險者護照', () => {
  it('證書註冊為既有紀念品欄位可辨識的 id，標題中英成對', () => {
    assert.ok(SOUVENIR_IDS.includes(KANAZAWA_CERTIFICATE_SOUVENIR_ID));
    assert.equal(KANAZAWA_CERTIFICATE.emoji, '📜');
    assert.equal(KANAZAWA_CERTIFICATE.titleZh, '金澤茶屋街・見習修了證書');
    assert.equal(KANAZAWA_CERTIFICATE.titleEn, 'Kanazawa Chaya District Apprenticeship Certificate');
    assert.equal(HAN.test(KANAZAWA_CERTIFICATE.titleEn), false);
    assert.equal(HAN.test(KANAZAWA_CERTIFICATE.descriptionEn), false);
    assert.equal(HAN.test(KANAZAWA_CERTIFICATE.sectionCopyEn), false);
    assert.equal(HAN.test(KANAZAWA_CERTIFICATE.lockedHintEn), false);
    assert.equal(KANAZAWA_CERTIFICATE.reviewHref, '/?tea=1&from=island');
  });

  it('領取證書寫入 purchasedSouvenirIds，重複領取維持冪等', () => {
    const fresh = createDefaultProgress();
    assert.equal(hasKanazawaCertificate(fresh), false);
    const first = applySouvenirGrant(fresh, KANAZAWA_CERTIFICATE_SOUVENIR_ID);
    assert.equal(first.ok, true);
    assert.deepEqual(first.progress.purchasedSouvenirIds, [KANAZAWA_CERTIFICATE_SOUVENIR_ID]);
    assert.equal(hasKanazawaCertificate(first.progress), true);
    const second = applySouvenirGrant(first.progress, KANAZAWA_CERTIFICATE_SOUVENIR_ID);
    assert.equal(second.ok, false);
    assert.deepEqual(second.progress.purchasedSouvenirIds, [KANAZAWA_CERTIFICATE_SOUVENIR_ID]);
  });

  it('存檔已有證書時，五站見習全部視為完成（全街自由複習維持解鎖）', () => {
    assert.deepEqual(kanazawaCompletedStations(false), []);
    assert.deepEqual(kanazawaCompletedStations(true), KANAZAWA_CERTIFICATE_STATIONS);
    assert.deepEqual(KANAZAWA_CERTIFICATE_STATIONS, ['wagashi', 'tea-house', 'inn', 'meeting', 'board']);
  });

  it('證書資料與沙盒只復用既有欄位，不新增 LocalStorage key', () => {
    const files = [
      'src/data/keigo/certificate.ts',
      'src/data/keigo/ui.ts',
      'src/features/keigo/engine/kanazawaCertificate.ts',
      'src/components/progress/KanazawaCertificateSection.tsx',
      'src/components/world/tea-street/KanazawaTeaStreetSandbox.tsx',
      'src/components/world/tea-street/KeigoDialogueOverlay.tsx',
      'src/components/progress/ProgressHandheldPassport.tsx',
      'src/app/progress/page.tsx',
    ];
    for (const path of files) {
      const lines = readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
      assert.ok(lines <= 400, `${path} 目前 ${lines} 行，超過 400 行上限`);
    }
    const engine = readFileSync(join(ROOT, 'src/features/keigo/engine/kanazawaCertificate.ts'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.equal(/localStorage|jli-/.test(engine), false);
    const section = readFileSync(join(ROOT, 'src/components/progress/KanazawaCertificateSection.tsx'), 'utf8');
    assert.equal(/localStorage/.test(section), false);
  });
});
