"use client";

import { SHRINE_GROUND_PALETTES } from "../shrineSceneMaterials";
import ShrineLandmarks from "../ShrineLandmarks";
import EmaRack from "./emaRack";
import { FOREST_LAYOUT } from "./forest";
import { ShrineActor } from "./islandActors";
import {
  GreatTorii,
  InstancedEvergreens,
  InstancedLanterns,
  InstancedShrubs,
  Shamusho,
  ShrineGround,
  Temizuya,
  WoodLantern,
} from "./islandStructures";
import { EggBeacon, NodeHitArea, NodeRing, StationMarker } from "./nodeMarkers";
import ShrineCameraRig from "./shrineCameraRig";
import TempleIslandScene from "../temple/TempleIslandScene";
import { GROVE_LANDMARKS, LANTERN_PAIRS } from "./shrineLayout";
import type { ShrineIslandSceneProps } from "./shrineSceneTypes";
import { useShrineWalker } from "./useShrineWalker";

export default function ShrineSceneContents({
  mobile,
  shrine,
  appearance,
  currentNode,
  completedNodeIds,
  teleport,
  onReachNode,
  onNearNodeChange,
  virtualMoveRef,
  emaWishes,
  onOpenEmaRack,
  onOpenEmaWish,
  onWorshipModeChange,
  onReachTempleStep,
  templeTeleport,
  templeCompletedSteps = [],
  onSelectTempleStep,
  templeStrikeToken = 0,
  gesture = null,
  templeName,
}: Omit<ShrineIslandSceneProps, "active">) {
  const palette = SHRINE_GROUND_PALETTES[shrine.scene.groundTheme];
  const { points, actor, moving, direction, focus, focusMode, nearNode } = useShrineWalker({
    shrine,
    teleport,
    onReachNode,
    onNearNodeChange,
    virtualMoveRef,
    templeTeleport,
    onWorshipModeChange,
    onReachTempleStep,
  });

  // 糺之森、河津櫻、古杉林由 landmarks 自己種樹，避免被預設常綠林遮住。
  const hasOwnGrove = shrine.scene.landmarks.some((id) => GROVE_LANDMARKS.has(id));

  return <>
    <color attach="background" args={[shrine.scene.skyTint]} />
    <ShrineCameraRig actor={actor} focus={focus} focusMode={focusMode} mobile={mobile} />
    <ambientLight intensity={0.62} />
    <hemisphereLight args={["#eef6ff", "#b9c2a4", 0.72]} />
    <directionalLight position={[12, 20, 10]} intensity={1.05} color="#fff4dd" />
    <directionalLight position={[-10, 12, -14]} intensity={0.32} color="#ffd9b0" />
    <pointLight position={[0, 2.6, 11]} intensity={16} distance={14} decay={2} color="#ffb765" />
    <pointLight position={[0, 2.6, 1]} intensity={14} distance={13} decay={2} color="#ffb765" />
    <pointLight position={[0, 2.6, -12]} intensity={14} distance={13} decay={2} color="#ffb765" />

    <ShrineGround palette={palette} />
    {!palette.water && !hasOwnGrove && <>
      <InstancedEvergreens trees={FOREST_LAYOUT.trees} palette={palette} />
      <InstancedShrubs shrubs={FOREST_LAYOUT.shrubs} palette={palette} />
    </>}

    <GreatTorii position={[0, 0, 18]} scale={0.95} />
    <InstancedLanterns positions={LANTERN_PAIRS} />
    <WoodLantern position={[-2.9, 0, -2.2]} />
    <WoodLantern position={[2.9, 0, -2.2]} />
    <Temizuya position={[-4.6, 0, 4]} />
    <Shamusho position={[5, 0, -16]} />
    <EmaRack emaWishes={emaWishes} onOpenEmaRack={onOpenEmaRack} onOpenEmaWish={onOpenEmaWish} />

    <ShrineLandmarks shrine={shrine} />
    {/* 右區古寺領土：海峽對岸的圓角島台、和風連通橋與五大地標。 */}
    <TempleIslandScene
      strikeToken={templeStrikeToken}
      completedSteps={templeCompletedSteps}
      onSelectStep={onSelectTempleStep}
      templeName={templeName}
    />
    <EggBeacon
      point={points.egg}
      label={shrine.scene.specialEgg.nameJa}
      completed={completedNodeIds.includes("egg")}
      onSelect={() => onReachNode("egg")}
    />

    {(Object.keys(points) as Array<keyof typeof points>).map((node) => <NodeRing
      key={`ring-${node}`}
      point={points[node]}
      state={node === nearNode ? "near" : node === currentNode ? "current" : completedNodeIds.includes(node) ? "done" : "idle"}
    />)}
    {(Object.keys(points) as Array<keyof typeof points>).map((node) => <NodeHitArea
      key={`hit-${node}`}
      node={node}
      point={points[node]}
      onSelect={onReachNode}
    />)}
    {currentNode && <StationMarker point={points[currentNode]} />}

    <ShrineActor actor={actor} moving={moving} direction={direction} appearance={appearance} gesture={gesture} />
  </>;
}
