'use client';

import { useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance, Island } from '../../../types';
import type { TouristLine } from '../../../data/touristNpcLines';
import { createRandomAppearance } from '../../../data/cosmetics';
import CharacterModel from '../CharacterModel';
import NpcSpeechBubble from '../NpcSpeechBubble';
import { KANA_TOURIST_ROUTE, islandGroundHeight, resolveIslandPosition, resolveIslandSpots } from '../islandLayout';
import { pickTouristLine, touristLineText } from '../../../features/world/selectors/touristLines';
import { NPC_BODY_RADIUS, npcRoamStep, type NpcCircle } from '../../../features/world/engine/npcCollision';
import { useI18n } from '../../../i18n';

/** 3～5 位隨機組合膚色、五官、髮型與服裝的 Q 版觀光客。 */
function TouristNpc({
  island,
  index,
  player,
  look,
  scale,
  circlesRef,
}: {
  island: Island;
  index: number;
  player: MutableRefObject<THREE.Vector3>;
  look: CharacterAppearance;
  scale: number;
  /** 即時座標登記表（島嶼本地座標）：玩家端的圓形碰撞每幀讀這份資料。 */
  circlesRef?: MutableRefObject<NpcCircle[]>;
}) {
  const root = useRef<THREE.Group>(null);
  const camera = useRef<THREE.Mesh>(null);
  const model = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  const [bubble, setBubble] = useState<TouristLine | null>(null);
  const [waving, setWaving] = useState(false);
  const greeting = useRef(false);
  const { locale } = useI18n();

  const route = useMemo(() => {
    const radius = island.radius ?? 3.5;
    const groundAt = (x: number, z: number) => islandGroundHeight(island, x / scale, z / scale) * scale;
    if (island.id === 'kana-island') {
      // 京都島：觀光客沿三大景點的石板步道走一圈，並實際穿過千本鳥居隧道。
      return KANA_TOURIST_ROUTE.map(([localX, localZ]) => {
        const x = localX * scale;
        const z = localZ * scale;
        return new THREE.Vector3(x, groundAt(x, z), z);
      });
    }
    if (island.id === 'keigo-island') {
      // 金澤島：觀光客沿中央十字步道繞行鼓門、兼六園、東茶屋街與 21 世紀美術館，
      // 路線貼著池畔與町家門前走，不穿越水池、玻璃環與建築牆面。
      const loop: [number, number][] = [
        [0, 6.0], [0, 2.6], [-2.4, 2.1], [-2.95, 2.35], [-3.2, 1.4], [-1.8, 0.2],
        [-0.3, -0.9], [0.6, 0.4], [2.6, 1.6], [3.6, 2.4], [4.9, 2.5], [2.4, 1.4], [0, 2.2],
      ];
      return loop.map(([localX, localZ]) => {
        const x = localX * scale;
        const z = localZ * scale;
        return new THREE.Vector3(x, groundAt(x, z), z);
      });
    }
    const stops = resolveIslandSpots(island).map((spot) => {
      const x = spot.offset[0] * 0.74 * scale;
      const z = spot.offset[1] * 0.74 * scale;
      return new THREE.Vector3(x, groundAt(x, z), z);
    });
    // 福井島的博物館退到正後方，觀光客在東尋坊與永平寺之間改走博物館前庭，不穿越玻璃長廊的門柱。
    if (island.id === 'reason-island') {
      const forecourtZ = 3.2 * scale;
      stops.splice(2, 0, new THREE.Vector3(0, groundAt(0, forecourtZ), forecourtZ));
    }
    const outerX = 0;
    const outerZ = radius * 0.55 * scale;
    const sideX = -radius * 0.45 * scale;
    const sideZ = -radius * 0.2 * scale;
    stops.push(new THREE.Vector3(outerX, groundAt(outerX, outerZ), outerZ));
    stops.push(new THREE.Vector3(sideX, groundAt(sideX, sideZ), sideZ));
    return stops;
  }, [island, scale]);

  const position = useRef(route[index % route.length].clone());
  const waypoint = useRef((index + 1) % route.length);
  /** 卡在牆邊多久了：超過 1.5 秒就放棄這個巡迴點，避免原地抖動。 */
  const stall = useRef(0);
  const pause = useRef(index * 0.6);
  const yaw = useRef(index * 1.7);

  useLayoutEffect(() => {
    model.current?.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) child.castShadow = false;
    });
  });

  useFrame((_, delta) => {
    const npc = root.current;
    if (!npc) return;
    const target = route[waypoint.current];
    const dx = target.x - position.current.x;
    const dz = target.z - position.current.z;
    const distance = Math.hypot(dx, dz);
    const playerDistance = Math.hypot(player.current.x - position.current.x, player.current.z - position.current.z);
    const near = playerDistance < 2.5;

    if (near !== greeting.current) {
      greeting.current = near;
      setWaving(near);
      setBubble(near ? pickTouristLine(island.id, island.region) : null);
    }

    if (near) {
      // 玩家靠近：停下腳步、轉身面向玩家揮手打招呼
      state.current.moving = false;
      yaw.current = THREE.MathUtils.damp(yaw.current, Math.atan2(player.current.x - position.current.x, player.current.z - position.current.z), 7, delta);
    } else if (pause.current > 0) {
      // 停在景點前拍照
      pause.current -= delta;
      state.current.moving = false;
    } else if (distance > 0.24) {
      const speed = 1.1;
      // 路人與玩家共用同一條走面與碰撞規則：建築／高台邊緣擋住就換下一個巡迴點，
      // 絕不從台階角落走進牆壁或飄下高台。
      const step = npcRoamStep({
        from: { x: position.current.x / scale, z: position.current.z / scale, y: position.current.y / scale },
        to: {
          x: (position.current.x + (dx / distance) * speed * delta) / scale,
          z: (position.current.z + (dz / distance) * speed * delta) / scale,
        },
        heightAt: (localX, localZ) => islandGroundHeight(island, localX, localZ),
        resolve: (localX, localZ) => resolveIslandPosition(island, localX, localZ, { includeSpots: true }),
      });
      if (step.blocked) {
        // 站在高台邊緣或牆面前：停下來拍照，改走下一個點。
        pause.current = 1.2;
        waypoint.current = (waypoint.current + 1) % route.length;
        state.current.moving = false;
      } else {
        position.current.set(step.x * scale, step.y * scale, step.z * scale);
        yaw.current = THREE.MathUtils.damp(yaw.current, Math.atan2(dx, dz), 5, delta);
        state.current.moving = step.moved;
        stall.current = step.moved ? 0 : stall.current + delta;
        if (stall.current > 1.5) {
          stall.current = 0;
          pause.current = 0.9;
          waypoint.current = (waypoint.current + 1) % route.length;
        }
      }
    } else {
      pause.current = 2.2 + (index % 3) * 0.8;
      waypoint.current = (waypoint.current + 1) % route.length;
      state.current.moving = false;
    }

    position.current.y = islandGroundHeight(island, position.current.x / scale, position.current.z / scale) * scale;
    npc.position.copy(position.current);
    npc.rotation.y = yaw.current;
    if (camera.current) camera.current.visible = pause.current > 0;

    // 登記即時座標：玩家靠近時會在身旁停住，不會與路人重疊穿模。
    if (circlesRef) {
      const circle = circlesRef.current[index] ?? { x: 0, z: 0, radius: NPC_BODY_RADIUS };
      circle.x = position.current.x / scale;
      circle.z = position.current.z / scale;
      circle.radius = NPC_BODY_RADIUS;
      circlesRef.current[index] = circle;
    }
  });

  return <group ref={root}>
    <group ref={model} scale={0.82}>
      <CharacterModel appearance={look} stateRef={state} wave={waving} showPet={false} />
    </group>
    <mesh ref={camera} position={[0, 0.86, 0.3]} visible={false}>
      <boxGeometry args={[0.16, 0.11, 0.08]} /><meshStandardMaterial color="#2f3439" roughness={0.5} />
    </mesh>
    {bubble && <NpcSpeechBubble tone="tourist" distanceFactor={12} lang={locale}>
      <p lang="ja" className="font-jp text-[13px] leading-snug">{bubble.ja}</p>
      <p lang={locale === 'en' ? 'en' : undefined} className="mt-0.5 text-[12px] leading-snug opacity-85">
        {locale === 'en' ? bubble.en : touristLineText(bubble, locale)}
      </p>
    </NpcSpeechBubble>}
  </group>;
}

export default function TouristNpcs({
  island,
  player,
  mobile = false,
  scale,
  circlesRef,
}: {
  island: Island;
  player: MutableRefObject<THREE.Vector3>;
  mobile?: boolean;
  scale: number;
  /** 即時座標登記表：玩家的圓形碰撞會讀這份資料把兩邊推開。 */
  circlesRef?: MutableRefObject<NpcCircle[]>;
}) {
  const count = mobile ? 3 : 4;
  const looks = useMemo(
    () => Array.from({ length: count }, () => createRandomAppearance()),
    [count, island.id],
  );
  return <>{looks.map((look, index) => <TouristNpc key={`tourist-${index}`} island={island} index={index} player={player} look={look} scale={scale} circlesRef={circlesRef} />)}</>;
}
