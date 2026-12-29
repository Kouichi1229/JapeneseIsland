import { OKINAWA_GRANDMA_ENCOUNTER, type OkinawaCasualScriptLine } from './grandmaEncounter';
import { KOKUSAI_DORI_CASUAL_NPCS } from './zoneKokusaiDori';

/** 老奶奶彩蛋全屏 CG 的語音檔名（`public/audio/okinawa/<voice>.mp3`）。 */
export const OKINAWA_GRANDMA_CG_VOICE_IDS = [
  'pokago-grandma_line-01',
  'pokago-grandma_line-02',
  'pokago-grandma_line-03',
  'pokago-grandma_line-04',
  'pokago-grandma_line-05',
  'pokago-grandma_question',
  'pokago-grandma_decline-reply',
  'pokago-grandma_help-ending',
] as const;

export type OkinawaGrandmaCgVoiceId = (typeof OKINAWA_GRANDMA_CG_VOICE_IDS)[number];

export const OKINAWA_GRANDMA_CG_IMAGE = '/images/okinawa/pokago-grandma-cg.jpg';
export const OKINAWA_GRANDMA_CG_AUDIO_DIR = '/audio/okinawa';

export type OkinawaGrandmaCgSpeaker = 'grandma' | 'traveler';

export interface OkinawaGrandmaCgBeat {
  /** 台詞穩定 ID，供語音接線表與測試比對。 */
  id: string;
  speaker: OkinawaGrandmaCgSpeaker;
  voice: OkinawaGrandmaCgVoiceId;
  line: OkinawaCasualScriptLine;
}

export interface OkinawaGrandmaCgScript {
  imageSrc: string;
  /** 開場：老奶奶邊滑手機邊打招呼。 */
  intro: OkinawaGrandmaCgBeat[];
  /** 提問：請教怎麼把球丟出去（選項出現前最後一句）。 */
  question: OkinawaGrandmaCgBeat;
  /** 兩個回應的文字；語音在選完後才播放對應分支。 */
  choices: Record<'help' | 'decline', OkinawaCasualScriptLine>;
  /** 溫柔教她：致謝 → 一起散步 → 黑糖糖果 → 每天都變開心。 */
  help: OkinawaGrandmaCgBeat[];
  /** 禮貌婉拒：老奶奶溫柔道別。 */
  decline: OkinawaGrandmaCgBeat[];
}

const grandmaLines = KOKUSAI_DORI_CASUAL_NPCS.find((npc) => npc.id === 'pokago-grandma')!.lines;

function grandmaBeat(id: string, voice: OkinawaGrandmaCgVoiceId, lineIndex: number): OkinawaGrandmaCgBeat {
  return { id, speaker: 'grandma', voice, line: grandmaLines[lineIndex] };
}

/** 語音檔的公開路徑；資料層只組字串，不碰瀏覽器 API。 */
export function okinawaGrandmaCgAudioSrc(voice: OkinawaGrandmaCgVoiceId): string {
  return `${OKINAWA_GRANDMA_CG_AUDIO_DIR}/${voice}.mp3`;
}

/**
 * 老奶奶彩蛋 CG 的完整腳本（純資料）。
 *
 * 語音與台詞一一對應：開場 line-01／02、提問 question、
 * 婉拒 decline-reply、結尾 help-ending，後續 epilogue 使用 line-03～05。
 */
export const OKINAWA_GRANDMA_CG_SCRIPT: OkinawaGrandmaCgScript = {
  imageSrc: OKINAWA_GRANDMA_CG_IMAGE,
  intro: [
    grandmaBeat('intro-greeting', 'pokago-grandma_line-01', 0),
    grandmaBeat('intro-phone', 'pokago-grandma_line-02', 1),
  ],
  question: {
    id: 'question-throw',
    speaker: 'grandma',
    voice: 'pokago-grandma_question',
    line: OKINAWA_GRANDMA_ENCOUNTER.question,
  },
  choices: {
    help: OKINAWA_GRANDMA_ENCOUNTER.choices.help,
    decline: OKINAWA_GRANDMA_ENCOUNTER.choices.decline,
  },
  help: [
    {
      id: 'help-ending',
      speaker: 'grandma',
      voice: 'pokago-grandma_help-ending',
      line: OKINAWA_GRANDMA_ENCOUNTER.helpEnding,
    },
    grandmaBeat('epilogue-walk', 'pokago-grandma_line-03', 2),
    grandmaBeat('epilogue-candy', 'pokago-grandma_line-04', 3),
    grandmaBeat('epilogue-taught', 'pokago-grandma_line-05', 4),
  ],
  decline: [
    {
      id: 'decline-reply',
      speaker: 'grandma',
      voice: 'pokago-grandma_decline-reply',
      line: OKINAWA_GRANDMA_ENCOUNTER.declineReply,
    },
  ],
};

/** 供 PR 語音接線表與測試使用：每句台詞都必須剛好對到一個 MP3。 */
export function okinawaGrandmaCgVoiceTable(script: OkinawaGrandmaCgScript = OKINAWA_GRANDMA_CG_SCRIPT) {
  return [
    ...script.intro,
    script.question,
    ...script.help,
    ...script.decline,
  ].map((beat) => ({
    id: beat.id,
    voice: beat.voice,
    speaker: beat.speaker,
    audioSrc: okinawaGrandmaCgAudioSrc(beat.voice),
  }));
}
