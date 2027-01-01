import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_COPY } from '@/data/shirakawa/ui';
import { SHIRAKAWA_CERTIFICATE, SHIRAKAWA_GOLD_STAMP, SHIRAKAWA_STAMPS } from '@/data/shirakawa/stamps';
import { SHIRAKAWA_VOICE_CREDITS } from '@/data/shirakawa/voiceCredits';

const ROOT = join(__dirname, '../../..');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
}

const KASETSU_CSS = read('src/styles/shirakawaKasetsu.css');
const DIALOG = read('src/components/islands/shirakawa/ShirakawaKasetsuDialog.tsx');
const PAGE = read('src/components/islands/shirakawa/ShirakawaIslandPage.tsx')
  + read('src/components/islands/shirakawa/ShirakawaStageModals.tsx');
const HUD = read('src/components/islands/shirakawa/ShirakawaHud.tsx');
const CERTIFICATE_MODAL = read('src/components/islands/shirakawa/ShirakawaCertificateModal.tsx');
const STAMP_CARD = read('src/components/islands/shirakawa/ShirakawaStampCard.tsx');
const VOICE = read('src/features/shirakawa/audio/shirakawaKasetsuVoice.ts');

describe('和紙高對比對話浮層與手機一屏免滑動', () => {
  it('沿用金澤茶街和紙面板與重聽語音膠囊，白川鄉只補自己的樣式', () => {
    assert.match(DIALOG, /className="keigo-frost-panel shirakawa-kasetsu-panel"/);
    assert.match(DIALOG, /<div className="keigo-frost-line-row">/);
    assert.match(DIALOG, /className="keigo-frost-replay"/);
    assert.match(DIALOG, /ShirakawaContextPill/);
    assert.match(DIALOG, /ShirakawaFormulaCard/);
    // 重聽語音必須留在台詞那一列，不能又掉回獨立區塊。
    const row = DIALOG.slice(DIALOG.indexOf('keigo-frost-line-row'));
    const rowEnd = row.indexOf('</div>');
    assert.ok(row.slice(0, rowEnd).includes('keigo-frost-replay'));
    assert.match(KASETSU_CSS, /\.shirakawa-kasetsu-panel \{/);
  });

  it('暖米色和紙高對比配色與桌面版放大字級', () => {
    assert.match(KASETSU_CSS, /#faf5eb/);
    assert.match(KASETSU_CSS, /#4a3525/);
    assert.match(KASETSU_CSS, /@media \(min-width: 901px\)[\s\S]{0,400}?\.keigo-frost-line \{ font-size: 21px; \}/);
  });

  it('小螢幕與橫屏矮視口各有一層覆寫，浮層貼合視口高度', () => {
    assert.match(KASETSU_CSS, /@media \(max-width: 900px\)/);
    assert.match(KASETSU_CSS, /@media \(max-height: 540px\)/);
    assert.match(KASETSU_CSS, /@media \(orientation: landscape\) and \(max-height: 540px\)/);
    assert.match(KASETSU_CSS, /max-height: calc\(100dvh - /);
    assert.match(KASETSU_CSS, /\.shirakawa-kasetsu-knowledge \{[\s\S]{0,120}?padding: 2px 8px/);
  });

  it('作答正確後自動收合未選選項，詳解與完成本站留在同一屏', () => {
    assert.match(DIALOG, /state\.phase === 'answered' && state\.selectedOptionId !== null/);
    assert.match(DIALOG, /question\.options\.filter\(\(option\) => option\.id === state\.selectedOptionId\)/);
    assert.match(DIALOG, /visibleOptions\.map/);
    assert.match(DIALOG, /data-phase=\{state\.phase\}/);
    assert.match(KASETSU_CSS, /\[data-phase="answered"\]/);
    assert.match(KASETSU_CSS, /@media \(max-height: 900px\)/);
    // 作答後才收合：答錯重選中仍維持三個選項。
    const collapse = DIALOG.slice(DIALOG.indexOf('const visibleOptions'));
    assert.ok(collapse.indexOf(': question.options;') > 0, '答錯重選中仍要顯示三個選項');
  });

  it('答對後點右上角 ✕ 與底部「完成本站／繼續」等效，不會卡關', () => {
    assert.match(PAGE, /kasetsuCloseIntent/);
    assert.match(PAGE, /const closeDialogue = \(\) => \{/);
    assert.match(PAGE, /onClose=\{closeDialogue\}/);
    assert.match(PAGE, /if \(intent === 'finish'\) \{[\s\S]{0,80}?finishLesson\(\);[\s\S]{0,40}?return;/);
    assert.match(PAGE, /if \(intent === 'advance'\) journey\.advance\(\);/);
  });

  it('印章卡與紀念證書都有專屬樣式，證書用朱紅方印', () => {
    assert.match(KASETSU_CSS, /\.shirakawa-stamp-toggle \{/);
    assert.match(KASETSU_CSS, /\.shirakawa-stamp-grid \{/);
    assert.match(KASETSU_CSS, /\.shirakawa-certificate-art-seal \{/);
    assert.match(KASETSU_CSS, /#b8322a/);
    assert.match(STAMP_CARD, /shirakawa-stamp-slot/);
    assert.match(CERTIFICATE_MODAL, /SHIRAKAWA_CERTIFICATE\.sealJa/);
  });
});

describe('對話浮層、印章卡與大結局都已掛上主畫面', () => {
  it('頁面開對話浮層、印章卡、紀念證書與鏡頭拉遠', () => {
    assert.match(PAGE, /ShirakawaKasetsuDialog/);
    assert.match(PAGE, /ShirakawaCertificateModal/);
    assert.match(PAGE, /finaleElapsed/);
    assert.match(PAGE, /SHIRAKAWA_FINALE_SECONDS/);
    assert.match(PAGE, /journey\.start\('chief-challenge'\)/);
    assert.match(PAGE, /shirakawaStationLessonIdOf/);
    assert.match(HUD, /ShirakawaStampCard/);
    const scene = read('src/components/islands/shirakawa/ShirakawaScene.tsx');
    assert.match(scene, /finaleElapsed/);
    assert.match(scene, /reaction=\{reaction\}/);
    const rig = read('src/components/islands/shirakawa/ShirakawaWalkRig.tsx');
    assert.match(rig, /shirakawaFinalePose/);
    const actor = read('src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx');
    assert.match(actor, /reaction\?\.nonce/);
  });

  it('第六站完成才觸發全村亮燈與證書，村長挑戰另外發金印章', () => {
    assert.match(PAGE, /shirakawaIsFinalStation\(station\)/);
    assert.match(PAGE, /setFinale\(true\)/);
    assert.match(PAGE, /setIsIlluminated\(true\)/);
    assert.match(PAGE, /setCertificateOpen\(true\)/);
    assert.match(PAGE, /copy\.goldStampEarned/);
    assert.match(HUD, /goldEarned/);
    assert.match(CERTIFICATE_MODAL, /certificateReplayVoice/);
    assert.match(PAGE, /SHIRAKAWA_CERTIFICATE\.endingVoice/);
  });

  it('語音球員缺檔時靜默略過，不跳錯誤也不卡流程', () => {
    assert.match(VOICE, /audio\.onerror = finish/);
    assert.match(VOICE, /played\.catch\(\(\) =>/);
    assert.match(VOICE, /try \{[\s\S]{0,200}?catch \{/);
    assert.match(VOICE, /shirakawaVoiceSrc/);
  });

  it('整趟白川鄉流程不新增任何 LocalStorage key', () => {
    const files = walk(join(ROOT, 'src/features/shirakawa'))
      .concat(walk(join(ROOT, 'src/components/islands/shirakawa')))
      .concat(walk(join(ROOT, 'src/data/shirakawa')))
      .filter((file) => /\.(ts|tsx)$/.test(file));
    for (const file of files) {
      const code = stripComments(readFileSync(file, 'utf8'));
      assert.equal(code.includes('localStorage'), false, `${relative(ROOT, file)} 碰到 localStorage`);
    }
  });

  it('新增的 .tsx 不含硬寫中文介面字串', () => {
    const files = [
      'src/components/islands/shirakawa/ShirakawaKasetsuDialog.tsx',
      'src/components/islands/shirakawa/ShirakawaStampCard.tsx',
      'src/components/islands/shirakawa/ShirakawaCertificateModal.tsx',
      'src/components/islands/shirakawa/ShirakawaContextPill.tsx',
      'src/components/islands/shirakawa/ShirakawaFormulaCard.tsx',
      'src/components/islands/shirakawa/ShirakawaBusPanel.tsx',
      'src/components/islands/shirakawa/ShirakawaHud.tsx',
      'src/components/islands/shirakawa/ShirakawaIslandPage.tsx',
    ];
    for (const path of files) {
      const code = stripComments(read(path));
      assert.equal(hasChinese(code), false, `${path} 有硬寫中文`);
    }
  });
});

describe('印章卡、證書與介面文案雙語零殘留', () => {
  it('六枚點燈印章依站號排列，金色印章另計', () => {
    assert.equal(SHIRAKAWA_STAMPS.length, 6);
    assert.deepEqual(SHIRAKAWA_STAMPS.map((stamp) => stamp.station), [1, 2, 3, 4, 5, 6]);
    for (const stamp of SHIRAKAWA_STAMPS) {
      assert.equal(hasChinese(stamp.nameEn), false, `${stamp.nameZh} 英文名稱含中文`);
      assert.ok(stamp.sealJa.length > 0);
    }
    assert.equal(hasChinese(SHIRAKAWA_GOLD_STAMP.nameEn), false);
  });

  it('紀念證書資料中英成對，英文沒有中文殘留', () => {
    assert.equal(hasChinese(SHIRAKAWA_CERTIFICATE.titleEn), false);
    assert.equal(hasChinese(SHIRAKAWA_CERTIFICATE.eyebrowEn), false);
    assert.equal(hasChinese(SHIRAKAWA_CERTIFICATE.descriptionEn), false);
    assert.equal(hasChinese(SHIRAKAWA_CERTIFICATE.sectionCopyEn), false);
    assert.equal(hasChinese(SHIRAKAWA_CERTIFICATE.lockedHintEn), false);
    assert.equal(hasChinese(SHIRAKAWA_CERTIFICATE.statusEn), false);
    assert.equal(SHIRAKAWA_CERTIFICATE.reviewHref, '/shirakawa');
  });

  it('英文介面文案沒有中文殘留，中英都不得出現開發術語', () => {
    const offenders = collectStrings(SHIRAKAWA_COPY.en).filter(hasChinese);
    assert.deepEqual(offenders, []);
    const forbidden = ['沙盒', '幕次', 'Sandbox', 'sandbox'];
    for (const locale of ['zh', 'en'] as const) {
      for (const value of collectStrings(SHIRAKAWA_COPY[locale])) {
        for (const word of forbidden) {
          assert.equal(value.includes(word), false, `${locale} 文案含開發術語：${value}`);
        }
        assert.equal(/\bAct\b/.test(value), false, `${locale} 文案含 Act：${value}`);
      }
    }
  });

  it('語音 credit 依腳本列齊六條聲線，選單可展開', () => {
    assert.deepEqual(SHIRAKAWA_VOICE_CREDITS.map((credit) => credit.voice), [
      '水巻咲', 'ろてじん', 'AI声優-金苗', '阿井田 茂', '中2', 'fumifumi',
    ]);
    const menu = read('src/components/islands/shirakawa/ShirakawaMenu.tsx');
    assert.match(menu, /SHIRAKAWA_VOICE_CREDITS/);
    assert.match(menu, /copy\.menuCreditLabel/);
    assert.equal(hasChinese(SHIRAKAWA_COPY.en.menuCreditLabel), false);
    assert.equal(hasChinese(SHIRAKAWA_COPY.en.creditNote), false);
  });

  it('玩家可見的印章與旅途站點字串符合規格', () => {
    assert.equal(SHIRAKAWA_COPY.zh.stampCardLabel, '點燈印章');
    assert.equal(SHIRAKAWA_COPY.zh.stampCardProgress, '點燈印章 {current} / {total}');
    assert.equal(SHIRAKAWA_COPY.zh.npcStationProgress, '旅途站點 {current} / {total}');
    assert.equal(SHIRAKAWA_COPY.zh.replayVoice, '重聽語音');
    assert.equal(SHIRAKAWA_COPY.zh.title, '白川鄉・合掌村實境體驗');
    assert.equal(SHIRAKAWA_COPY.en.title, 'Shirakawa-go Winter Immersion');
  });
});
