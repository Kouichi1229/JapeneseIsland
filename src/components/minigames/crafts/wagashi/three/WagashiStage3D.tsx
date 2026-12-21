/**
 * 3D 舞台：R3F Canvas、WebGL 能力守門、錯誤邊界與指標事件覆蓋層。
 */

import { Component, type ReactNode } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Canvas } from "@react-three/fiber";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { useIsMobile } from "../wagashiEnvironment";
import { WagashiScene, type WagashiSceneProps } from "./WagashiScene";

class WagashiCanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Wagashi 3D canvas failed, falling back to 2D.", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface WagashiStage3DProps extends WagashiSceneProps {
  interactive: boolean;
  hint: string;
  showTurnButton?: boolean;
  onTurn?: () => void;
  onPointerDown?: (event: ReactPointerEvent<Element>) => void;
  onPointerMove?: (event: ReactPointerEvent<Element>) => void;
  onPointerUp?: (event: ReactPointerEvent<Element>) => void;
  onCanvasError: () => void;
}

export function WagashiStage3D({
  interactive,
  hint,
  showTurnButton = false,
  onTurn,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
  ...sceneProps
}: WagashiStage3DProps) {
  const mobile = useIsMobile();
  const pageHidden = usePageHidden();

  return <div
    className="craft-stage-3d"
    style={{
      position: "relative",
      width: "100%",
      aspectRatio: "1 / 1",
      borderRadius: 18,
      overflow: "hidden",
      background: "radial-gradient(circle at 42% 28%, #fffaf0 0%, #f4e6cf 56%, #d8c09c 100%)",
      touchAction: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      cursor: interactive ? "crosshair" : "grab",
      boxShadow: "inset 0 0 46px #2a201326",
    }}
  >
    <WagashiCanvasBoundary onError={onCanvasError}>
      <Canvas
        frameloop={pageHidden ? "never" : "always"}
        dpr={canvasDpr(mobile)}
        gl={canvasGl(mobile)}
        onCreated={guardWebGLContext}
        camera={{ position: [0.8, 2.75, 3.2], fov: 34, near: 0.1, far: 50 }}
        style={{ display: "block", touchAction: "none" }}
      >
        <SceneResourceCleanup />
        <WagashiScene {...sceneProps} />
      </Canvas>
    </WagashiCanvasBoundary>

    {interactive && <div
      role="application"
      aria-label={hint}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ position: "absolute", inset: 0, zIndex: 2, touchAction: "none", cursor: "crosshair" }}
    />}

    {showTurnButton && <button
      type="button"
      aria-label="轉動木盤 72 度"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onTurn}
      style={{
        position: "absolute",
        right: 10,
        bottom: 8,
        zIndex: 4,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "6px 11px",
        borderRadius: 999,
        border: "1px solid #c9a24a99",
        background: "#fbf4e6f2",
        color: "#5a3b1e",
        fontFamily: "var(--font-jp)",
        fontSize: ".7rem",
        fontWeight: 800,
        letterSpacing: ".04em",
        cursor: "pointer",
        boxShadow: "0 2px 8px #2a201333",
        touchAction: "manipulation",
      }}
    >🔄 轉動木盤</button>}

    <p style={{
      position: "absolute",
      left: 10,
      bottom: 8,
      zIndex: 3,
      margin: 0,
      padding: "4px 9px",
      borderRadius: 999,
      background: "#241b18d9",
      color: "#f7ead9",
      fontFamily: "var(--font-jp)",
      fontSize: ".68rem",
      fontWeight: 800,
      letterSpacing: ".05em",
      pointerEvents: "none",
    }}>{hint}</p>
  </div>;
}
