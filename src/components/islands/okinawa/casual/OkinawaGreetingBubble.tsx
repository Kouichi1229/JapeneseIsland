'use client';

import NpcSpeechBubble from '../../../world/NpcSpeechBubble';
import type { OkinawaGreetingBubble as GreetingBubble } from '../../../../features/okinawa/travelChats/passerbyGreeting';

/**
 * 路人頭頂的靠近問候小氣泡：日文原文＋當地語言各一行，
 * 尺寸比對話氣泡更小更窄，貼在頭頂上方不遮擋視線。
 */
export function OkinawaGreetingBubble({
  bubble,
  position = [0.25, 2.5, 0.15],
}: {
  bubble: GreetingBubble;
  position?: [number, number, number];
}) {
  return <NpcSpeechBubble
    tone="light"
    position={position}
    distanceFactor={13}
    className="okinawa-greeting-bubble !min-w-0 !max-w-[220px] !rounded-xl !px-2.5 !py-1.5"
  >
    <p className="font-jp text-[12px] font-bold leading-snug" lang="ja">{bubble.ja}</p>
    <p className="mt-0.5 text-[10.5px] leading-snug opacity-85">{bubble.text}</p>
  </NpcSpeechBubble>;
}

export default OkinawaGreetingBubble;
