'use client';

/**
 * 全站 16 座島嶼隨機登場的 8 大國民動畫「致敬」彩蛋角色。
 *
 * 站位一律由 `features/world/engine/npcSafeSpawn` 依「當下島嶼地形 ＋ 全部碰撞圓 ＋
 * 玩家可達性」動態算出（見 `easterEggSpawnPlan`），不再使用寫死座標：
 * 島嶼一改地形或擺設，角色會自己找到新的安全落點，絕不被山體或建築活埋。
 * 腳底高度直接取自生成點的 `y`（與玩家共用同一條走面曲線），不浮空也不陷地。
 */
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { pickIslandEasterEggs, type EasterEggCharacter } from '../../data/easterEggNpcs';
import type { SafeSpawnPoint } from '../../features/world/engine/npcSafeSpawn';
import NpcSpeechBubble from './NpcSpeechBubble';
import { EasterEggFigure } from './easterEgg/EasterEggFigure';
import { easterEggEn } from '../../i18n/content/npc.en';
import { useI18n } from '../../i18n';

export type EasterEggSlot = SafeSpawnPoint;

function EasterEggNpc({ character, point, near, distanceFactor }: {
  character: EasterEggCharacter;
  point: SafeSpawnPoint;
  near: boolean;
  distanceFactor: number;
}) {
  const { locale } = useI18n();
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) group.current.position.y = point.y + Math.sin(time * 1.8 + point.x) * 0.025;
    if (halo.current) {
      const material = halo.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.28 + Math.sin(time * 2.2 + point.z) * 0.12;
    }
  });
  return <group ref={group} position={[point.x, point.y, point.z]}>
    <mesh ref={halo} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.52, 0.72, 28]} />
      <meshBasicMaterial color={character.accent} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
    </mesh>
    <EasterEggFigure character={character} wave={near} />
    {near && <NpcSpeechBubble tone="easter" distanceFactor={distanceFactor}>
      <span className="mr-1">{character.emoji}</span>{locale === 'en' ? easterEggEn[character.id]?.line ?? character.line : character.line}
    </NpcSpeechBubble>}
  </group>;
}

/**
 * 每座島嶼登島時隨機抽 1～2 位致敬角色。
 * 站位由呼叫端以 `easterEggSpawnPlan` 依當下地形算好傳入（世界座標，含腳底高度）；
 * 走近 2.4 公尺內會亮起對話氣泡，並把台詞送到 HUD。
 */
export default function EasterEggCast({
  islandId,
  spawnPoints,
  player,
  onNpcMessage,
  bubbleDistance = 2.4,
  distanceFactor = 12,
}: {
  islandId: string;
  /** 動態算出的安全生成點（世界座標）。 */
  spawnPoints: readonly SafeSpawnPoint[];
  player: React.MutableRefObject<THREE.Vector3>;
  onNpcMessage?: (message: string) => void;
  bubbleDistance?: number;
  distanceFactor?: number;
}) {
  const cast = pickIslandEasterEggs(islandId);
  const [nearId, setNearId] = useState<string | null>(null);
  const nearRef = useRef<string | null>(null);

  useFrame(() => {
    let nearestId: string | null = null;
    let nearestLine = '';
    let nearestDistance = Infinity;
    for (let index = 0; index < cast.length; index += 1) {
      const point = spawnPoints[index % spawnPoints.length];
      if (!point) continue;
      const distance = Math.hypot(player.current.x - point.x, player.current.z - point.z);
      if (distance < bubbleDistance && distance < nearestDistance) {
        nearestId = cast[index].id;
        nearestLine = cast[index].line;
        nearestDistance = distance;
      }
    }
    if (nearestId !== nearRef.current) {
      nearRef.current = nearestId;
      setNearId(nearestId);
      if (nearestId) onNpcMessage?.(nearestLine);
    }
  });

  if (!spawnPoints.length) return null;

  return <>{cast.map((character, index) => {
    const point = spawnPoints[index % spawnPoints.length];
    return <EasterEggNpc
      key={`${islandId}-${character.id}`}
      character={character}
      point={point}
      near={nearId === character.id}
      distanceFactor={distanceFactor}
    />;
  })}</>;
}
