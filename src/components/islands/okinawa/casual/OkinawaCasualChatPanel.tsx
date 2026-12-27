'use client';

import { useState } from 'react';
import {
  OKINAWA_GRANDMA_ENCOUNTER,
  type OkinawaCasualNpc,
} from '../../../../data/okinawa/travelCasualChats';
import type { ActiveLocale } from '../../../../i18n/types';
import { nextCasualChatIndex } from '../../../../features/okinawa/travelChats/casualChatRotation';
import OkinawaCasualChatCard from './OkinawaCasualChatCard';
import OkinawaGrandmaTalk from './OkinawaGrandmaTalk';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import { PokagoBallIcon } from './okinawaCasualIcons';

/**
 * 自由對話的唯一面板入口：
 * - 一般 NPC（與已解鎖彩蛋後的老奶奶）走 5 句輪替卡片。
 * - 尚未解鎖彩蛋的老奶奶走《ポカポカGO》互動劇情。
 */
export default function OkinawaCasualChatPanel({
  npc,
  locale,
  grandmaUnlocked,
  onGrandmaHelp,
  onClose,
}: {
  npc: OkinawaCasualNpc;
  locale: ActiveLocale;
  grandmaUnlocked: boolean;
  onGrandmaHelp: () => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  // 進入彩蛋劇情後就維持在同一個流程，直到玩家關閉面板；
  // 否則首次解鎖的瞬間 grandmaUnlocked 變 true 會把溫馨結尾蓋掉。
  const [grandmaFlow] = useState(() => npc.kind === 'grandma' && !grandmaUnlocked);

  if (npc.kind === 'grandma' && grandmaFlow) {
    return <OkinawaGrandmaTalk npc={npc} locale={locale} onHelp={onGrandmaHelp} onClose={onClose} />;
  }

  const line = npc.lines[index] ?? npc.lines[0];
  const headerBadge = npc.kind === 'grandma'
    ? <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#e7b859] bg-[#fff3cf] px-2 py-0.5 text-[9.5px] font-black text-[#8a5a12]">
      <PokagoBallIcon size={11} />
      {locale === 'en' ? OKINAWA_GRANDMA_ENCOUNTER.achievement.nameEn : OKINAWA_GRANDMA_ENCOUNTER.achievement.nameZh}
    </p>
    : undefined;

  return <OkinawaCasualChatCard
    npc={npc}
    locale={locale}
    line={line}
    index={index}
    total={npc.lines.length}
    onNext={() => setIndex((previous) => nextCasualChatIndex(npc.lines.length, previous))}
    onClose={onClose}
    headerBadge={headerBadge}
  />;
}
