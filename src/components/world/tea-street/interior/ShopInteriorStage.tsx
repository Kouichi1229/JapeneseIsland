'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import {
  getShopInterior,
  resolveShopInteriorPosition,
  shopEntryPose,
  shopInteriorHeightAt,
} from '../../../../features/world/engine/teaStreetShopInteriors';
import {
  shopExitCamera,
  shopExitDistance,
  shopExitPeekWeight,
  shopExitReached,
} from '../../../../features/world/engine/teaStreetShopExit';
import { shopVisitProgress, type ShopVisitState } from '../../../../features/world/engine/teaStreetShopVisit';
import ShopInteriorRoom from './ShopInteriorRoom';
import ShopInteriorFurniture from './ShopInteriorFurniture';
import ShopInteriorNpc from './ShopInteriorNpc';
import ShopInteriorExit from './ShopInteriorExit';
import type { ShopReactionState } from '../shopReaction';

const MOVE_KEYS: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
const INDOOR_SPEED = 2.6;
/** 每幀重複使用的向量，避免在 useFrame 裡一直 new。 */
const cameraPosition = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();
const exitPosition = new THREE.Vector3();
const exitTarget = new THREE.Vector3();
const smoothstep = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/**
 * 進店後的室內舞台：把玩家搬進房間、拉一條從街景到店內的鏡頭，
 * 之後交給固定機位，玩家用 WASD／虛擬搖桿／點地板在店內走動看店。
 */
export default function ShopInteriorStage({
  visit,
  actor,
  moving,
  direction,
  controls,
  virtualMoveRef,
  reaction,
  english,
  preview = false,
  frozen = false,
  exitHighlight = false,
  onTalk,
  onExit,
}: {
  visit: ShopVisitState;
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  controls: React.MutableRefObject<Controls | null>;
  virtualMoveRef?: { current: { x: number; y: number } };
  reaction: ShopReactionState;
  english: boolean;
  preview?: boolean;
  /** 對話浮層或全站彈窗開啟時凍結走動。 */
  frozen?: boolean;
  /** 答完該店題目：門口光圈與金色 ▼ 一起亮起來。 */
  exitHighlight?: boolean;
  onTalk?: () => void;
  /** 踩進門口光圈或點箭頭：走出店面回到茶屋街。 */
  onExit?: () => void;
}) {
  const shop = getShopInterior(visit.station ?? 'wagashi');
  const camera = useThree((state) => state.camera);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const exitView = useMemo(() => shopExitCamera(shop.id), [shop.id]);
  const peek = useRef(0);
  const exitFired = useRef(false);
  const startView = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const interiorView = useRef({
    position: new THREE.Vector3(...shop.camera.position),
    target: new THREE.Vector3(...shop.camera.target),
  });

  useEffect(() => {
    const current = controls.current;
    interiorView.current.position.set(...shop.camera.position);
    interiorView.current.target.set(...shop.camera.target);
    exitPosition.set(...exitView.position);
    exitTarget.set(...exitView.target);
    peek.current = 0;
    startView.current = {
      position: camera.position.clone(),
      target: current ? current.target.clone() : new THREE.Vector3(),
    };
    // 直接站在店內（截圖機位或重新整理）時，一次把玩家與鏡頭擺到定位。
    if (visit.stage === 'inside') {
      actor.current.set(shop.spawn[0], shopInteriorHeightAt(), shop.spawn[1]);
      direction.current = Math.PI / 2;
      camera.position.copy(interiorView.current.position);
      if (current) current.target.copy(interiorView.current.target);
      camera.lookAt(interiorView.current.target);
    }
    const limits = current
      ? { minDistance: current.minDistance, maxDistance: current.maxDistance, minPolarAngle: current.minPolarAngle, maxPolarAngle: current.maxPolarAngle }
      : null;
    if (current) {
      // 店內是固定機位：軌道半徑剛好等於待機機位到落點的距離，不會繞到牆外。
      const radius = interiorView.current.position.distanceTo(interiorView.current.target);
      current.minDistance = radius;
      current.maxDistance = radius;
      current.minPolarAngle = 0.5;
      current.maxPolarAngle = 1.44;
    }
    return () => {
      if (!current || !limits) return;
      current.minDistance = limits.minDistance;
      current.maxDistance = limits.maxDistance;
      current.minPolarAngle = limits.minPolarAngle;
      current.maxPolarAngle = limits.maxPolarAngle;
    };
  }, [actor, camera, controls, direction, shop.camera.position, shop.camera.target, shop.spawn, visit.stage]);

  // 每次重新進店都能再踩一次出口光圈。
  useEffect(() => {
    if (visit.stage !== 'inside') exitFired.current = false;
  }, [visit.stage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = MOVE_KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
      walkTarget.current = null;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = MOVE_KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (key) keys.current.delete(key);
    };
    const onBlur = () => keys.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const walkTo = useCallback((x: number, z: number) => {
    const [nextX, nextZ] = resolveShopInteriorPosition(shop.id, x, z);
    walkTarget.current = new THREE.Vector3(nextX, shopInteriorHeightAt(), nextZ);
  }, [shop.id]);

  useFrame((_, delta) => {
    const current = controls.current;
    const stage = visit.stage;
    if (stage === 'entering' || stage === 'exiting') {
      const progress = smoothstep(shopVisitProgress(visit));
      const pose = shopEntryPose(shop.id, progress);
      actor.current.set(pose.x, shopInteriorHeightAt(), pose.z);
      direction.current = pose.yaw;
      moving.current = true;
      const from = startView.current;
      if (!from) return;
      // 直接寫入相機位置與朝向：軌道控制器在進出店期間關閉，不會把鏡頭拉回牆邊。
      camera.position.lerpVectors(from.position, interiorView.current.position, progress);
      const target = new THREE.Vector3().lerpVectors(from.target, interiorView.current.target, progress);
      if (current) current.target.copy(target);
      camera.lookAt(target);
      return;
    }
    if (stage !== 'inside') return;
    if (preview || frozen) {
      moving.current = false;
    } else {
      const analog = virtualMoveRef?.current ?? null;
      const analogActive = Boolean(analog && Math.hypot(analog.x, analog.y) > 0.01);
      const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a'));
      const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w'));
      let moveX = keyX + (analogActive ? analog!.x : 0);
      let moveZ = keyY + (analogActive ? analog!.y : 0);
      if (Math.hypot(moveX, moveZ) > 0.01) {
        walkTarget.current = null;
        const magnitude = Math.hypot(moveX, moveZ);
        moveX /= magnitude;
        moveZ /= magnitude;
      } else if (walkTarget.current) {
        const dx = walkTarget.current.x - actor.current.x;
        const dz = walkTarget.current.z - actor.current.z;
        const distance = Math.hypot(dx, dz);
        if (distance > 0.1) {
          moveX = dx / distance;
          moveZ = dz / distance;
        } else {
          walkTarget.current = null;
        }
      }
      if (moveX || moveZ) {
        const [nextX, nextZ] = resolveShopInteriorPosition(
          shop.id,
          actor.current.x + moveX * INDOOR_SPEED * delta,
          actor.current.z + moveZ * INDOOR_SPEED * delta,
        );
        actor.current.set(nextX, shopInteriorHeightAt(), nextZ);
        direction.current = Math.atan2(moveX, moveZ);
        moving.current = true;
      } else {
        moving.current = false;
      }
    }

    // 門口出口：走近光圈鏡頭就轉向門洞，踩進光圈立刻走出店面。
    const distanceToExit = shopExitDistance(shop.id, actor.current.x, actor.current.z);
    peek.current = THREE.MathUtils.damp(peek.current, shopExitPeekWeight(distanceToExit), 4.5, delta);
    cameraPosition.lerpVectors(interiorView.current.position, exitPosition, peek.current);
    cameraTarget.lerpVectors(interiorView.current.target, exitTarget, peek.current);
    // 店內待機一律鎖在安全機位：關掉對話框、拖曳或殘餘阻尼都不會把鏡頭推進米色牆體。
    camera.position.copy(cameraPosition);
    if (current) current.target.copy(cameraTarget);
    camera.lookAt(cameraTarget);
    if (!preview && !frozen && onExit && shopExitReached(shop.id, actor.current.x, actor.current.z) && !exitFired.current) {
      exitFired.current = true;
      onExit();
    }
  });

  const walk = shop.walk;
  return <group>
    <ShopInteriorRoom spec={shop} />
    <ShopInteriorFurniture spec={shop} />
    <ShopInteriorNpc
      npc={shop.npc}
      actor={actor}
      reaction={reaction}
      english={english}
      preview={preview}
      onTalk={onTalk}
    />
    <ShopInteriorExit shopId={shop.id} highlight={exitHighlight} onExit={onExit} />
    <mesh
      position={[(walk.minX + walk.maxX) / 2, 0.05, (walk.minZ + walk.maxZ) / 2]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(event) => { event.stopPropagation(); walkTo(event.point.x, event.point.z); }}
    >
      <planeGeometry args={[walk.maxX - walk.minX, walk.maxZ - walk.minZ]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  </group>;
}
