"use client";

/**
 * 古寺區的植物、石燈籠與木牌：全部由 `TEMPLE_PROPS` 驅動。
 *
 * 植物與石燈籠沿用神社參道的 instanced 模型（共用材質、零額外 draw call 爆炸），
 * 木牌立柱高度由 `templeSignMetrics` 算出，柱頂一律止於牌框下緣，不貫穿牌面。
 */
import { useMemo } from "react";
import { TEMPLE_PROPS, TEMPLE_SIGN, type TempleProp } from "@/data/culture/templeIsland";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import { useI18nOrDefault } from "@/i18n";
import type { ActiveLocale } from "@/i18n/types";
import { templeSignMetrics } from "@/features/culture/temple/engine/templeSignLayout";
import { InstancedEvergreens, InstancedLanterns, InstancedShrubs } from "@/components/islands/shrine-goshuin/scenes/islandStructures";
import type { ForestInstance } from "@/components/islands/shrine-goshuin/scenes/forest";
import { TEMPLE_MATERIALS as M, TEMPLE_VEGETATION_PALETTE } from "./templeMaterials";
import { useTempleSignTexture } from "./templeIslandTextures";

/** 由道具 id 產生固定旋轉，避免每次 render 樹木跳動。 */
function rotationFor(id: string): number {
  let hash = 7;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return (hash / 9973) * Math.PI * 2;
}

function toInstances(props: TempleProp[]): ForestInstance[] {
  return props.map((prop) => ({
    x: prop.x,
    z: prop.z,
    scale: prop.scale ?? 1,
    rotation: rotationFor(prop.id),
  }));
}

function TempleSign({ prop, locale }: { prop: TempleProp; locale: ActiveLocale }) {
  const metrics = useMemo(
    () => templeSignMetrics(prop.height ?? 0, prop.width ?? 0),
    [prop.height, prop.width],
  );
  const text = templeLabel(locale, prop.labelKey ?? "island");
  const texture = useTempleSignTexture(text, prop.width ?? 1.4);
  return <group position={[prop.x, 0, prop.z]} rotation={[0, prop.facing ?? 0, 0]}>
    {[-1, 1].map((side) => <mesh
      key={`sign-post-${side}`}
      position={[side * metrics.postOffset, metrics.postCenterY, 0]}
      material={M.wood}
    >
      <boxGeometry args={[TEMPLE_SIGN.postThickness, metrics.postHeight, TEMPLE_SIGN.postThickness]} />
    </mesh>)}
    <mesh position={[0, metrics.boardCenterY, 0]}>
      <boxGeometry args={[prop.width ?? 1.4, TEMPLE_SIGN.boardHeight, 0.07]} />
      {[0, 1, 2, 3, 5].map((face) => <primitive key={`face-${face}`} object={M.wood} attach={`material-${face}`} />)}
      <meshStandardMaterial
        attach="material-4"
        map={texture ?? undefined}
        color={texture ? "#ffffff" : M.wood.color}
        roughness={0.85}
      />
    </mesh>
    <mesh position={[0, metrics.boardTopY + 0.03, 0]} material={M.darkWood}>
      <boxGeometry args={[(prop.width ?? 1.4) + 0.1, 0.06, 0.1]} />
    </mesh>
  </group>;
}

export default function TemplePropField() {
  const { locale } = useI18nOrDefault();
  const trees = useMemo(() => toInstances(TEMPLE_PROPS.filter((prop) => prop.kind === "tree")), []);
  const shrubs = useMemo(() => toInstances(TEMPLE_PROPS.filter((prop) => prop.kind === "shrub")), []);
  const lanterns = useMemo(
    () => TEMPLE_PROPS.filter((prop) => prop.kind === "lantern")
      .map((prop) => [prop.x, 0, prop.z] as [number, number, number]),
    [],
  );
  const signs = TEMPLE_PROPS.filter((prop) => prop.kind === "sign");

  return <group>
    <InstancedEvergreens trees={trees} palette={TEMPLE_VEGETATION_PALETTE} />
    <InstancedShrubs shrubs={shrubs} palette={TEMPLE_VEGETATION_PALETTE} />
    <InstancedLanterns positions={lanterns} />
    {signs.map((sign) => <TempleSign key={sign.id} prop={sign} locale={locale} />)}
  </group>;
}
