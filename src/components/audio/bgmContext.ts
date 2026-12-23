'use client';

import { createContext, useContext } from 'react';

/**
 * 分區背景音樂場景：一般群島／運河島／沖繩旅行島／歌姬島舞廳／歌牌道場，
 * 以及《單字冒險島》的浮空島（地圖／整備／茶屋）、一般戰鬥與 Boss 決戰。
 */
export type BgmScene =
  | 'islands'
  | 'canal'
  | 'okinawa'
  | 'karaoke'
  | 'dojo'
  | 'vocabIsland'
  | 'vocabBattle'
  | 'vocabBoss';

export const BGM_BASE_VOLUME = 0.18;

export type BgmContextValue = {
  scene: BgmScene;
  setScene: (scene: BgmScene) => void;
  /** 卡拉 OK 練唱等需要完全讓位給伴奏時使用，會淡出並暫停 BGM。 */
  ducked: boolean;
  setDucked: (value: boolean) => void;
  bgmOn: boolean;
  sfxOn: boolean;
  bgmVolume: number;
  setBgmVolume: (volume: number) => void;
  toggleBgm: () => void;
  toggleSfx: () => void;
  started: boolean;
};

const fallbackValue: BgmContextValue = {
  scene: 'islands',
  setScene: () => undefined,
  ducked: false,
  setDucked: () => undefined,
  bgmOn: true,
  sfxOn: true,
  bgmVolume: BGM_BASE_VOLUME,
  setBgmVolume: () => undefined,
  toggleBgm: () => undefined,
  toggleSfx: () => undefined,
  started: false,
};

export const BgmContext = createContext<BgmContextValue>(fallbackValue);

export const useBgm = () => useContext(BgmContext);
