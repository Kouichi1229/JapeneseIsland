import { CHAPTER_1_ID, CHAPTER_2_ID, CHAPTER_3_ID } from '../../utils/vocabRpg/constants';

/** 島嶼主頁的戰區分頁：低階新手村、中階古都、高階神域、JLPT 模擬試卷。 */
export type VocabRpgZoneId = 'low' | 'mid' | 'high' | 'mock';

export interface VocabRpgZoneDef {
  id: VocabRpgZoneId;
  /** 對應章節。 */
  chapterId: string | null;
  tabKey: string;
  chapterNameKey: string;
  chapterLevelKey: string;
  /** 章節別名（英文模式仍以字典鍵輸出，不寫死中文）。 */
  chapterDescKey: string;
  available: boolean;
}

export const VOCAB_RPG_ZONES: VocabRpgZoneDef[] = [
  {
    id: 'low',
    chapterId: CHAPTER_1_ID,
    tabKey: 'vrpg.zone.lowTab',
    chapterNameKey: 'vrpg.island.chapterName',
    chapterLevelKey: 'vrpg.island.chapterLevel',
    chapterDescKey: 'vrpg.island.description',
    available: true,
  },
  {
    id: 'mid',
    chapterId: CHAPTER_2_ID,
    tabKey: 'vrpg.zone.midTab',
    chapterNameKey: 'vrpg.island.chapter2Name',
    chapterLevelKey: 'vrpg.island.chapter2Level',
    chapterDescKey: 'vrpg.island.chapter2Desc',
    available: true,
  },
  {
    id: 'high',
    chapterId: CHAPTER_3_ID,
    tabKey: 'vrpg.zone.highTab',
    chapterNameKey: 'vrpg.island.chapter3Name',
    chapterLevelKey: 'vrpg.island.chapter3Level',
    chapterDescKey: 'vrpg.island.chapter3Desc',
    available: true,
  },
  {
    id: 'mock',
    chapterId: null,
    tabKey: 'vrpg.zone.mockTab',
    chapterNameKey: 'vrpg.island.mockName',
    chapterLevelKey: 'vrpg.island.mockLevel',
    chapterDescKey: 'vrpg.mock.lobbySubtitle',
    available: true,
  },
];

export function zoneDefOf(zone: VocabRpgZoneId): VocabRpgZoneDef {
  return VOCAB_RPG_ZONES.find((entry) => entry.id === zone) ?? VOCAB_RPG_ZONES[0];
}
