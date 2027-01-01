'use client';

/**
 * 冬夜合掌村的玩家走動與過肩跟隨鏡頭。
 *
 * 三種輸入都走同一條路：鍵盤 WASD／方向鍵、手機左下角虛擬搖桿，
 * 以及畫面上的點擊走位（父層把目標寫進 `walkTarget`）。
 * 每一步都先問過純計算走面（建築推出、河岸與分區邊界），
 * 鏡頭則平滑跟在角色後上方，玩家可用滑鼠／雙指拖曳微調環繞角度。
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { SHIRAKAWA_FOLLOW_CAMERA, SHIRAKAWA_PLAYER } from '../../../data/shirakawa/player';
import { SHIRAKAWA_INTERIOR_CAMERA, SHIRAKAWA_INTERIOR_ENTRY } from '../../../features/shirakawa/engine/shirakawaInterior';
import {
  shirakawaInteriorCameraLook,
  shirakawaInteriorResolve,
  shirakawaInteriorSpawn,
} from '../../../features/shirakawa/engine/shirakawaInteriorWalk';
import {
  shirakawaFollowCameraPose,
  shirakawaFollowShift,
  shirakawaFollowTarget,
} from '../../../features/shirakawa/engine/shirakawaFollowCamera';
import { shirakawaFinalePose } from '../../../features/shirakawa/engine/shirakawaFinaleCamera';
import { shirakawaGoldSealShowcaseCamera } from '../../../features/shirakawa/engine/shirakawaGoldSealShowcase';
import { shirakawaMoveIntent, shirakawaStepToward } from '../../../features/shirakawa/engine/shirakawaWalkMotion';
import {
  shirakawaResolveWalkPosition,
  shirakawaWalkHeight,
  shirakawaWalkSpawn,
} from '../../../features/shirakawa/engine/shirakawaWalkSurface';

export type ShirakawaWalkSurface = 'zone' | 'interior';

export interface ShirakawaWalkTarget {
  x: number;
  z: number;
  /** 走到定位後要做的事（開寒暄框、觸發站牌互動）。 */
  onArrive?: () => void;
}

export interface ShirakawaWalkState {
  actor: React.MutableRefObject<THREE.Vector3>;
  moving: React.MutableRefObject<boolean>;
  direction: React.MutableRefObject<number>;
  walkTarget: React.MutableRefObject<ShirakawaWalkTarget | null>;
}

const KEY_MAP: Record<string, string> = {
  w: 'w', a: 'a', s: 's', d: 'd',
  ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd',
};
const FORWARD = new THREE.Vector3();
const LOOK_SCRATCH = new THREE.Vector3();
const FINALE_POSITION = new THREE.Vector3();
const FINALE_TARGET = new THREE.Vector3();
const SHOWCASE_POSITION = new THREE.Vector3();
const SHOWCASE_TARGET = new THREE.Vector3();

export default function ShirakawaWalkRig({
  surface,
  zoneId,
  fov,
  frozen = false,
  binocular = false,
  finaleElapsed = -1,
  showcaseElapsed = -1,
  virtualMoveRef,
  walk,
}: {
  surface: ShirakawaWalkSurface;
  zoneId: ShirakawaZoneId;
  /** 分區機位的視野角（室內固定 54 度）。 */
  fov: number;
  /** 對話框、巴士面板開啟時凍結移動。 */
  frozen?: boolean;
  /** 望遠鏡賞景中：整幀讓給目鏡相機，這裡不碰任何鏡頭參數。 */
  binocular?: boolean;
  /** 全村亮燈大結局：>= 0 時鏡頭改走拉遠曲線，玩家暫時不能轉鏡頭。 */
  finaleElapsed?: number;
  /** 村長頒獎演出：>= 0 時鏡頭平滑拉近對準玩家，玩家暫時不能轉鏡頭。 */
  showcaseElapsed?: number;
  virtualMoveRef?: { current: { x: number; y: number } };
  walk: ShirakawaWalkState;
}) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const keys = useRef(new Set<string>());
  const followTarget = useRef(new THREE.Vector3(0, 1.05, 0));
  // 走位被牆擋住（例如站在小亭裡的村長）時，卡住超過 0.5 秒就視同抵達。
  const stuckFor = useRef(0);
  const stuckTarget = useRef<ShirakawaWalkTarget | null>(null);
  const camera = useThree((state) => state.camera);
  const { actor, moving, direction, walkTarget } = walk;

  // 換分區／進屋：角色回到安全出生點，鏡頭擺到角色後上方。
  useEffect(() => {
    const spawn = surface === 'interior' ? shirakawaInteriorSpawn() : shirakawaWalkSpawn(zoneId);
    const groundY = surface === 'interior' ? 0 : shirakawaWalkHeight(zoneId, spawn.x, spawn.z);
    actor.current.set(spawn.x, groundY, spawn.z);
    direction.current = surface === 'interior' ? SHIRAKAWA_INTERIOR_ENTRY.yaw : Math.PI;
    moving.current = false;
    walkTarget.current = null;
    if (surface === 'interior') {
      const [x, y, z] = SHIRAKAWA_INTERIOR_CAMERA.position;
      camera.position.set(x, y, z);
      followTarget.current.set(...SHIRAKAWA_INTERIOR_CAMERA.target);
      camera.lookAt(followTarget.current);
      (camera as THREE.PerspectiveCamera).fov = SHIRAKAWA_INTERIOR_CAMERA.fov;
    } else {
      const pose = shirakawaFollowCameraPose(spawn.x, groundY, spawn.z);
      camera.position.set(...pose.position);
      followTarget.current.set(...pose.target);
      camera.lookAt(followTarget.current);
      (camera as THREE.PerspectiveCamera).fov = fov;
    }
    camera.updateProjectionMatrix();
    const current = controls.current;
    if (current) {
      current.target.copy(followTarget.current);
      current.update();
    }
  }, [actor, camera, direction, fov, moving, surface, walkTarget, zoneId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (frozen) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const mapped = KEY_MAP[key];
      if (!mapped) return;
      event.preventDefault();
      keys.current.add(mapped);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const mapped = KEY_MAP[key];
      if (mapped) keys.current.delete(mapped);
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
  }, [frozen]);

  // 望遠鏡賞景結束：鏡頭直接擺回角色後上方，不會留在平台上看著目鏡。
  useEffect(() => {
    if (binocular) return;
    const pose = shirakawaFollowCameraPose(actor.current.x, actor.current.y, actor.current.z);
    camera.position.set(...pose.position);
    followTarget.current.set(...pose.target);
    camera.lookAt(followTarget.current);
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
    const current = controls.current;
    if (current) {
      current.target.copy(followTarget.current);
      current.update();
    }
  }, [actor, binocular, camera, fov]);

  useFrame(({ camera: frameCamera }, delta) => {
    const dt = Math.min(delta, 0.05);

    // 賞景模式由 `ShirakawaBinocularCamera` 全權控制鏡頭，這裡只把角色停在原地。
    if (binocular) {
      moving.current = false;
      return;
    }

    // 村長頒獎：鏡頭平滑拉近平視胸口，玩家轉身把金色合掌印章捧在胸前。
    if (showcaseElapsed >= 0) {
      const pose = shirakawaGoldSealShowcaseCamera(
        showcaseElapsed,
        actor.current.x,
        actor.current.y,
        actor.current.z,
      );
      SHOWCASE_POSITION.set(...pose.position);
      SHOWCASE_TARGET.set(...pose.target);
      const blend = 1 - Math.exp(-dt * 5.5);
      frameCamera.position.lerp(SHOWCASE_POSITION, blend);
      followTarget.current.lerp(SHOWCASE_TARGET, blend);
      frameCamera.lookAt(followTarget.current);
      moving.current = false;
      return;
    }

    // 大結局：鏡頭平滑升高後退，帶出相逢橋兩岸整座合掌村與莊川河面。
    if (finaleElapsed >= 0) {
      const pose = shirakawaFinalePose(finaleElapsed);
      FINALE_POSITION.set(...pose.position);
      FINALE_TARGET.set(...pose.target);
      const blend = 1 - Math.exp(-dt * 4.5);
      frameCamera.position.lerp(FINALE_POSITION, blend);
      followTarget.current.lerp(FINALE_TARGET, blend);
      frameCamera.lookAt(followTarget.current);
      moving.current = false;
      return;
    }

    const from = { x: actor.current.x, z: actor.current.z };
    const resolvePoint = (x: number, z: number) => (surface === 'interior'
      ? shirakawaInteriorResolve(x, z)
      : shirakawaResolveWalkPosition(zoneId, x, z, from));

    let point = from;
    let isMoving = false;
    if (!frozen) {
      const stick = virtualMoveRef?.current ?? { x: 0, y: 0 };
      const stickX = Number(keys.current.has('d')) - Number(keys.current.has('a')) + stick.x;
      const stickY = Number(keys.current.has('s')) - Number(keys.current.has('w')) + stick.y;
      frameCamera.getWorldDirection(FORWARD);
      const intent = shirakawaMoveIntent({ x: stickX, y: stickY }, { x: FORWARD.x, z: FORWARD.z });
      if (intent.thrust > 0) {
        walkTarget.current = null;
        const stride = SHIRAKAWA_PLAYER.walkSpeed * intent.thrust * dt;
        point = resolvePoint(from.x + intent.x * stride, from.z + intent.z * stride);
        direction.current = Math.atan2(intent.x, intent.z);
        isMoving = true;
      } else if (walkTarget.current) {
        if (walkTarget.current !== stuckTarget.current) {
          stuckTarget.current = walkTarget.current;
          stuckFor.current = 0;
        }
        const step = shirakawaStepToward(from, walkTarget.current, SHIRAKAWA_PLAYER.autoWalkSpeed, dt);
        point = resolvePoint(step.x, step.z);
        if (step.moving) {
          direction.current = step.direction;
          isMoving = true;
        }
        stuckFor.current = Math.hypot(point.x - from.x, point.z - from.z) > 0.002 ? 0 : stuckFor.current + dt;
        if (step.arrived || stuckFor.current > 0.5) {
          const arrive = walkTarget.current.onArrive;
          walkTarget.current = null;
          stuckTarget.current = null;
          stuckFor.current = 0;
          arrive?.();
        }
      }
    }

    const groundY = surface === 'interior' ? 0 : shirakawaWalkHeight(zoneId, point.x, point.z);
    actor.current.set(point.x, groundY, point.z);
    moving.current = isMoving;

    if (surface === 'interior') {
      const [x, y, z] = SHIRAKAWA_INTERIOR_CAMERA.position;
      frameCamera.position.set(x, y, z);
      const [lookX, lookY, lookZ] = shirakawaInteriorCameraLook(point.x, groundY, point.z);
      LOOK_SCRATCH.set(lookX, lookY, lookZ);
      followTarget.current.lerp(LOOK_SCRATCH, 1 - Math.exp(-dt * 9));
      frameCamera.lookAt(followTarget.current);
      return;
    }

    const desired = shirakawaFollowTarget(point.x, groundY, point.z);
    const shift = shirakawaFollowShift(
      [followTarget.current.x, followTarget.current.y, followTarget.current.z],
      desired,
      dt,
    );
    followTarget.current.x += shift[0];
    followTarget.current.y += shift[1];
    followTarget.current.z += shift[2];
    const current = controls.current;
    if (!current) return;
    frameCamera.position.x += shift[0];
    frameCamera.position.y += shift[1];
    frameCamera.position.z += shift[2];
    current.target.copy(followTarget.current);
    current.update();
  });

  return <OrbitControls
    ref={controls}
    makeDefault
    enabled={surface === 'zone' && !frozen && !binocular && finaleElapsed < 0 && showcaseElapsed < 0}
    enablePan={false}
    enableDamping
    dampingFactor={0.12}
    target={[0, SHIRAKAWA_FOLLOW_CAMERA.targetHeight, 0]}
    minDistance={SHIRAKAWA_FOLLOW_CAMERA.minDistance}
    maxDistance={SHIRAKAWA_FOLLOW_CAMERA.maxDistance}
    minPolarAngle={SHIRAKAWA_FOLLOW_CAMERA.minPolarAngle}
    maxPolarAngle={SHIRAKAWA_FOLLOW_CAMERA.maxPolarAngle}
  />;
}
