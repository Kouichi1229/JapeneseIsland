/**
 * 白川鄉冬夜 NPC 配音 credit（《specs/shirakawa-kasetsu-script.md》語音台詞清單）。
 *
 * 玩家句不配音；NPC 由各自的 AI 聲優聲線演出，老爺爺與村長共用同一條聲線。
 * 選單裡的「語音 credit」會把這份清單整份列出。
 */
export interface ShirakawaVoiceCredit {
  roleZh: string;
  roleEn: string;
  /** 聲優名（原文，不翻譯）。 */
  voice: string;
  /** 對應的語音檔名前綴。 */
  files: string;
}

export const SHIRAKAWA_VOICE_CREDITS: readonly ShirakawaVoiceCredit[] = [
  { roleZh: '巴士站站員', roleEn: 'Bus station attendant', voice: '水巻咲', files: '1-1／1-2' },
  { roleZh: '展望台老爺爺・村長', roleEn: 'Observatory grandfather & village chief', voice: 'ろてじん', files: '2-1／2-2／7-1～7-10／7-correct／7-wrong' },
  { roleZh: '和田家女將', roleEn: 'Wada House hostess', voice: 'AI声優-金苗', files: '3-1／3-2' },
  { roleZh: '攝影師大叔', roleEn: 'Photographer uncle', voice: '阿井田 茂', files: '4-1／4-2' },
  { roleZh: '神社巫女', roleEn: 'Shrine maiden', voice: '中2', files: '5-1／5-2' },
  { roleZh: '橋邊朋友', roleEn: 'Bridge friend', voice: 'fumifumi', files: '6-1／6-2' },
];
