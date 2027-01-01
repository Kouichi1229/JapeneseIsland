"use client";

import { useEffect, useRef } from "react";
import { useState } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CharacterAppearance, CharacterPose } from "@/types";
import CharacterModel from "@/components/world/CharacterModel";
import { templeGestureMillis } from "@/features/culture/temple/engine/templeGesture";
import type { TempleGestureCue } from "@/features/culture/temple/hooks/useTempleWorship";

/**
 * 參道上的 Q 版玩家。
 *
 * 平常走路／待機由 `CharacterModel` 自己處理；古寺參拜時頁面送進 `gesture`，
 * 角色就在原地演出山門鞠躬、常香爐撥煙、撞鐘、大本堂合掌或納經所領印，
 * 動作長度由 `templeGestureMillis` 決定，演完自動回到站立姿勢。
 */
export function ShrineActor({
  actor,
  moving,
  direction,
  appearance,
  gesture = null,
}: {
  actor: MutableRefObject<THREE.Vector3>;
  moving: MutableRefObject<boolean>;
  direction: MutableRefObject<number>;
  appearance: CharacterAppearance;
  /** 古寺禮儀動作；token 遞增即重播一次。 */
  gesture?: TempleGestureCue | null;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  const [pose, setPose] = useState<CharacterPose>("none");
  // 演出禮儀動作時角色要面向該地標，鏡頭才拍得到正面的鞠躬與合掌。
  const posing = useRef(false);

  useEffect(() => {
    if (!gesture) return;
    setPose(gesture.id as CharacterPose);
    posing.current = true;
    const timer = window.setTimeout(() => {
      posing.current = false;
      setPose("none");
    }, templeGestureMillis(gesture.id));
    return () => window.clearTimeout(timer);
  }, [gesture]);

  useFrame(({ clock }) => {
    if (!root.current) return;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.rotation.y = moving.current || posing.current
      ? direction.current
      : Math.sin(clock.elapsedTime * 0.35) * 0.12;
  });

  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} showPet={false} pose={pose} />
  </group>;
}
