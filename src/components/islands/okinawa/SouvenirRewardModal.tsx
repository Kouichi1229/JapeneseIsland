'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { isOkinawaHandPropId, type OkinawaHandPropId, type OkinawaSouvenir, type OkinawaSvgId } from '../../../data/okinawa';
import { OkinawaSouvenirCard } from '../../svg/OkinawaSouvenirCards';
import OkinawaHandProp from './OkinawaHandProps';
import type { ActiveLocale } from '../../../i18n/types';
import { getOkinawaCopy } from './okinawaCopy';
import IslandCanvas from '../../world/shared/IslandCanvas';

function RotatingProp({ id }: { id: OkinawaHandPropId }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.9;
  });
  return <group ref={group}>
    <OkinawaHandProp id={id} scale={1.35} />
  </group>;
}

export default function SouvenirRewardModal({
  souvenir,
  locale,
  coinReward,
  grammarPattern,
  onEquip,
  onStore,
  onClose,
}: {
  souvenir: OkinawaSouvenir;
  locale: ActiveLocale;
  coinReward: number;
  grammarPattern?: string;
  onEquip: () => void;
  onStore: () => void;
  onClose: () => void;
}) {
  const copy = getOkinawaCopy(locale);
  const name = locale === 'en' ? souvenir.nameEn : souvenir.nameZh;
  const description = locale === 'en' ? souvenir.descriptionEn : souvenir.descriptionZh;
  const isHandProp = souvenir.kind === '3d' && isOkinawaHandPropId(souvenir.id);

  return <div className="okinawa-modal-backdrop" role="dialog" aria-modal="true" aria-label={copy.reward.title}>
    <div className="okinawa-reward-card">
      <p className="text-[11px] font-black tracking-[0.2em] text-[#c1572f]">OKINAWA SOUVENIR</p>
      <h3 className="mt-1 text-xl font-black text-[#3d2b1f]">{copy.reward.title}</h3>
      <p className="mt-0.5 text-[11px] font-semibold text-[#8a6a45]">{copy.reward.subtitle}</p>

      <div className="okinawa-reward-stage mt-3">
        {isHandProp
          ? <IslandCanvas profile="standard" shadows={false} cleanup camera={{ position: [0, 0.35, 1.35], fov: 42 }}>
            <ambientLight intensity={1.1} />
            <directionalLight position={[2, 3, 2]} intensity={1.8} />
            <RotatingProp id={souvenir.id as OkinawaHandPropId} />
          </IslandCanvas>
          : <div className="flex h-full items-center justify-center p-4">
            <OkinawaSouvenirCard id={souvenir.id as OkinawaSvgId} unlocked className="h-full w-auto max-w-[230px]" />
          </div>}
      </div>

      <div className="mt-3">
        <p className="font-jp text-lg font-black text-[#3d2b1f]" lang="ja">{souvenir.nameJa}</p>
        <p className="font-jp text-xs font-bold text-[#b0562f]" lang="ja">{souvenir.kana}</p>
        <p className="mt-1 text-sm font-black text-[#5b4229]">{name}</p>
        <p className="okinawa-reward-desc mt-1 text-xs leading-relaxed text-[#6b5844]">{description}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="okinawa-reward-meta">🪙 {copy.reward.coins(coinReward)}</span>
          {grammarPattern && <span className="okinawa-reward-meta" lang="ja">📖 {copy.reward.grammar(grammarPattern)}</span>}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {isHandProp && <button type="button" onClick={onEquip} className="okinawa-primary">{copy.reward.equip}</button>}
        <button type="button" onClick={onStore} className="okinawa-chip">{copy.reward.store}</button>
        <button type="button" onClick={onClose} className="okinawa-chip">{copy.follow.close}</button>
      </div>
      <p className="font-jp mt-2 text-right text-[10px] font-bold tracking-wider text-[#9b8064]">{copy.hud.voiceCredit}</p>
    </div>
  </div>;
}
