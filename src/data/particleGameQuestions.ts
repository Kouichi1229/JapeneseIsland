/**
 * 助詞小遊戲題庫（2026-12-22 站長早餐原案定版）。
 *
 * 純資料層：只存句子、挖空、選項、正解、場景 id 與對應 grammarId，
 * 不得引入 React 或瀏覽器 API。玩家看到的解釋文案一律由美術模組的
 * PARTICLE_SCENE_EXPLANATIONS 依 sceneId 提供，這裡刻意不重複存一份。
 *
 * 文法條目只有 particle-1（は）、particle-2（が）、particle-3（に／で）存在；
 * を／へ 沒有既有條目，grammarByChoice 填 null，答對只給分數與金幣。
 */

export type ParticleGroup = 'wa-ga' | 'ni-de' | 'wo-ga' | 'he-ni';

export type ParticleChoice = 'は' | 'が' | 'に' | 'で' | 'を' | 'へ';

/** 與 ParticleGameScenes 的 ParticleSceneId 同構；元件呼叫時由 TS 檢查可賦值性。 */
export type ParticleGameSceneId =
  | 'q1-idle' | 'q1-ok' | 'q1-ng'
  | 'q2-idle' | 'q2-ok' | 'q2-ng'
  | 'q3-idle' | 'q3-ok' | 'q3-ng'
  | 'q4-idle' | 'q4-ok' | 'q4-ng'
  | 'q5-idle' | 'q5-ok' | 'q5-ng'
  | 'q6-idle' | 'q6-ok' | 'q6-ng'
  | 'q7-idle' | 'q7-ok' | 'q7-ng'
  | 'q8-idle' | 'q8-ok' | 'q8-ng'
  | 'q9-idle' | 'q9-ok' | 'q9-ng'
  | 'q10-idle' | 'q10-ok' | 'q10-ng'
  | 'q11-idle' | 'q11-he' | 'q11-ni'
  | 'q12-idle' | 'q12-ok' | 'q12-ng';

export interface ParticleGameQuestion {
  id: string;
  group: ParticleGroup;
  islandId: 'particle-island';
  /** 日文句子；`＿` 為挖空，可有多個（q2 兩格同答一個助詞）。 */
  japanese: string;
  chinese: string;
  choices: readonly ParticleChoice[];
  /** 選了就算答對的助詞（q11 へ／に 皆可）。 */
  acceptedChoices: readonly ParticleChoice[];
  /** 兩次都答錯時公布的正解。 */
  answer: ParticleChoice;
  idleSceneId: ParticleGameSceneId;
  /** 答對時依所選助詞演出的場景（q11 へ／に 各一景）。 */
  correctSceneIds: Partial<Record<ParticleChoice, ParticleGameSceneId>>;
  /** 選錯時的搞笑後果場景；q11 沒有錯誤選項，故為 null。 */
  wrongSceneId: ParticleGameSceneId | null;
  /** 答對該助詞時點亮的文法；null 代表本島沒有對應條目（を／へ）。 */
  grammarByChoice: Partial<Record<ParticleChoice, string | null>>;
}

export const PARTICLE_GAME_QUESTIONS: readonly ParticleGameQuestion[] = [
  {
    id: 'q1',
    group: 'wa-ga',
    islandId: 'particle-island',
    japanese: '私＿学生です。',
    chinese: '我是學生。',
    choices: ['は', 'が'],
    acceptedChoices: ['は'],
    answer: 'は',
    idleSceneId: 'q1-idle',
    correctSceneIds: { は: 'q1-ok' },
    wrongSceneId: 'q1-ng',
    grammarByChoice: { は: 'particle-1' },
  },
  {
    id: 'q2',
    group: 'wa-ga',
    islandId: 'particle-island',
    japanese: '誰＿来ましたか。主役＿来ました。',
    chinese: '誰來了？主角來了。',
    choices: ['が', 'は'],
    acceptedChoices: ['が'],
    answer: 'が',
    idleSceneId: 'q2-idle',
    correctSceneIds: { が: 'q2-ok' },
    wrongSceneId: 'q2-ng',
    grammarByChoice: { が: 'particle-2' },
  },
  {
    id: 'q3',
    group: 'wa-ga',
    islandId: 'particle-island',
    japanese: '象＿鼻が長い。',
    chinese: '大象的鼻子很長。',
    choices: ['は', 'が'],
    acceptedChoices: ['は'],
    answer: 'は',
    idleSceneId: 'q3-idle',
    correctSceneIds: { は: 'q3-ok' },
    wrongSceneId: 'q3-ng',
    grammarByChoice: { は: 'particle-1' },
  },
  {
    id: 'q4',
    group: 'ni-de',
    islandId: 'particle-island',
    japanese: 'クジラは海＿泳いでいる。',
    chinese: '鯨魚在海裡游泳。',
    choices: ['に', 'で'],
    acceptedChoices: ['で'],
    answer: 'で',
    idleSceneId: 'q4-idle',
    correctSceneIds: { で: 'q4-ok' },
    wrongSceneId: 'q4-ng',
    grammarByChoice: { で: 'particle-3' },
  },
  {
    id: 'q5',
    group: 'ni-de',
    islandId: 'particle-island',
    japanese: '猫は屋根の上＿遊んでいる。',
    chinese: '貓在屋頂上玩。',
    choices: ['に', 'で'],
    acceptedChoices: ['で'],
    answer: 'で',
    idleSceneId: 'q5-idle',
    correctSceneIds: { で: 'q5-ok' },
    wrongSceneId: 'q5-ng',
    grammarByChoice: { で: 'particle-3' },
  },
  {
    id: 'q6',
    group: 'ni-de',
    islandId: 'particle-island',
    japanese: '本は机の上＿あります。',
    chinese: '書在桌上。',
    choices: ['に', 'で'],
    acceptedChoices: ['に'],
    answer: 'に',
    idleSceneId: 'q6-idle',
    correctSceneIds: { に: 'q6-ok' },
    wrongSceneId: 'q6-ng',
    grammarByChoice: { に: 'particle-3' },
  },
  {
    id: 'q7',
    group: 'ni-de',
    islandId: 'particle-island',
    japanese: '駅＿友達に会いました。',
    chinese: '在車站見到了朋友。',
    choices: ['に', 'で'],
    acceptedChoices: ['で'],
    answer: 'で',
    idleSceneId: 'q7-idle',
    correctSceneIds: { で: 'q7-ok' },
    wrongSceneId: 'q7-ng',
    grammarByChoice: { で: 'particle-3' },
  },
  {
    id: 'q8',
    group: 'wo-ga',
    islandId: 'particle-island',
    japanese: '音＿聞こえます。',
    chinese: '聽得見聲音。',
    choices: ['を', 'が'],
    acceptedChoices: ['が'],
    answer: 'が',
    idleSceneId: 'q8-idle',
    correctSceneIds: { が: 'q8-ok' },
    wrongSceneId: 'q8-ng',
    grammarByChoice: { が: 'particle-2' },
  },
  {
    id: 'q9',
    group: 'wo-ga',
    islandId: 'particle-island',
    japanese: '山＿見えます。',
    chinese: '看得見山。',
    choices: ['を', 'が'],
    acceptedChoices: ['が'],
    answer: 'が',
    idleSceneId: 'q9-idle',
    correctSceneIds: { が: 'q9-ok' },
    wrongSceneId: 'q9-ng',
    grammarByChoice: { が: 'particle-2' },
  },
  {
    id: 'q10',
    group: 'wo-ga',
    islandId: 'particle-island',
    japanese: 'ご飯＿食べました。',
    chinese: '吃了飯。',
    choices: ['を', 'が'],
    acceptedChoices: ['を'],
    answer: 'を',
    idleSceneId: 'q10-idle',
    correctSceneIds: { を: 'q10-ok' },
    wrongSceneId: 'q10-ng',
    grammarByChoice: { を: null },
  },
  {
    id: 'q11',
    group: 'he-ni',
    islandId: 'particle-island',
    japanese: '学校＿行きます。',
    chinese: '去學校。',
    choices: ['へ', 'に'],
    acceptedChoices: ['へ', 'に'],
    answer: 'に',
    idleSceneId: 'q11-idle',
    correctSceneIds: { へ: 'q11-he', に: 'q11-ni' },
    wrongSceneId: null,
    grammarByChoice: { へ: 'particle-3', に: 'particle-3' },
  },
  {
    id: 'q12',
    group: 'he-ni',
    islandId: 'particle-island',
    japanese: '電車は駅＿着きました。',
    chinese: '電車抵達車站了。',
    choices: ['へ', 'に'],
    acceptedChoices: ['に'],
    answer: 'に',
    idleSceneId: 'q12-idle',
    correctSceneIds: { に: 'q12-ok' },
    wrongSceneId: 'q12-ng',
    grammarByChoice: { に: 'particle-3' },
  },
];

export const PARTICLE_GAME_GROUPS: readonly ParticleGroup[] = ['wa-ga', 'ni-de', 'wo-ga', 'he-ni'];

/** 鯨魚擱淺題（q4）必出，且固定由 に／で 組抽中。 */
export const PARTICLE_WHALE_QUESTION_ID = 'q4';

export function getParticleQuestionById(id: string): ParticleGameQuestion | undefined {
  return PARTICLE_GAME_QUESTIONS.find((question) => question.id === id);
}
