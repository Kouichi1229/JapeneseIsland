/**
 * 戀愛心動島 VOICEVOX 聲線設定與官方 Credit 資料（純資料層）。
 *
 * 預錄 MP3 尚未生成時，Web Speech API 會依 `pitch` / `rate` 模擬各角色氣質；
 * 官方利用規約要求顯示的 Credit 也集中在這裡，供 HUD 與命名卡共用。
 */
import type { LoveNpcId } from '../../features/love/types';

export type LoveVoiceProfile = {
  npcId: LoveNpcId;
  /** 官方規定的 Credit 標記。 */
  credit: string;
  voicevoxName: string;
  /** Web Speech API 備援音調。 */
  pitch: number;
  rate: number;
  timbreZh: string;
  timbreEn: string;
};

export const LOVE_VOICE_PROFILES: Record<LoveNpcId, LoveVoiceProfile> = {
  haru: {
    npcId: 'haru',
    credit: 'VOICEVOX:離途',
    voicevoxName: '離途',
    pitch: 1.02,
    rate: 0.95,
    timbreZh: '溫柔氣息感的聲音',
    timbreEn: 'A gentle, breathy young voice',
  },
  momo: {
    npcId: 'momo',
    credit: 'VOICEVOX:雨晴はう',
    voicevoxName: '雨晴はう',
    pitch: 1.25,
    rate: 1.05,
    timbreZh: '溫柔可愛的聲音',
    timbreEn: 'A soft, cute voice',
  },
  kotoha: {
    npcId: 'kotoha',
    credit: 'VOICEVOX:冥鳴ひまり',
    voicevoxName: '冥鳴ひまり',
    pitch: 1.1,
    rate: 0.92,
    timbreZh: '柔軟溫暖的聲音',
    timbreEn: 'A warm, gentle voice',
  },
  ren: {
    npcId: 'ren',
    credit: 'VOICEVOX:玄野武宏',
    voicevoxName: '玄野武宏',
    pitch: 0.95,
    rate: 1.0,
    timbreZh: '清爽青年音',
    timbreEn: 'A bright young male voice',
  },
  shion: {
    npcId: 'shion',
    credit: 'VOICEVOX:剣崎雌雄',
    voicevoxName: '剣崎雌雄',
    pitch: 0.82,
    rate: 0.9,
    timbreZh: '令人安心的沉穩男聲',
    timbreEn: 'A calm, reassuring deep voice',
  },
  reina: {
    npcId: 'reina',
    credit: 'VOICEVOX:東北きりたん',
    voicevoxName: '東北きりたん',
    pitch: 1.15,
    rate: 0.98,
    timbreZh: '清麗端莊的聲音',
    timbreEn: 'A clear, elegant voice',
  },
};

/** 依官方利用規約排列的 Credit 清單。 */
export const LOVE_VOICE_CREDITS: readonly string[] = [
  'VOICEVOX:雨晴はう',
  'VOICEVOX:玄野武宏',
  'VOICEVOX:冥鳴ひまり',
  'VOICEVOX:剣崎雌雄',
  'VOICEVOX:東北きりたん',
  'VOICEVOX:離途',
];

export function loveVoiceProfile(npcId: LoveNpcId): LoveVoiceProfile {
  return LOVE_VOICE_PROFILES[npcId];
}

/**
 * 隨附預錄檔實際使用的引擎。CI／沙盒沒有 VOICEVOX ENGINE，因此以 edge-tts
 * 的日文神經人聲先錄製；在本機啟動 VOICEVOX 後執行 `npm run audio:love -- --force`
 * 即可改用上表聲源庫重錄，Credit 標示才完全對應 VOICEVOX 素材。
 */
export const LOVE_VOICE_BUNDLED_ENGINE_NOTE =
  '本次隨附的日文語音以 Microsoft Edge 神經網路 TTS（ja-JP）預先生成；在本機啟動 VOICEVOX ENGINE 後執行 npm run audio:love，即會改用上表聲源庫重新錄製。';
