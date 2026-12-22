export type KaraokeTranslationStatus = 'available' | 'pending';

export interface KaraokeSongEn {
  description: string;
  segmentLabel: string;
  status: KaraokeTranslationStatus;
  /** Only verified translations are published. Empty means the line stays pending. */
  lines: Record<number, string>;
}

/**
 * Karaoke lyric translations are deliberately conservative. The repository has
 * no verified English translations for these excerpts, so every line is marked
 * pending instead of inventing a translation. Add a line here only after a human
 * has checked it against the official lyrics.
 */
export const karaokeEn: Record<string, KaraokeSongEn> = {
  'toki-no-nagare-ni-mi-wo-makase': {
    description: 'Teresa Teng’s Showa classic, loved across Asia. Long vowels and a slow pace make it the best first song for singing along.',
    segmentLabel: 'Chorus (from about 0:53)',
    status: 'pending',
    lines: {},
  },
  'first-love': {
    description: 'The title track of Japan’s best-selling album. The melody is slow and the vocabulary is everyday, with an easy first verse before the chorus.',
    segmentLabel: 'First verse (from about 0:22)',
    status: 'pending',
    lines: {},
  },
  'nada-sousou': {
    description: 'The Okinawan phrase “nada sousou” means tears falling steadily. The long sanshin melody is good for practising the te-form and giving/receiving.',
    segmentLabel: 'First verse (from about 0:29)',
    status: 'pending',
    lines: {},
  },
  lemon: {
    description: 'The theme song of the drama Unnatural and a landmark of Japan’s streaming era. Short, repeated chorus lines are good for 〜さえ and 〜までは.',
    segmentLabel: 'Chorus (from about 1:04)',
    status: 'pending',
    lines: {},
  },
  marigold: {
    description: 'A fixture of wedding and summer playlists. The timeline follows the official MV’s Japanese subtitles, so click a line to replay it.',
    segmentLabel: 'Chorus (from about 1:03)',
    status: 'pending',
    lines: {},
  },
  bansanka: {
    description: 'A breakout song by 18-year-old singer-songwriter tuki. The chorus is fast; catch the beat in rhythm mode first, then switch to microphone mode.',
    segmentLabel: 'Chorus (from about 0:37)',
    status: 'pending',
    lines: {},
  },
  'roleplaying-life': {
    description: 'A lyrical rock song by Luov. The chorus turns “role-playing” and “being needed” into confessions at a medium pace — good for Mode B and N4 coordination.',
    segmentLabel: 'Chorus (from about 0:47)',
    status: 'pending',
    lines: {},
  },
  'chiisana-koi-no-uta': {
    description: 'MONGOL800’s signature song, with clear diction in the Amatsuki cover. The bright chorus is good for rhythm-mode practice.',
    segmentLabel: 'Chorus (from about 1:11)',
    status: 'pending',
    lines: {},
  },
  suiheisen: {
    description: 'A back number ballad in the Kohamiru cover. The chorus has long lines; follow the subtitle breaks before singing.',
    segmentLabel: 'Chorus (from about 1:07)',
    status: 'pending',
    lines: {},
  },
  mabataki: {
    description: 'A back number wedding classic in the Kohamiru cover. The slow chorus is good for N3 patterns such as とは and ながら.',
    segmentLabel: 'Chorus (from about 4:02)',
    status: 'pending',
    lines: {},
  },
  'yume-tourou': {
    description: 'The theme of Your Name in the Kohamiru cover. The opening four lines are short with clear breaths — easy for a first sing-along.',
    segmentLabel: 'Opening (from about 0:01)',
    status: 'pending',
    lines: {},
  },
  'shitsuren-song-takusan-kiite': {
    description: 'A signature song by riria, ending theme of the anime Summer Time Rendering. The chorus turns heartbreak into love songs at a medium pace, good for N3 〜ないで and 〜ても.',
    segmentLabel: 'Chorus (from about 0:54)',
    status: 'pending',
    lines: {},
  },
  'akai-sweet-pea': {
    description: 'A Showa classic by Seiko Matsuda with lyrics by Takashi Matsumoto. Slow with long vowels, good for N4 〜に乗って and 〜ても.',
    segmentLabel: 'Verse (from about 0:23)',
    status: 'pending',
    lines: {},
  },
  ito: {
    description: 'Miyuki Nakajima’s classic ballad in Yuuri’s acoustic cover. The chorus writes human connections as vertical and horizontal threads — good for N3 long-line phrasing.',
    segmentLabel: 'Chorus (from about 2:46)',
    status: 'pending',
    lines: {},
  },
  'dry-flower': {
    description: 'Yuuri’s heartbreak ballad in an acoustic duet version. The verse uses everyday conversation after a breakup, good for N3 〜ば and 〜ばかり.',
    segmentLabel: 'Verse (from about 0:15)',
    status: 'pending',
    lines: {},
  },
  arigatou: {
    description: 'Ikimonogakari’s national ballad in the Kitadani Ruki cover. The opening four lines are steady and clear, good for N4 〜て, 〜けど and giving/receiving.',
    segmentLabel: 'Opening (from about 0:01)',
    status: 'pending',
    lines: {},
  },
};
