'use client';

import type { ReactNode } from 'react';
import ClampedHtml from './ClampedHtml';
import { clampBubblePosition } from './WorldFloatLabel';
import { NPC_BUBBLE_MAX_WIDTH_PX } from './floatLabelScale';

export type NpcBubbleTone = 'light' | 'tourist' | 'easter' | 'karaoke';

const TONE_CLASS: Record<NpcBubbleTone, string> = {
  light: 'border-white bg-[rgba(255,251,236,0.95)] text-[#3f3527]',
  tourist: 'border-[#ffd98a] bg-[rgba(255,250,232,0.96)] text-[#4a3a20]',
  easter: 'border-[#ffd98a] bg-[rgba(255,248,225,0.97)] text-[#5a3c12]',
  karaoke: 'border-[#ff9ad8] bg-[rgba(28,18,48,0.94)] text-[#ffe4f7]',
};

/**
 * 3D 場景共用的 NPC 對話氣泡。
 * 縮放由 `ClampedHtml` 夾制：貼近 NPC 時最多維持原始尺寸，不再糊滿螢幕；
 * 寬度固定上限 240px、禁止直排並往角色右上方偏移，文字完整換行不裁切。
 * 氣泡中心另經 `clampBubblePosition` 避開頂部 HUD 與底部導覽列／對話按鈕。
 */
export default function NpcSpeechBubble({
  children,
  position = [0.6, 2.1, 0],
  distanceFactor = 12,
  tone = 'light',
  className = '',
  lang = 'ja',
}: {
  children: ReactNode;
  position?: [number, number, number];
  distanceFactor?: number;
  tone?: NpcBubbleTone;
  className?: string;
  /** 氣泡內容的主要語言；英文模式傳 `en` 讓輔助技術正確朗讀。 */
  lang?: string;
}) {
  return <ClampedHtml
    position={position}
    distanceFactor={distanceFactor}
    minScale={0.5}
    maxScale={1}
    zIndexRange={[10, 0]}
    calculatePosition={clampBubblePosition}
    style={{ width: 'max-content', maxWidth: NPC_BUBBLE_MAX_WIDTH_PX }}
  >
    <div
      lang={lang}
      className={`npc-speech-panel font-jp mx-auto w-fit min-w-0 max-w-[240px] whitespace-normal break-words text-left leading-relaxed px-3.5 py-2.5 rounded-2xl shadow-lg ${TONE_CLASS[tone]} ${className}`}
      style={{ writingMode: 'horizontal-tb' }}
    >
      {children}
    </div>
  </ClampedHtml>;
}
