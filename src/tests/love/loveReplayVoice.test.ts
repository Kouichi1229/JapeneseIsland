import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { resolveLoveReplayTarget } from '@/features/love/selectors/loveReplayVoice';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('重聽語音目標解析（純函式）', () => {
  it('純閒聊模式只認當前純閒聊 ID，不會退回舊的 dailyChats／情境 ID', () => {
    const target = resolveLoveReplayTarget({
      npcId: 'haru',
      mode: 'casual',
      casualLineId: 'haru-casual-17',
      dailyLineId: 'haru-daily-3',
      scenarioLineId: 'haru-scenario-1',
    });
    assert.deepEqual(target, { npcId: 'haru', lineId: 'haru-casual-17', source: 'casual' });
  });

  it('純閒聊模式沒有當前台詞時回傳 null，絕不播上一句', () => {
    const target = resolveLoveReplayTarget({
      npcId: 'momo',
      mode: 'casual',
      casualLineId: null,
      dailyLineId: 'momo-daily-2',
      scenarioLineId: 'momo-scenario-1',
    });
    assert.equal(target, null);
  });

  it('日常閒聊與情境練習各自只認自己的台詞 ID', () => {
    const daily = resolveLoveReplayTarget({
      npcId: 'ren',
      mode: 'daily',
      casualLineId: 'ren-casual-5',
      dailyLineId: 'ren-daily-1',
      scenarioLineId: 'ren-scenario-4',
    });
    assert.deepEqual(daily, { npcId: 'ren', lineId: 'ren-daily-1', source: 'daily' });

    const scenario = resolveLoveReplayTarget({
      npcId: 'ren',
      mode: 'scenario',
      casualLineId: 'ren-casual-5',
      dailyLineId: 'ren-daily-1',
      scenarioLineId: 'ren-scenario-4',
    });
    assert.deepEqual(scenario, { npcId: 'ren', lineId: 'ren-scenario-4', source: 'scenario' });
  });

  it('空白或空字串的台詞 ID 一律視為沒有台詞', () => {
    for (const empty of ['', null, undefined]) {
      assert.equal(resolveLoveReplayTarget({ npcId: 'shion', mode: 'scenario', scenarioLineId: empty }), null);
      assert.equal(resolveLoveReplayTarget({ npcId: 'shion', mode: 'daily', dailyLineId: empty }), null);
      assert.equal(resolveLoveReplayTarget({ npcId: 'shion', mode: 'casual', casualLineId: empty }), null);
    }
  });
});

describe('對話框重聽語音接線', () => {
  const dialog = read('src/components/world/love/LoveNpcDialog.tsx');
  const hook = read('src/features/love/hooks/useLoveReplayVoice.ts');
  const casual = read('src/components/world/love/LoveCasualChatPanel.tsx');
  const daily = read('src/components/world/love/LoveDailyChatPanel.tsx');
  const scenario = read('src/components/world/love/LoveScenarioPanel.tsx');

  it('對話框在次數用完後把模式切到純閒聊並共用同一顆 onReplayVoice', () => {
    assert.match(dialog, /const casualMode = mode === 'daily' && remaining === 0;/);
    assert.match(dialog, /useLoveReplayVoice\(\{/);
    assert.match(dialog, /onCasualLineShown=\{setCasualLine\}/);
    assert.match(dialog, /onReplayVoice=\{onReplayVoice\}/);
  });

  it('情境面板的「重聽語音」由對話框統一分派，不自行猜測台詞', () => {
    assert.match(scenario, /onClick=\{onReplayVoice\}/);
    assert.match(scenario, /onVoiceLine\(\{ id: target\.id, text \}\)/);
    assert.match(dialog, /onVoiceLine=\{setVoiceLine\}/);
  });

  it('純閒聊面板把正在顯示的那一句交給對話框，而不是自己猜 ID', () => {
    assert.match(casual, /onReplayVoice\(\{ id: chat\.id, lineJa: chat\.lineJa \}\)/);
    assert.match(casual, /onLineShown\?\.\(\{ id: entry\.id, lineJa: entry\.lineJa \}\);/);
    assert.equal(/LoveDailyChat/.test(casual), false);
  });

  it('日常面板在換到純閒聊時仍回報純閒聊台詞，並轉交對話框統一播放', () => {
    assert.match(daily, /onLineShown=\{onCasualLineShown\}/);
    assert.match(daily, /onReplayVoice\(\{ id: chat\.id, lineJa: chat\.lineJa \}\)/);
  });

  it('Hook 在純閒聊模式下以 casual 模式解析，帶入面板提供的當前台詞', () => {
    assert.match(hook, /mode: casualMode \? 'casual' : mode/);
    assert.match(hook, /casualLineId: line\?\.id \?\? casualLine\?\.id/);
  });
});
