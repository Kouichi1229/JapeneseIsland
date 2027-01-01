'use client';

/**
 * Q 版角色模型的外層組裝：走路彈跳、慶祝旋轉與寵物跟班。
 * 身體姿勢與網格拆件分別在 `character/ChibiBody.tsx` 與 `character/chibiBodyRig.ts`；
 * 坐姿採兩段式腿部：hip pivot 轉大腿、knee pivot 讓小腿與鞋子垂下。
 */
import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAppearance, CharacterHairColor, CharacterPose } from '../../types';
import type { YataiFoodId } from './CanalYataiArt';
import type { OkinawaHandPropId } from '../../data/okinawa';
import type { OkinawaShavedIceFlavorId } from '../../data/okinawa/shavedIce';
import ChibiBody from './character/ChibiBody';
import PetCompanion from './character/CharacterPet';
import type { CheerHandAnchors } from './character/chibiBodyRig';
import { isTempleGestureId, templeGestureFrame } from '../../features/culture/temple/engine/templeGesture';

export type { CheerHandAnchors };

export const HAIR_COLOR_HEX: Record<CharacterHairColor, string> = {
  chestnut: '#6b4226',
  charcoal: '#23212b',
  'milk-tea': '#c9a06a',
  sakura: '#f0a8bd',
};


export interface CharacterModelProps {
  appearance: CharacterAppearance;
  moving?: boolean;
  celebrate?: number;
  stateRef?: React.MutableRefObject<{ moving: boolean }>;
  /** 觀光 NPC 打招呼：舉起右手揮手 */
  wave?: boolean;
  /** 拍照模式姿勢：比耶、舉雙手、坐在河堤 */
  pose?: CharacterPose;
  /** 右手持有的屋台美食；換攤位時直接替換模型。 */
  heldFood?: YataiFoodId | null;
  /** 右手持有的沖繩 3D 紀念品；null 代表空手。 */
  handProp?: OkinawaHandPropId | null;
  /** 右手拿著的 3D 刨冰口味（比紀念品優先顯示）；null 代表沒有。 */
  heldShavedIce?: OkinawaShavedIceFlavorId | null;
  /** 首里民宿第三幕獲得的三線書籤：演出結束後掛在右手。 */
  heldBookmark?: boolean;
  /** 遞增即觸發一次 2.5 秒試吃動畫（抬手、咬一口、跳躍）。 */
  tasteKey?: number;
  showPet?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: number;
  /** 萬歲姿勢時回傳雙手掌心在角色外層座標的位置，供歡呼漫畫線條精準貼合。 */
  cheerHandsRef?: React.MutableRefObject<CheerHandAnchors | null>;
  /** 戰鬥架式：右手向外側舉起 25°，讓法器在過肩視角中清晰可見。 */
  battleStance?: boolean;
  /** 0～1 的出招抬手量，戰鬥時由法師動作即時寫入（不觸發 React 重繪）。 */
  rightArmLiftRef?: React.MutableRefObject<number>;
  /** Reina Live 打 Call 應援：右手高舉紫光螢光棒揮舞。 */
  penlightCheer?: boolean;
  /** 回傳右手掌心位置（未套用外層 scale），供 3D 法器掛載點貼合手掌。 */
  rightHandRef?: React.MutableRefObject<THREE.Vector3 | null>;
}

export default function CharacterModel({
  appearance,
  moving = false,
  celebrate = 0,
  stateRef,
  wave = false,
  pose = 'none',
  heldFood = null,
  handProp = null,
  heldShavedIce = null,
  heldBookmark = false,
  tasteKey = 0,
  showPet = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = 0,
  cheerHandsRef,
  battleStance = false,
  rightArmLiftRef,
  rightHandRef,
  penlightCheer = false,
}: CharacterModelProps) {
  const inner = useRef<THREE.Group>(null);
  const localCheerHands = useRef<CheerHandAnchors | null>(null);
  const celebrateStart = useRef(-10);
  // 古寺禮儀動作：姿勢切換瞬間起算，讓身體前傾（鞠躬／合掌）跟上手臂曲線。
  const poseStart = useRef<{ pose: CharacterPose; at: number }>({ pose: 'none', at: 0 });
  const celebrateSeen = useRef(celebrate);
  const tasteStart = useRef(-10);
  const tasteSeen = useRef(tasteKey);
  const walkAmount = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (celebrate !== celebrateSeen.current) {
      celebrateSeen.current = celebrate;
      celebrateStart.current = t;
    }
    const elapsed = t - celebrateStart.current;
    const celebrating = elapsed >= 0 && elapsed < 0.95;
    if (tasteKey && tasteKey !== tasteSeen.current) {
      tasteSeen.current = tasteKey;
      tasteStart.current = t;
    }
    const tasteElapsed = t - tasteStart.current;
    // 咬完一口後原地開心跳一下，仍只位移外層 group。
    const tasteHop = tasteElapsed >= 1.0 && tasteElapsed < 1.62
      ? Math.sin(((tasteElapsed - 1.0) / 0.62) * Math.PI) * 0.22
      : 0;
    if (poseStart.current.pose !== pose) poseStart.current = { pose, at: t };
    const gesturePitch = isTempleGestureId(pose)
      ? templeGestureFrame(pose, t - poseStart.current.at).bodyPitch
      : 0;
    const isMoving = stateRef?.current.moving ?? moving;
    const walkTarget = isMoving && !celebrating && !wave && pose === 'none' ? 1 : 0;
    walkAmount.current = THREE.MathUtils.damp(walkAmount.current, walkTarget, 9, delta);
    const walk = walkAmount.current;
    if (!inner.current) return;

    // 動森風「整體 Q 彈小碎步」：只動外層 group 的 position／rotation，完全不碰模型頂點。
    const phase = t * 11;
    const hop = celebrating ? Math.sin((elapsed / 0.95) * Math.PI) * 0.3 : 0;
    const bounce = Math.abs(Math.sin(phase)) * 0.07 * walk;
    const breath = Math.sin(t * 1.8) * 0.015 * (1 - walk);
    const targetY = (pose === 'sit' ? -0.3 : 0) + hop + bounce + breath + tasteHop;
    const targetTilt = pose === 'sit' ? 0.06 : gesturePitch;
    const targetSway = pose === 'cheer'
      ? Math.sin(t * 4) * 0.05
      : wave
        ? Math.sin(t * 6) * 0.04
        : Math.sin(phase) * 0.06 * walk;
    const targetYaw = celebrating ? (elapsed / 0.95) * Math.PI * 2 : 0;

    // 停下時以 lerp 平滑收斂回站立原位，僅保留輕微呼吸起伏。
    const settle = 1 - Math.exp(-delta * 14);
    inner.current.position.y = THREE.MathUtils.lerp(inner.current.position.y, targetY, settle);
    inner.current.rotation.x = THREE.MathUtils.lerp(inner.current.rotation.x, targetTilt, settle);
    inner.current.rotation.z = THREE.MathUtils.lerp(inner.current.rotation.z, targetSway, settle);
    inner.current.rotation.y = THREE.MathUtils.lerp(inner.current.rotation.y, targetYaw, settle);

    if (cheerHandsRef) {
      const hands = localCheerHands.current;
      if (hands) {
        inner.current.updateMatrix();
        cheerHandsRef.current = {
          left: hands.left.clone().applyMatrix4(inner.current.matrix),
          right: hands.right.clone().applyMatrix4(inner.current.matrix),
        };
      } else {
        cheerHandsRef.current = null;
      }
    }

    if (rightHandRef) {
      const hands = localCheerHands.current;
      if (hands) {
        inner.current.updateMatrix();
        rightHandRef.current = hands.right.clone().applyMatrix4(inner.current.matrix);
      } else {
        rightHandRef.current = null;
      }
    }
  });

  const hairColor = HAIR_COLOR_HEX[appearance.hairColor] ?? HAIR_COLOR_HEX.chestnut;

  return <group position={position} rotation={[0, rotation, 0]} scale={scale}>
    <group ref={inner}>
      <Suspense fallback={null}>
        <ChibiBody appearance={appearance} hairColor={hairColor} pose={pose} heldFood={heldFood} handProp={handProp} heldShavedIce={heldShavedIce} heldBookmark={heldBookmark} tasteKey={tasteKey} moving={moving} movingRef={stateRef} handAnchorsRef={localCheerHands} battleStance={battleStance} rightArmLiftRef={rightArmLiftRef} penlightCheer={penlightCheer} />
      </Suspense>
    </group>
    {showPet && appearance.pet !== 'none' && <PetCompanion pet={appearance.pet} />}
  </group>;
}
