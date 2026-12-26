/**
 * 戀愛心動島日文語音檔清單（純資料）。
 *
 * 播放鍵為 `public/audio/love/{npcId}/{lineId}.mp3`，由
 * `scripts/generate-love-voice.mts` 批次生成；清單同時供單元測試確認
 * 每個播放鍵都有真實錄音，避免退回瀏覽器 speechSynthesis 機械音。
 */
import { LOVE_CASUAL_CHATS } from './casualChats';
import { LOVE_SCENARIOS } from './dialogues';
import { LOVE_DAILY_CHATS } from './dailyChats';
import { LOVE_HEART_EVENTS } from './heartEvents';
import { loveFirstMeetingFor } from './firstMeetings';
import { LOVE_GIFT_PLAIN_REPLY, LOVE_GIFT_PREFERENCES } from './gifts';
import { LOVE_BUBBLE_GREETINGS, LOVE_NPC_BUBBLE_QUOTES } from './loveNpcQuotes';
import { LOVE_NPCS } from './npcs';
import type { LoveNpcId } from './types';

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

/** 新版台詞只唸純粹台詞本體：整段移除 `{playerName}` 與緊接的頓號。 */
export function stripLovePlayerName(text: string): string {
  return text.replace(/\{playerName\}[、，,\s]*/g, '').replace(/^[、，,\s]+/, '').trim();
}

/**
 * 送給 TTS 引擎前的正規化：字幕可以維持 `MOMO`，但日文聲優要唸成 `モモ`。
 * 對玩家的第二人稱「君」一律唸成平假名「きみ」，但接在漢字／片假名名字後的
 * 「〜君」（例如「田中君」＝くん）保持原樣，避免把稱謂誤唸成きみ。
 * 只修正上述讀音並收斂半形空白；`、……！？〜` 等全形停頓符號原樣保留，
 * 讓 VOICEVOX 依韻律自然斷句。
 */
export function ttsText(text: string): string {
  return text
    .replace(/MOMO/gi, 'モモ')
    .replace(/(^|[^\p{Script=Han}\p{Script=Katakana}])君/gu, (_match, prefix: string) => `${prefix}きみ`)
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/** 蒐集初次見面、對話、日常閒聊、純閒聊、心動劇場、氣泡台詞與送禮感謝的檔案清單。 */
export function buildLoveVoiceManifest(): LoveVoiceLine[] {
  const lines: LoveVoiceLine[] = [];
  const push = (npcId: LoveNpcId, lineId: string, text: string) => {
    const value = spoken(text);
    if (value) lines.push({ npcId, lineId, text: value });
  };
  const pushPure = (npcId: LoveNpcId, lineId: string, text: string) => {
    const value = stripLovePlayerName(text);
    if (value) lines.push({ npcId, lineId, text: value });
  };

  for (const npc of LOVE_NPCS) {
    push(npc.id, 'greeting', npc.lineKanji);
    for (const intro of loveFirstMeetingFor(npc.id)) push(npc.id, intro.id, intro.ja);
    // 新擴充情境尚無 VOICEVOX 預錄檔，先由瀏覽器日文 TTS 朗讀（hasVoice: false）。
    for (const scenario of LOVE_SCENARIOS.filter((entry) => entry.npcId === npc.id && entry.hasVoice !== false)) {
      push(npc.id, scenario.id, scenario.situationJa.kanji);
      for (const option of scenario.options) push(npc.id, option.id, option.replyJa);
    }
    for (const chat of LOVE_DAILY_CHATS.filter((entry) => entry.npcId === npc.id)) {
      pushPure(npc.id, chat.id, chat.lineJa);
      for (const option of chat.options) pushPure(npc.id, option.id, option.replyJa);
    }
    // 純閒聊 192 句（6 角色 × 32）：`npm run audio:love` 會依此清單增量生成。
    for (const casual of LOVE_CASUAL_CHATS.filter((entry) => entry.npcId === npc.id)) {
      pushPure(npc.id, casual.id, casual.lineJa);
    }
    for (const event of LOVE_HEART_EVENTS.filter((entry) => entry.npcId === npc.id)) {
      for (const line of event.lines) pushPure(npc.id, line.id, line.ja);
      for (const option of event.options) pushPure(npc.id, option.id, option.replyJa);
      pushPure(npc.id, `${event.id}-close`, event.closing.ja);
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
