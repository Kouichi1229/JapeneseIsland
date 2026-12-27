'use client';

import { useEffect, useState } from 'react';
import {
  getOkinawaSpotCard,
  subscribeOkinawaSpotCard,
} from '../engine/okinawaSpotTracker';

/** 訂閱目前靠近的景點說明牌；卡片內容由畫面下方的固定面板渲染。 */
export function useOkinawaSpotCard(): string | null {
  const [spotId, setSpotId] = useState<string | null>(() => getOkinawaSpotCard());
  useEffect(() => subscribeOkinawaSpotCard(setSpotId), []);
  return spotId;
}
