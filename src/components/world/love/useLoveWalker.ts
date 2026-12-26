'use client';

/**
 * 戀愛島的行走控制器：鍵盤／虛擬搖桿輸入、點擊尋路、地形碰撞、
 * 區域通知、座標回報與跟隨視角平滑，全部集中在這裡，
 * 讓 `LoveIslandScene` 只負責組裝場景。
 */
import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as Controls } from 'three-stdlib';
import { LOVE_WALK_SURFACE, getLoveGroundHeight, loveZoneAt } from './loveLayout';
import type { LoveViewMode } from './LoveIslandScene';

const WALK_SPEED = 5.6;
const MOVE_KEYS: Record<string, string> = {
  w: 'w', a: 'a', s: 's', d: 'd',
  ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd',
};

export type LoveWalkerOptions = {
  camera: THREE.Camera;
  controls: MutableRefObject<Controls | null>;
  actor: MutableRefObject<THREE.Vector3>;
  followTarget: MutableRefObject<THREE.Vector3>;
  walkTarget: MutableRefObject<THREE.Vector3 | null>;
  viewMode: LoveViewMode;
  modalOpen: boolean;
  /** 心動劇場進行中：停止自由移動，把鏡頭交給電影運鏡。 */
  paused: boolean;
  /** 坐在長椅上：輸入任意移動指令時先站起來，再恢復自由移動。 */
  sitting?: boolean;
  /** 坐姿面向：入座期間鎖定長椅正前方，避免模型轉回背板。 */
  sittingYaw?: number | null;
  onStandUp?: () => void;
  virtualDirection?: string | null;
  virtualMoveRef?: MutableRefObject<{ x: number; y: number }>;
  /** 目前可互動目標的按鈕文字；沒有目標時回傳 null。 */
  findContextLabel: () => string | null;
  /** 每幀回報可互動提示（場景端自行去重）。 */
  onContextActionChange?: (label: string | null) => void;
  onZoneEnter?: (zone: string) => void;
  onEnterStageZone?: () => void;
  onPlayerPosition: (x: number, z: number) => void;
};

export type LoveWalkerHandles = {
  moving: MutableRefObject<boolean>;
  direction: MutableRefObject<number>;
};

export function useLoveWalker({
  camera,
  controls,
  actor,
  followTarget,
  walkTarget,
  viewMode,
  modalOpen,
  paused,
  sitting = false,
  sittingYaw = null,
  onStandUp,
  virtualDirection = null,
  virtualMoveRef,
  findContextLabel,
  onContextActionChange,
  onZoneEnter,
  onEnterStageZone,
  onPlayerPosition,
}: LoveWalkerOptions): LoveWalkerHandles {
  const keys = useRef(new Set<string>());
  const moving = useRef(false);
  const direction = useRef(Math.PI);
  const zoneRef = useRef<string | null>(null);
  const reportedPosition = useRef({ x: Number.NaN, z: Number.NaN });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (modalOpen) return;
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      const key = MOVE_KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key) return;
      event.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const normalized = key.startsWith('Arrow') ? MOVE_KEYS[key] : key;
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
  }, [modalOpen]);

  useFrame(({ camera: frameCamera }, delta) => {
    if (paused) return;
    const virtualMove = virtualMoveRef?.current ?? null;
    const analogActive = Boolean(virtualMove && Math.hypot(virtualMove.x, virtualMove.y) > 0.01);
    const keyX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + (analogActive ? 0 : Number(virtualDirection === 'd') - Number(virtualDirection === 'a'));
    const keyY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + (analogActive ? 0 : Number(virtualDirection === 's') - Number(virtualDirection === 'w'));
    const input = new THREE.Vector2(keyX + (virtualMove?.x ?? 0), keyY + (virtualMove?.y ?? 0));
    let moveX = 0;
    let moveZ = 0;
    if (sitting) {
      // 坐著時任何移動意圖（方向鍵、WASD、點擊地面）都先起身。
      if (!modalOpen && (input.lengthSq() > 0 || walkTarget.current)) onStandUp?.();
      if (sittingYaw !== null) direction.current = sittingYaw;
      moving.current = false;
    } else if (input.lengthSq() && !modalOpen) {
      input.normalize();
      walkTarget.current = null;
      if (analogActive) {
        const forward = new THREE.Vector3();
        frameCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-5) forward.set(0, 0, -1);
        forward.normalize();
        moveX = forward.x * -input.y + -forward.z * input.x;
        moveZ = forward.z * -input.y + forward.x * input.x;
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
      } else {
        walkTarget.current = null;
      }
    }

    if (moveX || moveZ) {
      const magnitude = Math.hypot(moveX, moveZ);
      if (magnitude > 1) { moveX /= magnitude; moveZ /= magnitude; }
      const next = LOVE_WALK_SURFACE.resolve(actor.current.x, actor.current.z, actor.current.x + moveX * WALK_SPEED * delta, actor.current.z + moveZ * WALK_SPEED * delta);
      actor.current.set(next.x, getLoveGroundHeight(next.x, next.z), next.z);
      direction.current = Math.atan2(moveX, moveZ);
      moving.current = true;
    } else {
      moving.current = false;
    }

    const zone = loveZoneAt(actor.current.x, actor.current.z);
    if (zone && zone !== zoneRef.current) {
      zoneRef.current = zone;
      onZoneEnter?.(zone);
      if (zone === 'stage') onEnterStageZone?.();
    }

    if (Math.hypot(actor.current.x - reportedPosition.current.x, actor.current.z - reportedPosition.current.z) > 1.2 || Number.isNaN(reportedPosition.current.x)) {
      reportedPosition.current = { x: actor.current.x, z: actor.current.z };
      onPlayerPosition(actor.current.x, actor.current.z);
    }

    onContextActionChange?.(modalOpen ? null : findContextLabel());

    const current = controls.current;
    if (!current) return;
    if (viewMode === 'follow') {
      const desired = new THREE.Vector3(actor.current.x, actor.current.y + 1.0, actor.current.z);
      const smoothing = 1 - Math.exp(-delta * 6.5);
      const next = followTarget.current.clone().lerp(desired, smoothing);
      const shift = next.clone().sub(followTarget.current);
      frameCamera.position.add(shift);
      current.target.add(shift);
      followTarget.current.copy(next);
    }
    current.update();
  });

  return { moving, direction };
}
