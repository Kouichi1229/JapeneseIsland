'use client';

import { Html } from '@react-three/drei';
import type { ReactNode } from 'react';

export type NpcBubbleTone = 'light' | 'tourist' | 'easter' | 'karaoke';

const TONE_CLASS: Record<NpcBubbleTone, string> = {
  light: 'border-white bg-[rgba(255,251,236,0.95)] text-[#3f3527]',
  tourist: 'border-[#ffd98a] bg-[rgba(255,250,232,0.96)] text-[#4a3a20]',
  easter: 'border-[#ffd98a] bg-[rgba(255,248,225,0.97)] text-[#5a3c12]',
  karaoke: 'border-[#ff9ad8] bg-[rgba(28,18,48,0.94)] text-[#ffe4f7]',
};

/**
 * 3D 場景共用的 NPC 對話氣泡。
 * 外層 Html 沒有寬度，若內層沒有明確橫向寬度，CJK 文字會被壓成一條細長直條並蓋住角色臉部，
 * 因此這裡固定 min/max 寬度、禁止直排並讓氣泡往角色右上方偏移。
 */
export default function NpcSpeechBubble({
  children,
  position = [0.6, 2.1, 0],
  distanceFactor = 12,
  tone = 'light',
  className = '',
}: {
  children: ReactNode;
  position?: [number, number, number];
  distanceFactor?: number;
  tone?: NpcBubbleTone;
  className?: string;
}) {
  return <Html position={position} center distanceFactor={distanceFactor} zIndexRange={[1, 10]} style={{ pointerEvents: 'none', width: 'max-content', maxWidth: 'min(82vw, 440px)' }}>
    <div lang="ja" className={`npc-speech-panel font-jp mx-auto w-fit min-w-[200px] max-w-[min(82vw,440px)] whitespace-normal break-words text-left leading-relaxed px-3.5 py-2.5 rounded-2xl shadow-lg ${TONE_CLASS[tone]} ${className}`} style={{ writingMode: 'horizontal-tb' }}>
      {children}
    </div>
  </Html>;
}
