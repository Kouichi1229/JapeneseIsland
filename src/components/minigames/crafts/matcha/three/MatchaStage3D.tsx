/**
 * 3D 舞台：R3F Canvas、WebGL 能力守門、錯誤邊界與指標事件覆蓋層。
 */

import { Component, type ReactNode } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Canvas } from "@react-three/fiber";
import { canvasDpr, canvasGl } from "@/utils/canvasQuality";
import { SceneResourceCleanup, guardWebGLContext } from "@/utils/threeResources";
import { usePageHidden } from "@/hooks/usePageVisibility";
import { useI18n } from "@/i18n";
import { STAGE_HINTS } from "../matchaGameData";
import { useIsMobile } from "../matchaEnvironment";
import { MatchaScene, type MatchaSceneProps } from "./MatchaScene";

class CanvasErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Matcha 3D canvas failed, falling back to 2D.", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface MatchaStage3DProps extends MatchaSceneProps {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onCanvasError: () => void;
}

export function MatchaStage3D({
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCanvasError,
  ...sceneProps
}: MatchaStage3DProps) {
  const mobile = useIsMobile();
  const pageHidden = usePageHidden();
  const { t } = useI18n();
  const hint = t(STAGE_HINTS[sceneProps.step]);

  return <div
    className="craft-stage-3d"
    style={{
      position: "relative",
      width: "100%",
      aspectRatio: "1 / 1",
      borderRadius: 18,
      overflow: "hidden",
      background: "radial-gradient(circle at 42% 30%, #fffaf0 0%, #e8edd9 58%, #cfd8bd 100%)",
      touchAction: "none",
      userSelect: "none",
      WebkitUserSelect: "none",
      cursor: sceneProps.step === "done" ? "grab" : "crosshair",
      boxShadow: "inset 0 0 46px #2a201326",
    }}
  >
    <CanvasErrorBoundary onError={onCanvasError}>
      <Canvas
        frameloop={pageHidden ? "never" : "always"}
        dpr={canvasDpr(mobile)}
        gl={canvasGl(mobile)}
        onCreated={guardWebGLContext}
        camera={{ position: [3.4, 3.0, 3.8], fov: 34, near: 0.1, far: 50 }}
        style={{ display: "block", touchAction: "none" }}
      >
        <SceneResourceCleanup />
        <MatchaScene {...sceneProps} />
      </Canvas>
    </CanvasErrorBoundary>

    {sceneProps.step !== "done" && <div
      role="application"
      aria-label={hint}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ position: "absolute", inset: 0, zIndex: 2, touchAction: "none", cursor: "crosshair" }}
    />}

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
