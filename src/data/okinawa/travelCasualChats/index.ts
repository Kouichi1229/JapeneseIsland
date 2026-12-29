import type { OkinawaTourZoneId } from '../tourZones';
import type { OkinawaCasualNpc, OkinawaCasualNpcId } from './types';
import { NAHA_AIRPORT_CASUAL_NPCS } from './zoneNahaAirport';
import { KOKUSAI_DORI_CASUAL_NPCS } from './zoneKokusaiDori';
import { SHURI_STREET_CASUAL_NPCS } from './zoneShuri';
import { SENAGAJIMA_CASUAL_NPCS } from './zoneSenagajima';
import { TAKETOMI_BEACH_CASUAL_NPCS } from './zoneTaketomi';

export * from './types';
export { OKINAWA_GRANDMA_ENCOUNTER, type OkinawaGrandmaChoice, type OkinawaCasualScriptLine } from './grandmaEncounter';
export {
  OKINAWA_GRANDMA_CG_AUDIO_DIR,
  OKINAWA_GRANDMA_CG_IMAGE,
  OKINAWA_GRANDMA_CG_SCRIPT,
  OKINAWA_GRANDMA_CG_VOICE_IDS,
  okinawaGrandmaCgAudioSrc,
  okinawaGrandmaCgVoiceTable,
  type OkinawaGrandmaCgBeat,
  type OkinawaGrandmaCgScript,
  type OkinawaGrandmaCgSpeaker,
  type OkinawaGrandmaCgVoiceId,
} from './grandmaCgScript';

/** 12 位自由對話 NPC，依五大觀光區順序排列（共 60 句輪替日常對話）。 */
export const OKINAWA_CASUAL_NPCS: OkinawaCasualNpc[] = [
  ...NAHA_AIRPORT_CASUAL_NPCS,
  ...KOKUSAI_DORI_CASUAL_NPCS,
  ...SHURI_STREET_CASUAL_NPCS,
  ...SENAGAJIMA_CASUAL_NPCS,
  ...TAKETOMI_BEACH_CASUAL_NPCS,
];

export const OKINAWA_CASUAL_NPC_BY_ID = new Map<string, OkinawaCasualNpc>(
  OKINAWA_CASUAL_NPCS.map((npc) => [npc.id, npc]),
);

/** 慢步老奶奶的固定 ID：專屬外觀與《ポカポカGO》彩蛋都靠這個比對。 */
export const OKINAWA_GRANDMA_NPC_ID: OkinawaCasualNpcId = 'pokago-grandma';

/** 60 句的來源：每位 NPC 5 句。 */
export const OKINAWA_CASUAL_LINES_PER_NPC = 5;
export const OKINAWA_CASUAL_CHAT_LINE_COUNT = OKINAWA_CASUAL_NPCS
  .reduce((total, npc) => total + npc.lines.length, 0);

export function findOkinawaCasualNpc(id: string): OkinawaCasualNpc | undefined {
  return OKINAWA_CASUAL_NPC_BY_ID.get(id);
}

export function okinawaCasualNpcsInZone(zoneId: OkinawaTourZoneId): OkinawaCasualNpc[] {
  return OKINAWA_CASUAL_NPCS.filter((npc) => npc.zoneId === zoneId);
}
