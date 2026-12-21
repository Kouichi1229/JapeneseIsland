"use client";

import { useRef } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CharacterAppearance } from "@/types";
import CharacterModel from "@/components/world/CharacterModel";

export function ShrineActor({
  actor,
  moving,
  direction,
  appearance,
}: {
  actor: MutableRefObject<THREE.Vector3>;
  moving: MutableRefObject<boolean>;
  direction: MutableRefObject<number>;
  appearance: CharacterAppearance;
}) {
  const root = useRef<THREE.Group>(null);
  const state = useRef({ moving: false });
  useFrame(({ clock }) => {
    if (!root.current) return;
    state.current.moving = moving.current;
    root.current.position.copy(actor.current);
    root.current.rotation.y = moving.current ? direction.current : Math.sin(clock.elapsedTime * 0.35) * 0.12;
  });
  return <group ref={root}>
    <CharacterModel appearance={appearance} stateRef={state} showPet={false} />
  </group>;
}
