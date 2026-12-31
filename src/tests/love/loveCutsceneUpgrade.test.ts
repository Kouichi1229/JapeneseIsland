import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import sharp from 'sharp';
import { LOVE_DAILY_CHATS } from '@/data/love/dailyChats';
import { LOVE_HEART_EVENTS } from '@/data/love/heartEvents';
import { ttsText } from '@/data/love/voiceLines';
import { loveReactionEmotion } from '@/features/love/selectors/loveEmotion';
import { LOVE_NPC_IDS } from '@/features/love/types';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const IMAGE_DIR = join(ROOT, 'public/images/love');
const EMOTIONS = ['normal', 'blush', 'surprise', 'sad'] as const;

describe('扣分選項自動切換 sad 失落立繪', () => {
  it('-5／-10 一律回傳 sad，加分或普通回應沿用原表情', () => {
    assert.equal(loveReactionEmotion(-5, 'surprise'), 'sad');
    assert.equal(loveReactionEmotion(-10, 'blush'), 'sad');
    assert.equal(loveReactionEmotion(15, 'blush'), 'blush');
    assert.equal(loveReactionEmotion(5, 'normal'), 'normal');
  });

  it('日常聊天與心動劇場的踩雷選項資料都已標記 sad', () => {
    for (const chat of LOVE_DAILY_CHATS) {
      for (const option of chat.options) {
        if (option.delta < 0) assert.equal(option.emotion, 'sad', option.id);
        else assert.notEqual(option.emotion, 'sad', option.id);
      }
    }
    for (const event of LOVE_HEART_EVENTS) {
      for (const option of event.options) {
        if (option.delta < 0) assert.equal(option.emotion, 'sad', option.id);
        else assert.notEqual(option.emotion, 'sad', option.id);
      }
    }
  });

  it('對話面板與劇場都透過 loveReactionEmotion 連動立繪並播放 heart_down', () => {
    for (const file of ['LoveDailyChatPanel.tsx', 'LoveScenarioPanel.tsx', 'HeartEventCutscene.tsx']) {
      const source = read(`src/components/world/love/${file}`);
      assert.match(source, /loveReactionEmotion/, file);
      assert.match(source, /heart_down/, file);
    }
  });
});

describe('24 張立繪皆為去背透明 PNG', () => {
  it('六位角色 × 四種表情共 24 張 PNG，且不再有白底 JPG', () => {
    const files = readdirSync(IMAGE_DIR);
    assert.deepEqual(files.filter((name) => name.endsWith('.jpg')), []);
    for (const npcId of LOVE_NPC_IDS) {
      for (const emotion of EMOTIONS) {
        assert.ok(existsSync(join(IMAGE_DIR, `${npcId}_${emotion}.png`)), `${npcId}_${emotion}.png 缺少`);
      }
    }
    assert.equal(files.filter((name) => name.endsWith('.png')).length, 24);
  });

  it('四角完全透明，且人物本體仍有不透明像素', async () => {
    for (const npcId of LOVE_NPC_IDS) {
      for (const emotion of EMOTIONS) {
        const { data, info } = await sharp(join(IMAGE_DIR, `${npcId}_${emotion}.png`))
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        const alphaAt = (x: number, y: number) => data[(y * info.width + x) * 4 + 3];
        const corners = [
          alphaAt(0, 0),
          alphaAt(info.width - 1, 0),
          alphaAt(0, info.height - 1),
          alphaAt(info.width - 1, info.height - 1),
        ];
        assert.deepEqual(corners, [0, 0, 0, 0], `${npcId}_${emotion} 四角未去背`);
        let opaque = 0;
        for (let index = 3; index < data.length; index += 4) if (data[index] > 200) opaque += 1;
        assert.ok(opaque > 10_000, `${npcId}_${emotion} 人物本體疑似被誤刪`);
      }
    }
  });
});

describe('TTS 正規化與 VOICEVOX 高情感參數', () => {
  it('字幕 MOMO 送進 TTS 前轉成片假名モモ', () => {
    assert.equal(ttsText('初めまして、あたしはMOMOだよー！'), '初めまして、あたしはモモだよー！');
    assert.equal(ttsText("MOMOの名前、覚えておいてよね"), 'モモの名前、覚えておいてよね');
  });

  it('全形語氣停頓符號原樣保留', () => {
    const line = 'えっと、……そう、なんだ！？　うれしい〜';
    const spoken = ttsText(line);
    for (const mark of ['、', '……', '！', '？', '〜']) assert.ok(spoken.includes(mark), `缺少 ${mark}`);
  });

  it('generate-love-voice 依角色套用 intonationScale 與 pauseLengthScale', () => {
    const script = read('scripts/generate-love-voice.mts');
    assert.match(script, /const VOICE_TUNING: Record<LoveNpcId, VoicevoxTuning>/);
    assert.match(script, /momo: \{ speedScale: 1\.12, pitchScale: 0\.03, intonationScale: 1\.60, pauseLengthScale: 0\.85 \}/);
    assert.match(script, /ren: \{ speedScale: 1\.06, pitchScale: 0\.01, intonationScale: 1\.45, pauseLengthScale: 0\.90 \}/);
    assert.match(script, /kotoha: \{ speedScale: 0\.90, pitchScale: 0\.02, intonationScale: 1\.40, pauseLengthScale: 1\.15 \}/);
    assert.match(script, /shion: \{ speedScale: 0\.92, pitchScale: -0\.02, intonationScale: 1\.35, pauseLengthScale: 1\.10 \}/);
    assert.match(script, /reina: \{ speedScale: 0\.98, pitchScale: 0\.02, intonationScale: 1\.50, pauseLengthScale: 1\.00 \}/);
    assert.match(script, /haru: \{ speedScale: 0\.95, pitchScale: 0\.01, intonationScale: 1\.45, pauseLengthScale: 1\.05 \}/);
    assert.match(script, /const queryJson = \{ \.\.\.\(await query\.json\(\)\) as Record<string, unknown>, \.\.\.tuning \};/);
    assert.match(script, /JSON\.stringify\(queryJson\)/);
    assert.match(script, /ttsText\(text\)/);
  });
});

describe('心動劇場專屬 BGM 與 3D 實景演出', () => {
  it('進入劇場淡出日常曲、淡入 love_event_theme，結束後接回日常曲', () => {
    const bgm = read('src/features/love/audio/loveAudioManager.ts');
    assert.match(bgm, /const EVENT_BGM_SRC = '\/audio\/love\/bgm\/love_event_theme\.mp3';/);
    assert.match(bgm, /export function startLoveEventBgm/);
    assert.match(bgm, /export function stopLoveEventBgm/);
    assert.match(bgm, /fadeChannelTo\(island, 0, fadeMs\)/);
    assert.match(bgm, /if \(event\.started\) switchToChannel\(event, 400, channelMix\(event\)/);
    assert.match(bgm, /fadeSynthTo\(island, 0\.0001/);

    const cutscene = read('src/components/world/love/HeartEventCutscene.tsx');
    assert.match(cutscene, /startLoveEventBgm\(\)/);
    assert.match(cutscene, /return \(\) => stopLoveEventBgm\(\)/);
  });

  it('劇場不再用全屏黑底，只保留 Letterbox 與 0.4s 轉場黑幕', () => {
    const cutscene = read('src/components/world/love/HeartEventCutscene.tsx');
    const css = read('src/styles/love.css');
    assert.match(cutscene, /const FADE_MS = 400;/);
    assert.match(cutscene, /love-heart-letterbox is-top/);
    assert.match(cutscene, /love-heart-portrait/);
    // 底部台詞框已抽成 LoveCutsceneDialog，並由純賞圖狀態 hidden 控制是否渲染。
    const dialog = read('src/components/world/love/LoveCutsceneDialog.tsx');
    assert.match(dialog, /love-heart-script/);
    assert.match(dialog, /if \(hidden\) return null;/);
    assert.match(cutscene, /<LoveCutsceneDialog/);
    assert.match(cutscene, /pureView/);
    assert.match(css, /\.love-heart-event \{[^}]*background: transparent;/);
    assert.match(css, /\.love-heart-fade \{[^}]*transition: opacity \.4s ease;/);
  });

  it('場景提供斜側方電影運鏡，且劇場中仍持續渲染 3D', () => {
    const scene = read('src/components/world/love/LoveIslandScene.tsx');
    const camera = read('src/components/world/love/LoveCutsceneCamera.tsx');
    const sandbox = read('src/components/world/love/LoveIslandSandbox.tsx');
    assert.match(scene, /heartCutscene/);
    assert.match(scene, /<LoveCutsceneCamera/);
    assert.match(camera, /camera\.position\.lerp\(desired\.current/);
    assert.match(camera, /Math\.sin\(time \* 0\.26\)/);
    // 分頁隱藏與彈窗凍結已由共用 IslandCanvas 依 paused／hidden 解析 frameloop。
    assert.match(sandbox, /<IslandCanvas/);
    assert.match(sandbox, /profile="love"/);
    assert.match(sandbox, /paused=\{frozen\}/);
    assert.match(sandbox, /heartCutscene=\{activeHeartEvent/);
  });
});

describe('ren.glb 下巴修復設定', () => {
  it('ren 使用 0.60 保留率並維持 512²＋Draco 壓縮流程', () => {
    const script = read('scripts/optimize-love-models.mjs');
    assert.match(script, /'ren\.glb': \{ ratio: 0\.6, error: 0\.002 \}/);
    assert.match(script, /resize: \[TEXTURE_SIZE, TEXTURE_SIZE\]/);
    assert.match(script, /draco\(\{ method: 'edgebreaker' \}\)/);
  });
});
