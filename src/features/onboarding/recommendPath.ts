import { islands } from '../../data/islands';
import type { ActiveLocale } from '../../i18n/types';
import type {
  OnboardingAnswers,
  OnboardingDailyMinutes,
  OnboardingGoal,
  OnboardingLevel,
  OnboardingRecommendation,
} from './types';

const ISLAND_IDS = new Set(islands.map((island) => island.id));

/** 由易到難的固定順序：基礎 → 文化 → 語意 → 秘境。 */
export const ISLAND_DIFFICULTY_ORDER = [
  'kana-island',
  'particle-island',
  'verb-island',
  'adjective-island',
  'japan-geography',
  'traditional-crafts',
  'shrine-goshuin',
  'temple-joya',
  'knowledge-island',
  'reason-island',
  'contrast-island',
  'time-island',
  'condition-island',
  'conjecture-island',
  'extent-island',
  'onomatopoeia-island',
  'voice-island',
  'keigo-island',
  'n1-challenge-island',
  'photogenic-canal-island',
  'karaoke-island',
  'okinawa-island',
  'love-island',
  'vocab-rpg-island',
] as const;

const DIFFICULTY_INDEX = new Map<string, number>(
  ISLAND_DIFFICULTY_ORDER.map((id, index) => [id, index]),
);

export function islandDifficultyRank(islandId: string): number {
  return DIFFICULTY_INDEX.get(islandId) ?? Number.MAX_SAFE_INTEGER;
}

const PACE_TEXT: Record<OnboardingDailyMinutes, string> = {
  5: '每天 5 分鐘，一天一課慢慢累積',
  10: '每天 10 分鐘，剛好一天一課',
  20: '每天 20 分鐘，可以一島一課',
};

function resolveStartIsland(goal: OnboardingGoal, level: OnboardingLevel): string {
  if (level === 'kana-weak') return 'kana-island';
  if (goal === 'travel') return 'particle-island';
  if (goal === 'media') return 'karaoke-island';
  if (goal === 'review') return 'reason-island';
  if (level === 'kana-ok') return 'particle-island';
  if (level === 'n4') return 'verb-island';
  return 'reason-island';
}

function resolveRouteCandidates(
  goal: OnboardingGoal,
  level: OnboardingLevel,
): string[] {
  if (level === 'kana-weak') {
    if (goal === 'travel') return ['particle-island', 'japan-geography', 'onomatopoeia-island'];
    if (goal === 'media') return ['particle-island', 'onomatopoeia-island', 'voice-island'];
    return ['particle-island', 'verb-island', 'adjective-island'];
  }

  switch (goal) {
    case 'travel':
      return ['japan-geography', 'onomatopoeia-island', 'keigo-island'];
    case 'media':
      return ['onomatopoeia-island', 'voice-island', 'keigo-island'];
    case 'review':
      return ['contrast-island', 'time-island', 'n1-challenge-island'];
    case 'jlpt':
    case 'casual':
    default:
      if (level === 'kana-ok') return ['verb-island', 'adjective-island', 'reason-island'];
      if (level === 'n4') return ['adjective-island', 'reason-island', 'contrast-island'];
      return ['contrast-island', 'time-island', 'n1-challenge-island'];
  }
}

function buildRoute(candidates: string[], startIslandId: string): [string, string, string] {
  const route = [...new Set(candidates)].filter(
    (id) => id !== startIslandId && ISLAND_IDS.has(id),
  );

  if (route.length < 3) {
    for (const id of ISLAND_DIFFICULTY_ORDER) {
      if (route.length >= 3) break;
      if (id !== startIslandId && !route.includes(id)) route.push(id);
    }
  }

  route.sort((a, b) => islandDifficultyRank(a) - islandDifficultyRank(b));
  return route.slice(0, 3) as [string, string, string];
}

const PACE_TEXT_EN: Record<OnboardingDailyMinutes, string> = {
  5: 'five minutes a day, one lesson at a time',
  10: 'ten minutes a day, just one lesson',
  20: 'twenty minutes a day, one island lesson',
};

export function buildReasonText(
  startIslandId: string,
  goal: OnboardingGoal,
  dailyMinutes: OnboardingDailyMinutes,
  locale: ActiveLocale = 'zh-TW',
): string {
  const pace = PACE_TEXT[dailyMinutes];
  if (locale === 'en') {
    const enPace = PACE_TEXT_EN[dailyMinutes];
    switch (startIslandId) {
      case 'kana-island':
        return `Your kana is still shaky. Start on Kana Foundations Island to build the basics of kana and pronunciation — ${enPace} — then follow the recommended route.`;
      case 'particle-island':
        return goal === 'travel'
          ? `Particles are the most useful tool when travelling. Start on Particle Passage Island to turn words into sentences — ${enPace} — then move on to Japan Geography and the nuance islands.`
          : `Your kana is ready. Start on Particle Passage Island to build the sentence skeleton — ${enPace} — then take on verbs and the semantic islands.`;
      case 'karaoke-island':
        return `You like learning from lyrics and drama. Start on the Enka & J-POP Diva Island with a song — ${enPace} — then follow the sound and nuance route.`;
      case 'verb-island':
        return `You already have an N5 base. Start on Verb Forge Island to smooth out conjugation — ${enPace} — then extend into adjectives and semantic islands.`;
      case 'reason-island':
        return goal === 'review'
          ? `Return to Cause & Reason Island to reorganise the most confusing causal expressions — ${enPace} — then review contrast, time and the N1 trial.`
          : `You can already read at N3 or above. Start on Cause & Reason Island to connect causal expressions — ${enPace} — then take on contrast and the N1 trial.`;
      default:
        return `Warm up on this island — ${enPace} — then follow the three-island route.`;
    }
  }

  switch (startIslandId) {
    case 'kana-island':
      return `你的五十音還不穩，先從五十音初心島把假名與發音打底，${pace}，之後再沿著推薦路線前進。`;
    case 'particle-island':
      if (goal === 'travel') {
        return `旅行時最常用到助詞，先從助詞航道島學會把單字串成句子，${pace}，再往日本地理觀光島與語感島走。`;
      }
      return `你的假名已經上手，先從助詞航道島把句型骨架接起來，${pace}，再依序挑戰動詞與語意島。`;
    case 'karaoke-island':
      return `你喜歡從歌詞與影劇學日語，先到歌姬・歌王島用歌聲開場，${pace}，再沿著聲音與語感路線前進。`;
    case 'verb-island':
      return `你已有 N5 基礎，先從動詞鍛造島把活用練順，${pace}，再往形容詞與語意島延伸。`;
    case 'reason-island':
      if (goal === 'review') {
        return `先回到原因與理由島，把最容易混淆的因果表達重新整理，${pace}，再依序複習逆接、時間與 N1 試煉。`;
      }
      return `你已具備 N3 以上閱讀力，先從原因與理由島把因果表達串起來，${pace}，再挑戰逆接與 N1 試煉。`;
    default:
      return `先從這座島暖身，${pace}，再依序完成推薦的三島路線。`;
  }
}

export function recommendPath(answers: OnboardingAnswers, locale: ActiveLocale = 'zh-TW'): OnboardingRecommendation {
  const startIslandId = resolveStartIsland(answers.goal, answers.level);
  const routeIslandIds = buildRoute(
    resolveRouteCandidates(answers.goal, answers.level),
    startIslandId,
  );

  return {
    startIslandId,
    routeIslandIds,
    reasonText: buildReasonText(startIslandId, answers.goal, answers.dailyMinutes, locale),
  };
}
