/**
 * 戀愛心動島日文語音檔清單（純資料）。
 *
 * 播放鍵為 `public/audio/love/{npcId}/{lineId}.mp3`，由
 * `scripts/generate-love-voice.mts` 批次生成；清單同時供單元測試確認
 * 每個播放鍵都有真實錄音，避免退回瀏覽器 speechSynthesis 機械音。
 */
import { LOVE_SCENARIOS } from './dialogues';
import { loveFirstMeetingFor } from './firstMeetings';
import { LOVE_GIFT_PLAIN_REPLY, LOVE_GIFT_PREFERENCES } from './gifts';
import { LOVE_BUBBLE_GREETINGS, LOVE_NPC_BUBBLE_QUOTES } from './loveNpcQuotes';
import { LOVE_NPCS } from './npcs';
import type { LoveNpcId } from '../../features/love/types';

/** 預錄檔無法即時替換玩家稱呼，統一以名片預設值錄製。 */
export const LOVE_VOICE_PLAYER_NAME = '旅人さん';

export type LoveVoiceLine = {
  npcId: LoveNpcId;
  lineId: string;
  text: string;
};

export function loveVoiceLinePath(npcId: LoveNpcId, lineId: string): string {
  return `/audio/love/${npcId}/${lineId}.mp3`;
}

function spoken(text: string): string {
  return text.replace(/\{playerName\}/g, LOVE_VOICE_PLAYER_NAME).trim();
}

/** 蒐集初次見面、對話、氣泡台詞、問候語與送禮感謝，組成播放器實際會請求的檔案清單。 */
export function buildLoveVoiceManifest(): LoveVoiceLine[] {
  const lines: LoveVoiceLine[] = [];
  const push = (npcId: LoveNpcId, lineId: string, text: string) => {
    const value = spoken(text);
    if (value) lines.push({ npcId, lineId, text: value });
  };

  for (const npc of LOVE_NPCS) {
    push(npc.id, 'greeting', npc.lineKanji);
    for (const intro of loveFirstMeetingFor(npc.id)) push(npc.id, intro.id, intro.ja);
    for (const scenario of LOVE_SCENARIOS.filter((entry) => entry.npcId === npc.id)) {
      push(npc.id, scenario.id, scenario.situationJa.kanji);
      for (const option of scenario.options) push(npc.id, option.id, option.replyJa);
    }
    for (const greeting of [...LOVE_BUBBLE_GREETINGS.day, ...LOVE_BUBBLE_GREETINGS.night]) {
      push(npc.id, greeting.id, greeting.ja);
    }
    for (const quote of LOVE_NPC_BUBBLE_QUOTES[npc.id] ?? []) push(npc.id, quote.id, quote.ja);
    push(npc.id, 'gift-preferred', LOVE_GIFT_PREFERENCES[npc.id].reply.ja);
    push(npc.id, 'gift-plain', LOVE_GIFT_PLAIN_REPLY.ja);
  }
  return lines;
}
