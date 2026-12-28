'use client';

import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import * as THREE from 'three';
import {
  FLOAT_LABEL_MAX_SCALE,
  FLOAT_LABEL_MIN_SCALE,
  floatLabelScaleAtDistance,
} from './floatLabelScale';

const worldPosition = new THREE.Vector3();

type ClampedHtmlProps = {
  children: ReactNode;
  position?: [number, number, number];
  center?: boolean;
  /** 沿用 drei 的遠近基準；距離等於這個值時標籤保持原始尺寸。 */
  distanceFactor?: number;
  minScale?: number;
  maxScale?: number;
  zIndexRange?: [number, number];
  calculatePosition?: ComponentProps<typeof Html>['calculatePosition'];
  style?: CSSProperties;
};

/**
 * 夾制縮放版的 drei `<Html>`：外層容器固定 `pointer-events: none`，
 * 內容會依相機距離縮放，但永遠不超過 `maxScale`，近距離不會糊滿螢幕。
 * 底部導覽（`.island-quick-nav`）的 z-index 36 高於標籤的 z-index 上限，
 * 標籤只會出現在導覽列底層，不會蓋住按鈕。
 */
export default function ClampedHtml({
  children,
  position,
  center = true,
  distanceFactor = 12,
  minScale = FLOAT_LABEL_MIN_SCALE,
  maxScale = FLOAT_LABEL_MAX_SCALE,
  zIndexRange = [10, 0],
  calculatePosition,
  style,
}: ClampedHtmlProps) {
  const anchor = useRef<THREE.Group>(null);
  const scaler = useRef<HTMLDivElement>(null);
  const lastScale = useRef(1);

  useFrame(({ camera }) => {
    const node = scaler.current;
    if (!node || !anchor.current) return;
    anchor.current.getWorldPosition(worldPosition);
    const scale = floatLabelScaleAtDistance(
      worldPosition.distanceTo(camera.position),
      distanceFactor,
      { min: minScale, max: maxScale },
    );
    if (Math.abs(scale - lastScale.current) < 0.01) return;
    lastScale.current = scale;
    node.style.transform = `scale(${scale.toFixed(3)})`;
  });

  return <group ref={anchor} position={position}>
    <Html
      center={center}
      zIndexRange={zIndexRange}
      calculatePosition={calculatePosition}
      wrapperClass="clamped-float-html"
      style={{ pointerEvents: 'none', ...style }}
    >
      <div
        className="float-label-scaler"
        ref={scaler}
        style={{ transform: 'scale(1)', transformOrigin: 'center center', willChange: 'transform' }}
      >
        {children}
      </div>
    </Html>
  </group>;
}
