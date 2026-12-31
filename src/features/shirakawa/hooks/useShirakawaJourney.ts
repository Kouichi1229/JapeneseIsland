'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ShirakawaLessonId } from '../../../data/shirakawa/kasetsu';
import {
  advanceKasetsu,
  answerKasetsuOption,
  createKasetsuState,
  currentKasetsuLesson,
  type ShirakawaKasetsuState,
} from '../engine/shirakawaKasetsuFlow';
import { shirakawaCompletedStations } from '../engine/shirakawaCertificate';
import {
  shirakawaFreeReviewUnlocked,
  shirakawaPendingStation,
  shirakawaStampCount,
} from '../engine/shirakawaStationFlow';

/**
 * 白川鄉冬夜這趟旅程的當趟狀態：已蓋章的站點、村長金印章與當前對話。
 *
 * 只存在記憶體裡（重新整理即重來），與金澤茶街的見習進度一致；
 * 真的要寫進存檔的只有冒險者護照的紀念證書，透過既有紀念品欄位保存。
 */
export function useShirakawaJourney(certificateOwned: boolean) {
  const [earnedStations, setEarnedStations] = useState<number[]>([]);
  const [goldEarned, setGoldEarned] = useState(false);
  const [state, setState] = useState<ShirakawaKasetsuState | null>(null);

  const completed = useMemo(
    () => (certificateOwned ? shirakawaCompletedStations(true) : earnedStations),
    [certificateOwned, earnedStations],
  );

  const start = useCallback((lessonId: ShirakawaLessonId) => {
    setState(createKasetsuState(lessonId));
  }, []);

  const answer = useCallback((optionId: string) => {
    setState((current) => (current ? answerKasetsuOption(current, optionId) : current));
  }, []);

  const advance = useCallback(() => {
    setState((current) => (current ? advanceKasetsu(current) : current));
  }, []);

  const close = useCallback(() => setState(null), []);

  /** 本輪對話跑完：主線蓋章、村長給金色印章，並回傳剛剛完成的劇本。 */
  const finish = useCallback(() => {
    if (!state) return null;
    const lesson = currentKasetsuLesson(state);
    if (lesson.station === null) {
      setGoldEarned(true);
    } else {
      const station = lesson.station;
      setEarnedStations((current) => (current.includes(station) ? current : [...current, station]));
    }
    setState(null);
    return lesson;
  }, [state]);

  return {
    state,
    lesson: state ? currentKasetsuLesson(state) : null,
    completed,
    stampCount: shirakawaStampCount(completed),
    pendingStation: shirakawaPendingStation(completed),
    freeReview: shirakawaFreeReviewUnlocked(completed, certificateOwned),
    goldEarned,
    start,
    answer,
    advance,
    close,
    finish,
  };
}
