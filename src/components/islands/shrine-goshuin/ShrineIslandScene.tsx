"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import SceneLoadingOverlay from "@/components/world/SceneLoadingOverlay";
import ShrineSceneContents from "./scenes/ShrineSceneContents";
import { SHRINE_SHARED_MATERIALS } from "./scenes/sceneResources";
import { getShrineNodePoints } from "./scenes/shrineLayout";
import type { ShrineIslandSceneProps } from "./scenes/shrineSceneTypes";

export type { ShrineIslandSceneProps, ShrineTeleportRequest } from "./scenes/shrineSceneTypes";
export { getShrineNodePoints };

/**
 * 八社 3D 沉浸式參道。
 *
 * 以 shrine.scene 的 groundTheme／landmarks／specialEgg 驅動場景：
 * Q 版角色可自由走入（鍵盤或虛擬搖桿），也可由右側動線清單快速定位；
 * 靠近節點時地面光圈亮起、鏡頭平滑拉近，交給頁面開啟對應互動。
 */
export default function ShrineIslandScene({
  mobile,
  active,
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
  templeName,
}: ShrineIslandSceneProps) {
  const pageHidden = usePageHidden();
  const camera = useMemo(() => ({
    position: (mobile ? [0, 18, 40] : [0, 14, 34]) as [number, number, number],
    fov: mobile ? 58 : 50,
  }), [mobile]);

  return <div className={`shrine-scene ${mobile ? "is-mobile" : ""}`}>
    <Canvas
      frameloop={active && !pageHidden ? "always" : "never"}
      dpr={canvasDpr(mobile)}
      gl={canvasGl(mobile)}
      onCreated={guardWebGLContext}
      camera={camera}
    >
      <SceneResourceCleanup keepMaterials={SHRINE_SHARED_MATERIALS} />
      <ShrineSceneContents
        mobile={mobile}
        shrine={shrine}
        appearance={appearance}
        currentNode={currentNode}
        completedNodeIds={completedNodeIds}
        teleport={teleport}
        onReachNode={onReachNode}
        onNearNodeChange={onNearNodeChange}
        virtualMoveRef={virtualMoveRef}
        emaWishes={emaWishes}
        onOpenEmaRack={onOpenEmaRack}
        onOpenEmaWish={onOpenEmaWish}
        templeName={templeName}
      />
    </Canvas>
    <SceneLoadingOverlay label="神社參道載入中…" hint="正在立起鳥居、鋪設石階與點亮燈籠" />
    <p className="shrine-scene-hint">拖曳畫面可環繞視角；用方向鍵或虛擬搖桿走入參道，靠近光圈即可互動。</p>
  </div>;
}
