export type OnboardingGoal = 'jlpt' | 'travel' | 'media' | 'casual' | 'review';

export type OnboardingLevel = 'kana-weak' | 'kana-ok' | 'n4' | 'n3plus';

export type OnboardingDailyMinutes = 5 | 10 | 20;

export type OnboardingAnswers = {
  goal: OnboardingGoal;
  level: OnboardingLevel;
  dailyMinutes: OnboardingDailyMinutes;
};

export type OnboardingRecommendation = {
  startIslandId: string;
  routeIslandIds: [string, string, string];
  reasonText: string;
};

export type StoredOnboardingRecommendation = OnboardingAnswers &
  OnboardingRecommendation & {
    completedAt: string;
  };
