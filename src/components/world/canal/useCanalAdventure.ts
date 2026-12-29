'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useI18n } from '../../../i18n';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { Island, IslandSpot } from '../../../types';
import { buildDailyTreasureSpots, type DailyTreasureSpot } from '../../../utils/dailyTreasure';
import { playDangoChime } from '../../../utils/soundEffects';
import { CANAL_BRIDGES, CANAL_WATER_EDGE } from '../islandLayout';
import type { TreasureBurstMark } from '../TreasureField';
import type { YataiFoodId } from '../CanalYataiArt';
import { YATAI, type YataiStall } from './canalYatai';
import { ROAMERS, roamerPose } from './canalNpcs';
import {
  SPAWN,
  SPOT_POINTS,
  WALK_Y,
  resolveCanalPosition,
  type CanalFirework,
  type SpotPoint,
} from './canalSceneConfig';

type CanalAdventureOptions = {
  island: Island;
  modalOpen: boolean;
  virtualDirection: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal: number;
  fireworks: CanalFirework[];
  treasureDate: string;
  collectedTreasureIds: string[];
  restoreViewSignal: number;
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  onTreasureNearChange?: (near: boolean) => void;
  onSkyViewChange?: (active: boolean) => void;
  onCollectTreasure?: (spot: DailyTreasureSpot) => void;
  onDango?: (id: YataiFoodId) => void;
  onBack: () => void;
};

/**
 * 運河島的移動、鏡頭跟隨、景點／NPC／屋台偵測與寶物收集。
 * 所有狀態與 useFrame 都集中在這裡，場景組裝器只負責把結果接到 JSX。
 */
export function useCanalAdventure({
  island,
  modalOpen,
  virtualDirection,
  virtualMoveRef,
  actionSignal,
  fireworks,
  treasureDate,
  collectedTreasureIds,
  restoreViewSignal,
  onVisitSpot,
  onNpcMessage,
  onTreasureNearChange,
  onSkyViewChange,
  onCollectTreasure,
  onDango,
  onBack,
}: CanalAdventureOptions) {
  const { locale, t } = useI18n();
  const stallLine = (stall: YataiStall) => (locale === 'en' ? stall.lineEn : stall.line);
  const actor = useRef(new THREE.Vector3(SPAWN.x, WALK_Y, SPAWN.z));
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const keys = useRef(new Set<string>());
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const spotStatus = useRef<Record<string, boolean>>({});
  const handledActionSignal = useRef(0);
  const controls = useRef<Controls>(null);
  const followTarget = useRef(new THREE.Vector3(SPAWN.x, WALK_Y + 1.1, SPAWN.z));
  const skyView = useRef<{ until: number; offset: THREE.Vector3 | null; focus: THREE.Vector3 | null }>({ until: 0, offset: null, focus: null });
  const skyViewActiveRef = useRef(false);
  const rippleKey = useRef(0);
  const nearYataiRef = useRef<number | null>(null);
  const [ripple, setRipple] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const [activeStall, setActiveStall] = useState<number | null>(null);
  const [nearNpc, setNearNpc] = useState<string | null>(null);
  const nearNpcRef = useRef<string | null>(null);
  const [treasureBursts, setTreasureBursts] = useState<TreasureBurstMark[]>([]);
  const treasureBurstKey = useRef(0);
  const treasureNearRef = useRef(false);
  const { camera } = useThree();

  const spotPoints = useMemo<SpotPoint[]>(() => SPOT_POINTS.flatMap((point) => {
    const spot = island.spots.find((entry) => entry.id === point.id);
    return spot ? [{ ...point, spot }] : [];
  }), [island.spots]);

  const treasureSpots = useMemo<DailyTreasureSpot[]>(() => {
    if (!treasureDate || !onCollectTreasure) return [];
    const candidates: { x: number; z: number }[] = [];
    for (const x of [-14.6, -14.0, 14.0, 14.6, -8.2, 8.2]) {
      for (let z = -46; z <= 46; z += 4) candidates.push({ x, z });
    }
    for (const bridge of CANAL_BRIDGES) candidates.push({ x: 0, z: bridge.z });
    const blocked = (x: number, z: number) => {
      const resolved = resolveCanalPosition(x, z);
      if (Math.hypot(resolved.x - x, resolved.z - z) > 0.05) return true;
      if (Math.abs(x) < CANAL_WATER_EDGE && !resolved.onBridge) return true;
      if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 4) return true;
      if (SPOT_POINTS.some((point) => Math.hypot(x - point.x, z - point.z) < 2.4)) return true;
      return YATAI.some((stall) => Math.hypot(x - stall.x, z - stall.z) < 2.2);
    };
    return buildDailyTreasureSpots({
      islandId: island.id,
      date: treasureDate,
      candidates,
      blocked,
      minGap: 3.6,
    });
  }, [island.id, onCollectTreasure, treasureDate]);

  const visibleTreasureSpots = useMemo(
    () => treasureSpots.filter((spot) => !collectedTreasureIds.includes(spot.id)),
    [collectedTreasureIds, treasureSpots],
  );

  const collectTreasure = useCallback((spot: DailyTreasureSpot) => {
    setTreasureBursts((current) => [
      ...current.slice(-2),
      { key: ++treasureBurstKey.current, position: [spot.x, resolveCanalPosition(spot.x, spot.z).y + 0.9, spot.z] },
    ]);
    onCollectTreasure?.(spot);
  }, [onCollectTreasure]);

  const buyYatai = useCallback((stall: YataiStall) => {
    setCelebrate((value) => value + 1);
    playDangoChime();
    onNpcMessage(stallLine(stall));
    onDango?.(stall.id);
  }, [onDango, onNpcMessage]);

  const walkTo = useCallback((x: number, z: number) => {
    const resolved = resolveCanalPosition(x, z, { x: actor.current.x, z: actor.current.z });
    walkTarget.current = new THREE.Vector3(resolved.x, resolved.y, resolved.z);
    setRipple({ key: ++rippleKey.current, position: [resolved.x, resolved.y + 0.03, resolved.z] });
  }, []);

  const doAction = useCallback(() => {
    let treasure: DailyTreasureSpot | null = null;
    let treasureDistance = Infinity;
    for (const spot of visibleTreasureSpots) {
      const distance = Math.hypot(actor.current.x - spot.x, actor.current.z - spot.z);
      if (distance < 2.8 && distance < treasureDistance) {
        treasure = spot;
        treasureDistance = distance;
      }
    }
    if (treasure) {
      collectTreasure(treasure);
      return;
    }
    if (nearYataiRef.current !== null) {
      buyYatai(YATAI[nearYataiRef.current]);
      return;
    }
    let nearest: SpotPoint | null = null;
    let best = Infinity;
    for (const point of spotPoints) {
      const distance = Math.hypot(actor.current.x - point.x, actor.current.z - point.z);
      if (distance < best) {
        best = distance;
        nearest = point;
      }
    }
    if (nearest) {
      walkTo(nearest.x, nearest.z);
      onNpcMessage(t('前往最近的景點：{name}', { name: nearest.spot.name }));
    }
  }, [buyYatai, collectTreasure, onNpcMessage, spotPoints, visibleTreasureSpots, walkTo]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledActionSignal.current) return;
    handledActionSignal.current = actionSignal;
    doAction();
  }, [actionSignal, doAction]);

  const lastBurst = fireworks.length ? fireworks[fireworks.length - 1] : null;

  useEffect(() => {
    if (!lastBurst) return;
    // 施放煙火時鎖定煙火座標，鏡頭平滑拉遠、上仰對準夜空施放點。
    skyView.current = {
      until: performance.now() + 4200,
      offset: null,
      focus: new THREE.Vector3(lastBurst.position[0], lastBurst.position[1], lastBurst.position[2]),
    };
  }, [lastBurst]);

  useEffect(() => {
    if (!restoreViewSignal) return;
    skyView.current.until = 0;
  }, [restoreViewSignal]);

  useEffect(() => {
    camera.position.set(SPAWN.x - 6.5, WALK_Y + 7.6, SPAWN.z + 14);
    camera.lookAt(SPAWN.x, WALK_Y + 1.1, SPAWN.z);
    followTarget.current.set(SPAWN.x, WALK_Y + 1.1, SPAWN.z);
    if (controls.current) {
      controls.current.target.copy(followTarget.current);
      controls.current.update();
    }
  }, [camera]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onBack(); return; }
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
        event.preventDefault();
        doAction();
        return;
      }
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? movementKeys[key] : key;
      if (normalized) keys.current.delete(normalized);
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
  }, [doAction, modalOpen, onBack]);

  useFrame(({ camera: frameCamera, clock }, delta) => {
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    // 類比搖桿已提供 360° 推力時，不再疊加八方向字串，避免方向被扭曲。
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    let moveX = 0;
    let moveZ = 0;
    let running = false;
    if (input.lengthSq() && !modalOpen) {
      const analogThrust = analogActive ? Math.min(1, Math.hypot(virtualMove!.x, virtualMove!.y)) : 1;
      input.normalize();
      walkTarget.current = null;
      if (analogActive) {
        // 以鏡頭為基準：推往畫面上方就是往鏡頭前方走，轉動視角後仍直覺。
        const forward = new THREE.Vector3();
        frameCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        moveX = (forward.x * -input.y + -forward.z * input.x) * analogThrust;
        moveZ = (forward.z * -input.y + forward.x * input.x) * analogThrust;
        const magnitude = Math.hypot(moveX, moveZ);
        if (magnitude > 1) {
          moveX /= magnitude;
          moveZ /= magnitude;
        }
      } else {
        moveX = input.x;
        moveZ = input.y;
      }
    } else if (walkTarget.current && !modalOpen) {
      const dx = walkTarget.current.x - actor.current.x;
      const dz = walkTarget.current.z - actor.current.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.18) {
        moveX = dx / distance;
        moveZ = dz / distance;
        running = true;
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const speed = running ? 7.4 : 5.2;
      const resolved = resolveCanalPosition(actor.current.x + moveX * speed * delta, actor.current.z + moveZ * speed * delta, { x: actor.current.x, z: actor.current.z });
      actor.current.set(resolved.x, resolved.y, resolved.z);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    for (const point of spotPoints) {
      const nearSpot = Math.hypot(actor.current.x - point.x, actor.current.z - point.z) < 3.2;
      if (nearSpot && !spotStatus.current[point.id]) onVisitSpot(point.spot);
      spotStatus.current[point.id] = nearSpot;
    }

    const nearTreasure = !modalOpen && visibleTreasureSpots.some(
      (spot) => Math.hypot(actor.current.x - spot.x, actor.current.z - spot.z) < 2.8,
    );
    if (nearTreasure !== treasureNearRef.current) {
      treasureNearRef.current = nearTreasure;
      onTreasureNearChange?.(nearTreasure);
    }

    const candidates: { id: string; line: string; distance: number }[] = [];
    ROAMERS.forEach((roamer, index) => {
      const pose = roamerPose(index, clock.elapsedTime);
      const distance = Math.hypot(actor.current.x - pose.x, actor.current.z - pose.z);
      if (distance < 2.1) candidates.push({ id: `roam-${index}`, line: roamer.line, distance });
    });
    candidates.sort((left, right) => left.distance - right.distance);
    const nearest = candidates[0] ?? null;
    if ((nearest?.id ?? null) !== nearNpcRef.current) {
      nearNpcRef.current = nearest?.id ?? null;
      setNearNpc(nearest?.id ?? null);
      if (nearest) onNpcMessage(nearest.line);
    }

    let stallIndex: number | null = null;
    YATAI.forEach((stall, index) => {
      if (Math.hypot(actor.current.x - stall.x, actor.current.z - stall.z) < 2.7) stallIndex = index;
    });
    if (stallIndex !== nearYataiRef.current) {
      nearYataiRef.current = stallIndex;
      setActiveStall(stallIndex);
    }

    const current = controls.current;
    if (!current) return;

    const sky = skyView.current;
    const now = performance.now();
    const skyActive = sky.until > now;
    const restoring = !skyActive && sky.offset !== null;
    if (skyActive !== skyViewActiveRef.current) {
      skyViewActiveRef.current = skyActive;
      onSkyViewChange?.(skyActive);
    }

    if (!skyActive && !restoring) {
      const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.1, actor.current.z);
      const smoothing = 1 - Math.exp(-delta * 6.5);
      const next = followTarget.current.clone().lerp(desired, smoothing);
      const shift = next.clone().sub(followTarget.current);
      frameCamera.position.add(shift);
      current.target.add(shift);
      followTarget.current.copy(next);
      current.update();
      return;
    }

    if (skyActive) {
      if (!sky.offset) sky.offset = frameCamera.position.clone().sub(followTarget.current);
      const k = 1 - Math.exp(-delta * 3.2);
      const low = new THREE.Vector3(actor.current.x - 2, WALK_Y + 1.3, actor.current.z + 19);
      const high = sky.focus ?? new THREE.Vector3(actor.current.x, WALK_Y + 15, actor.current.z - 10);
      frameCamera.position.lerp(low, k);
      followTarget.current.lerp(high, k);
      current.target.copy(followTarget.current);
      current.update();
      return;
    }

    const home = followTarget.current.clone().add(sky.offset as THREE.Vector3);
    frameCamera.position.lerp(home, 1 - Math.exp(-delta * 4.5));
    current.target.copy(followTarget.current);
    current.update();
    if (frameCamera.position.distanceTo(home) < 0.2) sky.offset = null;
  });

  return {
    actor,
    moving,
    direction,
    controls,
    ripple,
    celebrate,
    activeStall,
    nearNpc,
    spotPoints,
    visibleTreasureSpots,
    treasureBursts,
    buyYatai,
    walkTo,
    collectTreasure,
  };
}
