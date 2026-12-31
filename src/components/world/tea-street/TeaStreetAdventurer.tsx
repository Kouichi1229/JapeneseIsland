'use client';

/**
 * 茶街的玩家角色：走路彈跳、面向移動方向，並依站點在雙手之間捧著 3D 道具。
 * 答對題目時（`bowToken` 遞增）演出「雙手往前遞出＋前傾鞠躬 15°」，
 * 約 2 秒後自然回正；道具與動作曲線都來自 `teaStreetPlayerGesture` 的純邏輯。
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance } from '../../../types';
import CharacterModel, { type CheerHandAnchors } from '../CharacterModel';
import {
  bowLift,
  bowReach,
  bowTilt,
  type TeaStreetHandPropId,
} from '../../../features/world/engine/teaStreetPlayerGesture';
import { createTeaStreetHandProp, disposeTeaStreetHandProp } from './teaStreetHandProps';

export default function TeaStreetAdventurer({
  actor,
  moving,
  direction,
  appearance,
  handProp = null,
  bowToken = 0,
}: {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  appearance: CharacterAppearance;
  /** 目前站點的手持道具；走出店面時傳 null 就自動卸除。 */
  handProp?: TeaStreetHandPropId | null;
  /** 遞增即演出一次 2 秒的遞出鞠躬。 */
  bowToken?: number;
}) {
  const root = useRef<THREE.Group>(null);
  const propGroup = useRef<THREE.Group>(null);
  const hands = useRef<CheerHandAnchors | null>(null);
  const state = useRef({ moving: false });
  const bowSeen = useRef(bowToken);
  const bowStart = useRef(-1);
  const prop = useMemo(() => createTeaStreetHandProp(handProp), [handProp]);

  useEffect(() => () => disposeTeaStreetHandProp(prop), [prop]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (bowToken !== bowSeen.current) {
      bowSeen.current = bowToken;
      bowStart.current = t;
    }
    const bowElapsed = bowStart.current >= 0 ? t - bowStart.current : Number.POSITIVE_INFINITY;
    const tilt = bowTilt(bowElapsed);
    const target = root.current;
    if (!target) return;
    state.current.moving = moving.current;
    target.position.copy(actor.current);
    target.position.y += moving.current ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;
    target.rotation.y = moving.current ? direction.current : Math.sin(t * 0.35) * 0.12;
    target.rotation.x = tilt;

    const propNode = propGroup.current;
    if (!propNode) return;
    const anchors = hands.current;
    const reach = bowReach(bowElapsed);
    const lift = bowLift(bowElapsed);
    const x = anchors ? (anchors.left.x + anchors.right.x) / 2 : 0;
    const y = anchors ? (anchors.left.y + anchors.right.y) / 2 : 0.7;
    const z = anchors ? (anchors.left.z + anchors.right.z) / 2 + 0.12 : 0.28;
    propNode.position.set(x, y + lift, z + reach);
    // 身體前傾時道具反向轉回，托盤與茶碗始終捧平。
    propNode.rotation.x = -tilt;
  });

  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} cheerHandsRef={hands} />
    {prop && <group ref={propGroup}>
      <primitive object={prop} />
    </group>}
  </group>;
}
