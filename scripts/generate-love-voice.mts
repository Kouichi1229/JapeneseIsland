/**
 * 戀愛心動島六位角色日文語音批次生成腳本。
 *
 *   npm run audio:love            # 只補缺少的檔案
 *   npm run audio:love -- --force # 全部重新生成
 *   npm run audio:love -- --engine=edge
 *   npm run audio:love -- --force --only=momo/first-meeting-1,momo/first-meeting-4
 *
 * 引擎選擇：`auto`（預設）先探測本機 VOICEVOX ENGINE（127.0.0.1:50021），
 * 可用時依 data/love/voiceCredits.ts 的聲源庫生成；否則退回 edge-tts 的
 * 日文神經網路人聲。輸出 `public/audio/love/{characterId}/{lineId}.mp3`，
 * 檔名必須與 loveVoicePlayer 的播放鍵一致，否則播放器會退回 speechSynthesis。
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLoveVoiceManifest, ttsText } from '@/data/love/voiceLines';
import type { LoveNpcId } from '@/features/love/types';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_ROOT = join(ROOT, 'public/audio/love');
const VOICEVOX_ENGINE = process.env.VOICEVOX_ENGINE_URL ?? 'http://127.0.0.1:50021';

type LoveVoiceSource = {
  /** VOICEVOX 聲源庫名稱（對應 docs/CREDITS_VOICEVOX.md）。 */
  voicevoxName: string;
  /** edge-tts 備援神經人聲；服務端目前只穩定提供 Nanami（女）與 Keita（男）。 */
  edgeVoice: string;
  edgeRate: string;
  edgePitch: string;
};

const VOICE_SOURCES: Record<LoveNpcId, LoveVoiceSource> = {
  momo: { voicevoxName: '雨晴はう', edgeVoice: 'ja-JP-NanamiNeural', edgeRate: '+8%', edgePitch: '+12Hz' },
  kotoha: { voicevoxName: '冥鳴ひまり', edgeVoice: 'ja-JP-NanamiNeural', edgeRate: '-6%', edgePitch: '+2Hz' },
  reina: { voicevoxName: '東北きりたん', edgeVoice: 'ja-JP-NanamiNeural', edgeRate: '+2%', edgePitch: '+6Hz' },
  haru: { voicevoxName: '離途', edgeVoice: 'ja-JP-KeitaNeural', edgeRate: '-4%', edgePitch: '-2Hz' },
  ren: { voicevoxName: '玄野武宏', edgeVoice: 'ja-JP-KeitaNeural', edgeRate: '+4%', edgePitch: '+4Hz' },
  shion: { voicevoxName: '剣崎雌雄', edgeVoice: 'ja-JP-KeitaNeural', edgeRate: '-8%', edgePitch: '-14Hz' },
};

/** 各角色專屬高情感抑揚；套在 `/audio_query` 回傳的 JSON 後再送 `/synthesis`。 */
type VoicevoxTuning = {
  speedScale: number;
  pitchScale: number;
  intonationScale: number;
  pauseLengthScale: number;
};

const VOICE_TUNING: Record<LoveNpcId, VoicevoxTuning> = {
  momo: { speedScale: 1.12, pitchScale: 0.03, intonationScale: 1.60, pauseLengthScale: 0.85 },
  ren: { speedScale: 1.06, pitchScale: 0.01, intonationScale: 1.45, pauseLengthScale: 0.90 },
  kotoha: { speedScale: 0.90, pitchScale: 0.02, intonationScale: 1.40, pauseLengthScale: 1.15 },
  shion: { speedScale: 0.92, pitchScale: -0.02, intonationScale: 1.35, pauseLengthScale: 1.10 },
  reina: { speedScale: 0.98, pitchScale: 0.02, intonationScale: 1.50, pauseLengthScale: 1.00 },
  haru: { speedScale: 0.95, pitchScale: 0.01, intonationScale: 1.45, pauseLengthScale: 1.05 },
};

type VoicevoxStyle = { id: number; name: string };
type VoicevoxSpeaker = { name: string; styles: VoicevoxStyle[] };

async function probeVoicevox(): Promise<Map<string, number> | null> {
  try {
    const response = await fetch(`${VOICEVOX_ENGINE}/speakers`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!response.ok) return null;
    const speakers = (await response.json()) as VoicevoxSpeaker[];
    const byName = new Map<string, number>();
    for (const speaker of speakers) {
      const style = speaker.styles[0];
      if (style) byName.set(speaker.name, style.id);
    }
    return byName;
  } catch {
    return null;
  }
}

async function synthesizeVoicevox(text: string, styleId: number, target: string, tuning: VoicevoxTuning) {
  const spoken = ttsText(text);
  const query = await fetch(
    `${VOICEVOX_ENGINE}/audio_query?text=${encodeURIComponent(spoken)}&speaker=${styleId}`,
    { method: 'POST' },
  );
  if (!query.ok) throw new Error(`audio_query failed: ${query.status}`);
  const queryJson = { ...(await query.json()) as Record<string, unknown>, ...tuning };
  const audio = await fetch(`${VOICEVOX_ENGINE}/synthesis?speaker=${styleId}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(queryJson),
  });
  if (!audio.ok) throw new Error(`synthesis failed: ${audio.status}`);
  writeFileSync(target, Buffer.from(await audio.arrayBuffer()));
}

function edgeCommand(): string[] {
  try {
    execFileSync('edge-tts', ['--version'], { stdio: 'ignore' });
    return ['edge-tts'];
  } catch {
    return ['python3', '-m', 'edge_tts'];
  }
}

function synthesizeEdge(source: LoveVoiceSource, text: string, target: string) {
  const args = [
    ...edgeCommand(),
    '--voice', source.edgeVoice,
    `--rate=${source.edgeRate}`,
    `--pitch=${source.edgePitch}`,
    '--text', ttsText(text),
    '--write-media', target,
  ];
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      execFileSync(args[0], args.slice(1), { stdio: 'ignore' });
      return;
    } catch (error) {
      lastError = error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 900 * (attempt + 1));
    }
  }
  throw lastError;
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const engineArg = args.find((arg) => arg.startsWith('--engine='))?.split('=')[1] ?? 'auto';
  const onlyArg = args.find((arg) => arg.startsWith('--only='))?.split('=')[1];
  const only = onlyArg ? new Set(onlyArg.split(',').map((value) => value.trim()).filter(Boolean)) : null;
  const voicevox = engineArg === 'edge' ? null : await probeVoicevox();
  const engine = voicevox ? 'voicevox' : 'edge-tts';
  if (engineArg === 'voicevox' && !voicevox) {
    throw new Error(`VOICEVOX ENGINE 無法連線：${VOICEVOX_ENGINE}`);
  }

  const manifest = buildLoveVoiceManifest();
  let generated = 0;
  let skipped = 0;
  let filtered = 0;
  for (const line of manifest) {
    if (only && !only.has(`${line.npcId}/${line.lineId}`) && !only.has(line.lineId)) {
      filtered += 1;
      continue;
    }
    const source = VOICE_SOURCES[line.npcId];
    const target = join(OUT_ROOT, line.npcId, `${line.lineId}.mp3`);
    if (!force && existsSync(target) && statSync(target).size > 2048) {
      skipped += 1;
      continue;
    }
    mkdirSync(join(OUT_ROOT, line.npcId), { recursive: true });
    const styleId = voicevox?.get(source.voicevoxName);
    if (styleId !== undefined) {
      await synthesizeVoicevox(line.text, styleId, target, VOICE_TUNING[line.npcId]);
    } else {
      synthesizeEdge(source, line.text, target);
    }
    generated += 1;
    process.stdout.write(`\r${engine}: ${generated + skipped}/${manifest.length}`);
  }
  process.stdout.write(`\n完成：生成 ${generated} 個、略過 ${skipped} 個${filtered ? `、篩選略過 ${filtered} 個` : ''}（引擎 ${engine}）\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
