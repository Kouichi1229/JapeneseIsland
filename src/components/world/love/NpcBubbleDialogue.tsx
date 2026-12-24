'use client';

import { useRef, useState, type MutableRefObject } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { LoveNpcId, LovePlayerProfile } from '../../../features/love/types';
import type { LoveNpcSchedule } from '../../../data/love/npcs';
import {
  pickLoveNpcBubbleLine,
  type LoveNpcBubbleLine,
} from '../../../data/love/loveNpcQuotes';
import { resolveLovePlayerText } from '../../../features/love/persistence/loveProfileStorage';
import { useI18n } from '../../../i18n';

export const LOVE_BUBBLE_RADIUS = 4.0;

type NpcBubbleDialogueProps = {
  npcId: LoveNpcId;
  mode: LoveNpcSchedule;
  accent: string;
  night: boolean;
  distanceRef: MutableRefObject<number>;
  playerProfile?: LovePlayerProfile | null;
};

/**
 * 靠近 NPC 時在名牌上方浮現的半透明氣泡；離開感應圈只淡出、不立即卸載，
 * 讓 CSS transition 能完成收合動畫。每次重新進入感應圈都會重抽一句台詞。
 */
export default function NpcBubbleDialogue({
  npcId, mode, accent, night, distanceRef, playerProfile = null,
}: NpcBubbleDialogueProps) {
  const { locale } = useI18n();
  const [line, setLine] = useState<LoveNpcBubbleLine | null>(null);
  const [visible, setVisible] = useState(false);
  const wasNear = useRef(false);

  useFrame(() => {
    const near = distanceRef.current < LOVE_BUBBLE_RADIUS;
    if (near === wasNear.current) return;
    wasNear.current = near;
    if (near) {
      setLine(pickLoveNpcBubbleLine(npcId, mode));
      setVisible(true);
    } else {
      setVisible(false);
    }
  });

  const local = locale === 'en' ? line?.en : line?.zh;

  return <Html
    position={[0, 3.55, 0]}
    center
    distanceFactor={11}
    zIndexRange={[19, 0]}
    style={{ pointerEvents: 'none' }}
  >
    <div
      className={`love-npc-bubble ${night ? 'is-night' : ''} ${visible ? 'is-visible' : ''}`}
      style={{ ['--npc-accent' as string]: accent }}
      role="status"
      aria-live="polite"
    >
      <p className="love-npc-bubble-ja" lang="ja">{line ? resolveLovePlayerText(line.ja, playerProfile) : ''}</p>
      <p className="love-npc-bubble-local">{line && local ? resolveLovePlayerText(local, playerProfile) : ''}</p>
    </div>
  </Html>;
}
