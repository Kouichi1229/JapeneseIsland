import React from 'react';
import { ChochinIllustration } from './yokai/Chochin';
import { DarumaIllustration } from './yokai/Daruma';
import { ScrollBossIllustration } from './yokai/ScrollBoss';
import { TanukiIllustration } from './yokai/Tanuki';
import type { YokaiMood } from './yokai/shared';

export type YokaiId = 'daruma' | 'tanuki' | 'chochin' | 'scroll_boss';
export type { YokaiMood };

export interface YokaiIllustrationProps {
  enemyId: YokaiId;
  state?: YokaiMood;
  label: string;
  /** 首領護盾剩餘數（0～3），其餘妖怪忽略。 */
  shieldsLeft?: number;
}

/**
 * 妖怪立繪入口：依 enemyId 切換四隻原畫級手繪 SVG。
 * 所有立繪共用 240×240 畫布、深咖啡黑粗描邊與雙表情狀態。
 */
export function YokaiIllustration({ enemyId, state = 'idle', label, shieldsLeft = 3 }: YokaiIllustrationProps) {
  switch (enemyId) {
    case 'tanuki':
      return <TanukiIllustration state={state} label={label} />;
    case 'chochin':
      return <ChochinIllustration state={state} label={label} />;
    case 'scroll_boss':
      return <ScrollBossIllustration state={state} label={label} shieldsLeft={shieldsLeft} />;
    case 'daruma':
    default:
      return <DarumaIllustration state={state} label={label} />;
  }
}

export default YokaiIllustration;
