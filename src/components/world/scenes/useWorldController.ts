'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import { islands } from '../../../data/islands';
import { shopByIslandId } from '../../../data/islandShops';
import type { IslandSpot } from '../../../types';
import {
  islandNpcPosition,
  islandShopPosition,
  islandSpawnPoint,
  resolveIslandPosition,
  resolveIslandSpots,
} from '../islandLayout';
import { getNpcLines } from './WorldActors';
import { worldContextLabel } from '../../../features/world/engine/worldContextLabels';
import type { ActiveLocale } from '../../../i18n/types';
import {
  AUTO_CRUISE_INTERVAL_SECONDS,
  WORLD_CAMERA_PRESETS,
  WORLD_MOVE_SPEED,
  WORLD_PORTAL_POSITION,
  WORLD_STROLL_SPEED,
  islandAt,
  islandById,
  islandCenter,
  nearestBridgeRoute,
} from './worldConfig';

export type WorldControllerOptions = {
  pick: (id: string) => void;
  focus: [number, number, number] | null;
  selectedIslandId: string;
  autoCruise: boolean;
  onCruiseChange: (value: boolean) => void;
  dailyBottleVisible: boolean;
  onOpenBottle: () => void;
  onOpenPortal: () => void;
  onOpenShop: (islandId: string) => void;
  onVisitSpot: (spot: IslandSpot) => void;
  onNpcMessage: (message: string) => void;
  modalOpen: boolean;
  followTraveler: boolean;
  virtualDirection?: string | null;
  virtualMoveRef?: { current: { x: number; y: number } };
  actionSignal?: number;
  onContextActionChange?: (label: string | null) => void;
  onEnterWalk?: (id: string) => void;
  locale?: ActiveLocale;
};

export function useWorldController({ pick, focus, selectedIslandId, autoCruise, onCruiseChange, dailyBottleVisible, onOpenBottle, onOpenPortal, onOpenShop, onVisitSpot, onNpcMessage, modalOpen, followTraveler, virtualDirection = null, virtualMoveRef, actionSignal = 0, onContextActionChange, onEnterWalk, locale = 'zh-TW' }: WorldControllerOptions) {
  const controls = useRef<Controls>(null);
  const destination = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const cruiseIndex = useRef(0);
  const cruiseElapsed = useRef(0);
  const currentIsland = useRef(islands[0].id);
  const actor = useRef((() => {
    const first = islands[0];
    const [spawnX, spawnZ] = islandSpawnPoint(first.radius ?? 3.5);
    return new THREE.Vector3(first.position[0] + spawnX, first.position[1] + 0.56, first.position[2] + spawnZ);
  })());
  const moving = useRef(false);
  const direction = useRef(0);
  const keys = useRef(new Set<string>());
  const landmarkStatus = useRef(true);
  const guideStatus = useRef(false);
  const bottleStatus = useRef(false);
  const portalStatus = useRef(false);
  const spotStatus = useRef<Record<string, boolean>>({});
  const shopStatus = useRef(false);
  const [teleport, setTeleport] = useState<{ key: number; position: [number, number, number] } | null>(null);
  const [nearLandmark, setNearLandmark] = useState(true);
  const [npcConversation, setNpcConversation] = useState<{ islandId: string; line: string } | null>(null);
  const [locatedIslandId, setLocatedIslandId] = useState(islands[0].id);
  const teleportKey = useRef(0);
  const nightLight = useRef<THREE.PointLight>(null);
  const { size } = useThree();
  const portrait = size.height > size.width;
  const handledAction = useRef(0);
  const contextLabel = useRef<string | null>(null);

  const reportContextLabel = useCallback((label: string | null) => {
    if (contextLabel.current === label) return;
    contextLabel.current = label;
    onContextActionChange?.(label);
  }, [onContextActionChange]);

  useEffect(() => () => { onContextActionChange?.(null); }, [onContextActionChange]);

  /** 群島層級最近可互動目標：傳送門、名產店、導遊 NPC、目前所在島嶼地標。 */
  const findContextTarget = useCallback(() => {
    type ContextTarget = { distance: number; label: string; run: () => void };
    const island = islandById.get(currentIsland.current);
    if (!island) return null;
    const base = islandCenter(currentIsland.current);
    const radius = island.radius ?? 3.5;
    const candidates: ContextTarget[] = [];

    const portalDistance = Math.hypot(actor.current.x - WORLD_PORTAL_POSITION.x, actor.current.z - WORLD_PORTAL_POSITION.z);
    if (portalDistance < 4.5) candidates.push({ distance: portalDistance, label: worldContextLabel('portal', locale), run: onOpenPortal });

    const shop = shopByIslandId[currentIsland.current];
    if (shop) {
      const [shopX, shopZ] = islandShopPosition(radius, island);
      const distance = Math.hypot(actor.current.x - (base.x + shopX), actor.current.z - (base.z + shopZ));
      if (distance < 2.4) candidates.push({ distance, label: worldContextLabel('shop', locale), run: () => onOpenShop(currentIsland.current) });
    }

    const npcLines = getNpcLines(currentIsland.current, locale);
    if (npcLines?.length) {
      const [guideX, guideZ] = islandNpcPosition(radius, island);
      const distance = Math.hypot(actor.current.x - (base.x + guideX), actor.current.z - (base.z + guideZ));
      // 島民招呼改由走近自動觸發，手機不再顯示右下角情境按鈕。
      if (distance < 2.6) {
        candidates.push({
          distance,
          label: worldContextLabel('npc', locale),
          run: () => {
            const line = npcLines[Math.floor(Math.random() * npcLines.length)];
            setNpcConversation({ islandId: currentIsland.current, line });
            onNpcMessage(line);
          },
        });
      }
    }

    const landmarkDistance = Math.hypot(actor.current.x - base.x, actor.current.z - (base.z - radius * 0.3));
    if (landmarkDistance < radius * 0.6) {
      candidates.push({
        distance: landmarkDistance,
        label: worldContextLabel('enter', locale, island),
        run: () => (onEnterWalk ? onEnterWalk(currentIsland.current) : pick(currentIsland.current)),
      });
    }

    candidates.sort((a, b) => a.distance - b.distance);
    return candidates[0] ?? null;
  }, [locale, onEnterWalk, onNpcMessage, onOpenPortal, onOpenShop, pick]);

  useEffect(() => {
    if (!actionSignal || actionSignal === handledAction.current) return;
    handledAction.current = actionSignal;
    findContextTarget()?.run();
  }, [actionSignal, findContextTarget]);

  const moveToIsland = useCallback((targetId: string, notify = true) => {
    onCruiseChange(false);
    const island = islandById.get(targetId);
    if (!island) return;
    if (island.hidden) {
      // 無橋秘境只能透過港口傳送陣前往，地圖點擊僅聚焦鏡頭
      if (notify) pick(targetId);
      return;
    }
    const center = islandCenter(targetId);
    const [spawnX, spawnZ] = islandSpawnPoint(island.radius ?? 3.5);
    actor.current.set(center.x + spawnX, island.position[1] + 0.56, center.z + spawnZ);
    currentIsland.current = targetId;
    setLocatedIslandId(targetId);
    keys.current.clear();
    moving.current = false;
    guideStatus.current = false;
    bottleStatus.current = false;
    setNpcConversation(null);
    onNpcMessage('');
    setTeleport({ key: ++teleportKey.current, position: [center.x, island.position[1] + 0.52, center.z] });
    setNearLandmark(true);
    if (notify) pick(targetId);
  }, [onCruiseChange, onNpcMessage, pick]);

  useEffect(() => {
    if (selectedIslandId && selectedIslandId !== currentIsland.current) moveToIsland(selectedIslandId, false);
  }, [moveToIsland, selectedIslandId]);

  useEffect(() => {
    const movementKeys: Record<string, string> = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
    const onKeyDown = (event: KeyboardEvent) => {
      if (modalOpen) return;
      const targetElement = event.target as HTMLElement | null;
      if (targetElement?.tagName === 'INPUT' || targetElement?.tagName === 'TEXTAREA') return;
      if (event.key === 'Enter') {
        if (nearLandmark) { event.preventDefault(); pick(currentIsland.current); }
        return;
      }
      const key = movementKeys[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? ({ ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' } as Record<string, string>)[key] : key;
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
  }, [modalOpen, nearLandmark, pick]);

  useEffect(() => { cruiseIndex.current = 0; cruiseElapsed.current = 0; }, [autoCruise]);

  useFrame(({ camera, clock }, delta) => {
    const island = islandById.get(currentIsland.current)!;
    const base = islandCenter(currentIsland.current);
    const radius = island.radius ?? 3.5;
    if (nightLight.current) nightLight.current.position.set(base.x, base.y + 2.2, base.z);
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    // 類比搖桿已提供 360° 推力時，不再疊加八方向字串，避免方向被扭曲或推力被正規化。
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    if (input.lengthSq()) {
      const analogThrust = analogActive ? Math.min(1, Math.hypot(virtualMove!.x, virtualMove!.y)) : 1;
      input.normalize();
      if (analogActive) {
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        const nextX = forward.x * -input.y + -forward.z * input.x;
        const nextY = forward.z * -input.y + forward.x * input.x;
        const magnitude = Math.hypot(nextX, nextY);
        input.set(magnitude > 1 ? nextX / magnitude : nextX, magnitude > 1 ? nextY / magnitude : nextY);
        input.multiplyScalar(analogThrust);
      }
      moving.current = true;
      direction.current = Math.atan2(input.x, input.y);
      const previousX = actor.current.x;
      const previousZ = actor.current.z;
      const nextX = previousX + input.x * delta * WORLD_MOVE_SPEED;
      const nextZ = previousZ + input.y * delta * WORLD_MOVE_SPEED;
      const targetIsland = islandAt(nextX, nextZ);
      if (targetIsland) {
        const resolved = resolveIslandPosition(
          targetIsland,
          nextX - targetIsland.position[0],
          nextZ - targetIsland.position[2],
          { clampToShore: false, move: { x: input.x, z: input.y } },
        );
        actor.current.set(targetIsland.position[0] + resolved.x, targetIsland.position[1] + 0.56, targetIsland.position[2] + resolved.z);
        if (targetIsland.id !== currentIsland.current) {
          currentIsland.current = targetIsland.id;
          setLocatedIslandId(targetIsland.id);
          setNpcConversation(null);
          guideStatus.current = false;
          bottleStatus.current = false;
          onCruiseChange(false);
          pick(targetIsland.id);
        }
      } else {
        const route = nearestBridgeRoute(nextX, nextZ, currentIsland.current);
        if (route && route.distance <= 0.76) {
          const perpendicular = new THREE.Vector2(-route.tangent.y, route.tangent.x);
          const lateral = THREE.MathUtils.clamp((nextX - route.point.x) * perpendicular.x + (nextZ - route.point.z) * perpendicular.y, -0.43, 0.43);
          actor.current.set(route.point.x + perpendicular.x * lateral, route.point.y + 0.06, route.point.z + perpendicular.y * lateral);
        } else {
          actor.current.x = previousX;
          actor.current.z = previousZ;
        }
      }
    } else {
      moving.current = false;
      const [homeX, homeZ] = islandSpawnPoint(radius);
      const strollX = base.x + homeX + Math.sin(clock.elapsedTime * WORLD_STROLL_SPEED) * 0.5;
      const strollZ = base.z + homeZ + Math.cos(clock.elapsedTime * WORLD_STROLL_SPEED) * 0.5;
      const nextX = THREE.MathUtils.damp(actor.current.x, strollX, 0.45, delta);
      const nextZ = THREE.MathUtils.damp(actor.current.z, strollZ, 0.45, delta);
      const strollIsland = islandAt(nextX, nextZ);
      if (strollIsland?.id === currentIsland.current) {
        actor.current.x = nextX;
        actor.current.z = nextZ;
        actor.current.y = strollIsland.position[1] + 0.56;
      } else if (strollIsland) {
        actor.current.x = nextX;
        actor.current.z = nextZ;
        actor.current.y = strollIsland.position[1] + 0.56;
      }
    }
    const landmarkX = base.x;
    const landmarkZ = base.z - radius * 0.3;
    const atLandmark = Math.hypot(actor.current.x - landmarkX, actor.current.z - landmarkZ) < radius * 0.34;
    if (landmarkStatus.current !== atLandmark) {
      landmarkStatus.current = atLandmark;
      setNearLandmark(atLandmark);
    }
    const npcLines = getNpcLines(currentIsland.current, locale);
    const [guideOffsetX, guideOffsetZ] = islandNpcPosition(radius, island);
    const npcX = base.x + guideOffsetX;
    const npcZ = base.z + guideOffsetZ;
    const nearGuide = !!npcLines && Math.hypot(actor.current.x - npcX, actor.current.z - npcZ) < 1.85;
    if (nearGuide !== guideStatus.current) {
      guideStatus.current = nearGuide;
      if (nearGuide && npcLines) {
        const line = npcLines[Math.floor(Math.random() * npcLines.length)];
        setNpcConversation({ islandId: currentIsland.current, line });
        onNpcMessage(line);
      } else {
        setNpcConversation(null);
        onNpcMessage('');
      }
    }
    if (dailyBottleVisible && currentIsland.current === 'particle-island') {
      const bottleX = base.x + radius * 0.56;
      const bottleZ = base.z + radius * 0.55;
      const touchingBottle = Math.hypot(actor.current.x - bottleX, actor.current.z - bottleZ) < 1.05;
      if (touchingBottle && !bottleStatus.current) onOpenBottle();
      bottleStatus.current = touchingBottle;
    } else bottleStatus.current = false;
    const islandShop = shopByIslandId[currentIsland.current];
    if (islandShop) {
      const [shopX, shopZ] = islandShopPosition(radius, island);
      const nearShop = Math.hypot(actor.current.x - (base.x + shopX), actor.current.z - (base.z + shopZ)) < 1.35;
      if (nearShop && !shopStatus.current && !modalOpen) onOpenShop(currentIsland.current);
      shopStatus.current = nearShop;
    } else shopStatus.current = false;
    const nearPortal = Math.hypot(actor.current.x - WORLD_PORTAL_POSITION.x, actor.current.z - WORLD_PORTAL_POSITION.z) < 3.0;
    if (nearPortal && !portalStatus.current && !modalOpen) onOpenPortal();
    portalStatus.current = nearPortal;
    for (const spot of resolveIslandSpots(island)) {
      const sx = base.x + spot.offset[0];
      const sz = base.z + spot.offset[1];
      const nearSpot = Math.hypot(actor.current.x - sx, actor.current.z - sz) < 2.7;
      if (nearSpot && !spotStatus.current[spot.id]) onVisitSpot(spot);
      spotStatus.current[spot.id] = nearSpot;
    }
    reportContextLabel(modalOpen ? null : findContextTarget()?.label ?? null);

    if (!controls.current) return;
    let destinationIsland = focus;
    if (autoCruise) {
      cruiseElapsed.current += delta;
      if (cruiseElapsed.current > AUTO_CRUISE_INTERVAL_SECONDS) {
        cruiseElapsed.current = 0;
        cruiseIndex.current = (cruiseIndex.current + 1) % islands.length;
      }
      destinationIsland = islands[cruiseIndex.current].position;
    }
    if (!destinationIsland && !followTraveler) return;
    if (followTraveler && !autoCruise) {
      destination.current.set(actor.current.x, actor.current.y + (portrait ? WORLD_CAMERA_PRESETS.followHeightPortrait : WORLD_CAMERA_PRESETS.followHeight), actor.current.z + (portrait ? WORLD_CAMERA_PRESETS.followDistancePortrait : WORLD_CAMERA_PRESETS.followDistance));
      target.current.copy(actor.current);
      const alpha = 1 - Math.exp(-delta * WORLD_CAMERA_PRESETS.followLerp);
      camera.position.lerp(destination.current, alpha);
      controls.current.target.lerp(target.current, alpha);
      controls.current.update();
      return;
    }
    if (!destinationIsland) return;
    const challenge = destinationIsland === islands.find((entry) => entry.id === 'n1-challenge-island')?.position;
    destination.current.set(destinationIsland[0], destinationIsland[1] + (autoCruise ? WORLD_CAMERA_PRESETS.cruiseHeight : portrait ? WORLD_CAMERA_PRESETS.focusHeightPortrait : challenge ? WORLD_CAMERA_PRESETS.challengeHeight : WORLD_CAMERA_PRESETS.focusHeight), destinationIsland[2] + (autoCruise ? WORLD_CAMERA_PRESETS.cruiseDistance : portrait ? WORLD_CAMERA_PRESETS.focusDistancePortrait : challenge ? WORLD_CAMERA_PRESETS.challengeDistance : WORLD_CAMERA_PRESETS.focusDistance));
    target.current.set(...destinationIsland);
    const alpha = 1 - Math.exp(-delta * (autoCruise ? WORLD_CAMERA_PRESETS.cruiseLerp : WORLD_CAMERA_PRESETS.focusLerp));
    camera.position.lerp(destination.current, alpha);
    controls.current.target.lerp(target.current, alpha);
    controls.current.update();
  });

  return { controls, actor, moving, direction, teleport, nearLandmark, npcConversation, locatedIslandId, nightLight, moveToIsland, setNpcConversation };
}
