'use client';

import { Suspense, useEffect } from 'react';
import CharacterModel from '../../../world/CharacterModel';
import NpcSpeechBubble from '../../../world/NpcSpeechBubble';
import {
  OKINAWA_CASUAL_NPCS,
  OKINAWA_GRANDMA_NPC_ID,
  type OkinawaCasualNpc,
} from '../../../../data/okinawa/travelCasualChats';
import { okinawaHeightAt } from '../../../../features/okinawa/engine/okinawaWalkSurface';
import {
  sceneMapForCasualNpc,
  type OkinawaSceneMapId,
} from '../../../../features/okinawa/engine/okinawaSceneMaps';
import type { ActiveLocale } from '../../../../i18n/types';
import { playVillagerBlip } from '../../../../utils/soundEffects';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import { OkinawaGrandmaMesh } from './OkinawaGrandmaMesh';
import { casualNpcAppearance } from './casualNpcAppearance';
import { CasualChatIcon, PhoneGlowIcon } from './okinawaCasualIcons';

function CasualBubble({ npc, locale }: { npc: OkinawaCasualNpc; locale: ActiveLocale }) {
  const copy = getOkinawaCasualCopy(locale);
  return <NpcSpeechBubble tone="tourist" position={[0.35, 1.75, 0.25]} distanceFactor={12}>
    <div className="flex items-center gap-1 text-[#b06a1f]">
      {npc.kind === 'grandma' ? <PhoneGlowIcon size={12} /> : <CasualChatIcon size={12} />}
      <p className="font-jp text-[12.5px] font-black leading-snug" lang="ja">{npc.nameJa}</p>
    </div>
    <p className="mt-0.5 text-[11px] leading-snug opacity-85">{locale === 'en' ? npc.roleEn : npc.roleZh}</p>
    <p className="mt-1 text-[10px] font-black text-[#8a5a12]">{npc.kind === 'grandma' ? copy.grandmaHint : copy.pressTalk}</p>
  </NpcSpeechBubble>;
}

function CasualVillager({ npc, near, locale }: { npc: OkinawaCasualNpc; near: boolean; locale: ActiveLocale }) {
  const [x, z] = npc.position;
  const y = okinawaHeightAt(x, z);
  useEffect(() => {
    if (near) playVillagerBlip();
  }, [near]);

  return <group position={[x, y, z]} rotation={[0, npc.facing, 0]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={casualNpcAppearance(npc.id)} wave={near} showPet={false} />
    </Suspense>
    {near && <CasualBubble npc={npc} locale={locale} />}
  </group>;
}

/**
 * 12 位自由對話 NPC 依分區地圖載入：
 * 一般島民由既定外觀模型站定，慢步老奶奶使用專屬幾何模型沿步道巡邏。
 */
export default function OkinawaCasualNpcs({
  nearId,
  locale,
  mapId,
}: {
  nearId: string | null;
  locale: ActiveLocale;
  /** 只生成當前分區地圖的自由對話 NPC。 */
  mapId: OkinawaSceneMapId;
}) {
  return <>
    {OKINAWA_CASUAL_NPCS.filter((npc) => sceneMapForCasualNpc(npc.id) === mapId).map((npc) => {
      if (npc.id === OKINAWA_GRANDMA_NPC_ID) {
        const near = nearId === npc.id;
        return <OkinawaGrandmaMesh key={npc.id} near={near} bubble={near ? <CasualBubble npc={npc} locale={locale} /> : undefined} />;
      }
      return <CasualVillager key={npc.id} npc={npc} near={nearId === npc.id} locale={locale} />;
    })}
  </>;
}
