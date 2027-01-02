'use client';

/**
 * 全站島嶼隨機登場的 8 大國民動畫「致敬」彩蛋角色。
 *
 * 角色與站位在「進入島嶼」時抽一次籤就鎖定
 * （`features/world/engine/easterEggVisit`）：50% 的造訪會出現 1～2 位角色，
 * 50% 的造訪全島沒有彩蛋。造訪期間玩家靠近、離開、再靠近都只顯示同一句
 * 台詞與同一個座標，**絕不會在 `useFrame` 或距離判定裡重抽角色**。
 *
 * 站位由呼叫端以 `npcSafeSpawn`（經 `easterEggSpawnPlan`）依當下地形算出，
 * 腳底高度直接取自生成點的 `y`（與玩家共用同一條走面曲線），不浮空也不陷地。
 */
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EasterEggCharacter } from '../../data/easterEggNpcs';
import type { EasterEggVisitRoll } from '../../features/world/engine/easterEggVisit';
import type { SafeSpawnPoint } from '../../features/world/engine/npcSafeSpawn';
import NpcSpeechBubble from './NpcSpeechBubble';
import { EasterEggFigure } from './easterEgg/EasterEggFigure';
import { easterEggEn } from '../../i18n/content/npc.en';
import { useI18n } from '../../i18n';

function EasterEggNpc({ character, point, near, distanceFactor }: {
  character: EasterEggCharacter;
  point: SafeSpawnPoint;
  near: boolean;
  distanceFactor: number;
}) {
  const { locale } = useI18n();
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const material = halo.current?.material as THREE.MeshBasicMaterial | undefined;
    if (material) material.opacity = 0.28 + Math.sin(clock.elapsedTime * 2.2 + point.z) * 0.12;
  });
  return <group position={[point.x, point.y, point.z]}>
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
 * 彩蛋角色群：只讀「本趟造訪鎖定的名單與座標」。
 * 走近 2.4 公尺內亮起對話氣泡並把台詞送到 HUD；氣泡換人只更新氣泡狀態，
 * 不會動到角色名單與座標。
 */
export default function EasterEggCast({
  visit,
  player,
  onNpcMessage,
  bubbleDistance = 2.4,
  distanceFactor = 12,
}: {
  /** 單次進島抽籤的鎖定結果（角色＋座標）。 */
  visit: EasterEggVisitRoll;
  player: React.MutableRefObject<THREE.Vector3>;
  onNpcMessage?: (message: string) => void;
  bubbleDistance?: number;
  distanceFactor?: number;
}) {
  const [nearId, setNearId] = useState<string | null>(null);
  const nearRef = useRef<string | null>(null);

  useFrame(() => {
    let nearestId: string | null = null;
    let nearestLine = '';
    let nearestDistance = Infinity;
    for (let index = 0; index < visit.characters.length; index += 1) {
      const point = visit.slots[index];
      if (!point) continue;
      const distance = Math.hypot(player.current.x - point.x, player.current.z - point.z);
      if (distance < bubbleDistance && distance < nearestDistance) {
        nearestId = visit.characters[index].id;
        nearestLine = visit.characters[index].line;
        nearestDistance = distance;
      }
    }
    if (nearestId !== nearRef.current) {
      nearRef.current = nearestId;
      setNearId(nearestId);
      if (nearestId) onNpcMessage?.(nearestLine);
    }
  });

  if (!visit.present || !visit.characters.length) return null;

  return <>{visit.characters.map((character, index) => {
    const point = visit.slots[index];
    if (!point) return null;
    return <EasterEggNpc
      key={`${visit.key}-${character.id}`}
      character={character}
      point={point}
      near={nearId === character.id}
      distanceFactor={distanceFactor}
    />;
  })}</>;
}
