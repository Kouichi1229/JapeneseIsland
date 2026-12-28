'use client';

import { Suspense, useEffect } from 'react';
import CharacterModel from '../../../world/CharacterModel';
import NpcSpeechBubble from '../../../world/NpcSpeechBubble';
import {
  OKINAWA_CASUAL_NPCS,
  OKINAWA_GRANDMA_NPC_ID,
  type OkinawaCasualNpc,
} from '../../../../data/okinawa/travelCasualChats';
import { okinawaGrandmaPatrolPoint } from '../../../../features/okinawa/engine/okinawaGrandmaPatrol';
import {
  okinawaSceneHeightAt,
  sceneMapForCasualNpc,
  type OkinawaSceneMapId,
} from '../../../../features/okinawa/engine/okinawaSceneMaps';
import type { ActiveLocale } from '../../../../i18n/types';
import { playVillagerBlip } from '../../../../utils/soundEffects';
import { getOkinawaCasualCopy } from './okinawaCasualCopy';
import { OkinawaGrandmaMesh } from './OkinawaGrandmaMesh';
import { OkinawaGreetingBubble } from './OkinawaGreetingBubble';
import { casualNpcAppearance } from './casualNpcAppearance';
import { usePasserbyGreeting } from './usePasserbyGreeting';
import { CasualChatIcon, PhoneGlowIcon } from './okinawaCasualIcons';

/** 首里動線上的常駐對話記號：玩家還沒靠近時，頭頂先浮一個小氣泡提示可對話。 */
function ShuriChatMarker() {
  return <NpcSpeechBubble tone="tourist" position={[0.16, 2.12, 0.12]} distanceFactor={14} className="!min-w-0 !rounded-full !px-2 !py-1.5">
    <span className="flex items-center gap-0.5 font-black leading-none text-[#b06a1f]">
      <CasualChatIcon size={12} />
      <span className="text-[9px] tracking-[0.12em]">...</span>
    </span>
  </NpcSpeechBubble>;
}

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

function CasualVillager({
  npc,
  near,
  locale,
  talking,
}: {
  npc: OkinawaCasualNpc;
  near: boolean;
  locale: ActiveLocale;
  talking: boolean;
}) {
  const [x, z] = npc.position;
  const y = okinawaSceneHeightAt(sceneMapForCasualNpc(npc.id), x, z) + (npc.standY ?? 0);
  const greeting = usePasserbyGreeting(npc.id, locale, () => ({ x, z }), talking);
  useEffect(() => {
    if (near) playVillagerBlip();
  }, [near]);

  return <group position={[x, y, z]} rotation={[0, npc.facing, 0]}>
    <Suspense fallback={null}>
      <CharacterModel appearance={casualNpcAppearance(npc.id)} wave={near} showPet={false} />
    </Suspense>
    {greeting && <OkinawaGreetingBubble bubble={greeting} />}
    {npc.zoneId === 'shuri-street' && !near && !talking && <ShuriChatMarker />}
    {near && <CasualBubble npc={npc} locale={locale} />}
  </group>;
}

/** 慢步老奶奶的靠近問候：沿巡邏曲線即時計算玩家與她的距離。 */
function GrandmaGreeting({ locale, talking }: { locale: ActiveLocale; talking: boolean }) {
  const greeting = usePasserbyGreeting(
    OKINAWA_GRANDMA_NPC_ID,
    locale,
    (elapsed) => okinawaGrandmaPatrolPoint(elapsed),
    talking,
  );
  if (!greeting) return null;
  return <OkinawaGreetingBubble bubble={greeting} position={[0.25, 2.35, 0.15]} />;
}

/**
 * 12 位自由對話 NPC 依分區地圖載入：
 * 一般島民由既定外觀模型站定，慢步老奶奶使用專屬幾何模型沿步道巡邏。
 * 玩家走進 3.8m 內時，路人頭頂自動浮現一句日文＋當地語言的問候氣泡；
 * 進入正式對話面板（`talkingId`）時該位路人的氣泡立刻收起。
 */
export default function OkinawaCasualNpcs({
  nearId,
  locale,
  mapId,
  talkingId = null,
}: {
  nearId: string | null;
  locale: ActiveLocale;
  /** 只生成當前分區地圖的自由對話 NPC。 */
  mapId: OkinawaSceneMapId;
  /** 正在進行正式對話的 NPC：其靠近問候氣泡要讓位給對話面板。 */
  talkingId?: string | null;
}) {
  return <>
    {OKINAWA_CASUAL_NPCS.filter((npc) => sceneMapForCasualNpc(npc.id) === mapId).map((npc) => {
      const talking = talkingId === npc.id;
      if (npc.id === OKINAWA_GRANDMA_NPC_ID) {
        const near = nearId === npc.id;
        return <OkinawaGrandmaMesh
          key={npc.id}
          near={near}
          bubble={<>
            {near && <CasualBubble npc={npc} locale={locale} />}
            <GrandmaGreeting locale={locale} talking={talking} />
          </>}
        />;
      }
      return <CasualVillager key={npc.id} npc={npc} near={nearId === npc.id} locale={locale} talking={talking} />;
    })}
  </>;
}
