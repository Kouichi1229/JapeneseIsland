'use client';

import { useCallback, useEffect, useState } from 'react';
import { recommendPath } from '../recommendPath';
import {
  readOnboardingRecommendation,
  writeOnboardingRecommendation,
} from '../persistence/onboardingStorage';
import type {
  OnboardingAnswers,
  StoredOnboardingRecommendation,
} from '../types';

export function useOnboardingRecommendation() {
  const [recommendation, setRecommendation] =
    useState<StoredOnboardingRecommendation | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRecommendation(readOnboardingRecommendation());
    setReady(true);
  }, []);

  const save = useCallback((answers: OnboardingAnswers) => {
    const record: StoredOnboardingRecommendation = {
      ...answers,
      ...recommendPath(answers),
      completedAt: new Date().toISOString(),
    };
    writeOnboardingRecommendation(record);
    setRecommendation(record);
    return record;
  }, []);

  const refresh = useCallback(() => {
    setRecommendation(readOnboardingRecommendation());
  }, []);

  return { recommendation, ready, save, refresh };
}
