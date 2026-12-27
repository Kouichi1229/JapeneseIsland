'use client';

import { useState } from 'react';
import { OKINAWA_SHAVED_ICE_FLAVORS } from '../../../../../data/okinawa/shavedIce';
import { SENAGA_PLAZA_TRUCK } from '../../../../../data/okinawa/senagaPlaza';
import { OKINAWA_MATS as M } from '../okinawaPalette';
import { Billboard } from '../okinawaBillboard';

/** 展示架上的一杯小刨冰：紙杯＋冰山＋淋醬，顏色對應六種口味。 */
function FlavorCup({ index, iceColor, syrupColor }: { index: number; iceColor: string; syrupColor: string }) {
  return <group position={[-0.85 + index * 0.34, 1.06, 0.42]}>
    <mesh material={M.white} castShadow><cylinderGeometry args={[0.07, 0.055, 0.08, 10]} /></mesh>
    <mesh position={[0, 0.075, 0]} castShadow>
      <coneGeometry args={[0.062, 0.1, 10]} />
      <meshStandardMaterial color={iceColor} roughness={0.7} flatShading />
    </mesh>
    <mesh position={[0, 0.088, 0]}>
      <coneGeometry args={[0.045, 0.05, 10]} />
      <meshStandardMaterial color={syrupColor} roughness={0.4} />
    </mesh>
  </group>;
}

/**
 * 瀬長島「かき氷・冷たいジュース」藍白攤車：外帶窗口、展示架、遮陽傘與點餐提示。
 *
 * 點擊攤車（或走近後的放大版提示按鈕）即打開六種口味的購買面板；
 * 攤位本體只負責呈現，購買規則在 `features/okinawa/engine/shavedIcePurchase.ts`。
 */
export function SenagaShavedIceStand({ onSelect }: { onSelect?: () => void }) {
  const [hovered, setHovered] = useState(false);
  return <group
    position={[SENAGA_PLAZA_TRUCK.x, 0, SENAGA_PLAZA_TRUCK.z]}
    rotation={[0, SENAGA_PLAZA_TRUCK.rotation, 0]}
    onClick={(event) => {
      event.stopPropagation();
      onSelect?.();
    }}
    onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
    onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
  >
    {/* 藍白車身、車頂招牌與外帶窗口 */}
    <mesh position={[0, 0.95, 0]} material={M.white} castShadow receiveShadow><boxGeometry args={[2.3, 1.5, 1.2]} /></mesh>
    <mesh position={[0, 1.35, 0]} material={M.aegean}><boxGeometry args={[2.32, 0.26, 1.22]} /></mesh>
    <mesh position={[0, 0.62, 0.62]} material={M.aegeanDeep}><boxGeometry args={[1.1, 0.62, 0.04]} /></mesh>
    <mesh position={[0, 0.62, 0.64]} material={M.glass}><boxGeometry args={[0.96, 0.5, 0.02]} /></mesh>
    <mesh position={[0, 1.78, 0]} material={M.white} castShadow><boxGeometry args={[2.5, 0.08, 1.5]} /></mesh>
    {[-0.72, 0.72].map((side) => <group key={`truck-wheel-${side}`}>
      <mesh position={[side, 0.2, 0.55]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
        <cylinderGeometry args={[0.22, 0.22, 0.16, 10]} />
      </mesh>
      <mesh position={[side, 0.2, -0.55]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
        <cylinderGeometry args={[0.22, 0.22, 0.16, 10]} />
      </mesh>
    </group>)}
    <Billboard text="かき氷・冷たいジュース" color="#1f6fb2" width={2.1} height={0.4} position={[0, 2.0, 0.24]} rotation={0} fontSize={40} />

    {/* 外帶櫃檯與六種口味展示架 */}
    <mesh position={[0, 0.98, 0.78]} material={M.woodLight} castShadow><boxGeometry args={[2.0, 0.08, 0.42]} /></mesh>
    <mesh position={[0, 0.92, 0.96]} material={M.aegean}><boxGeometry args={[1.9, 0.05, 0.06]} /></mesh>
    {OKINAWA_SHAVED_ICE_FLAVORS.map((flavor, index) => <FlavorCup
      key={flavor.id}
      index={index}
      iceColor={flavor.iceColor}
      syrupColor={flavor.syrupColor}
    />)}
    {/* 攤車旁的藍白遮陽傘與木箱，營造海風市集感 */}
    <group position={[1.45, 0, 0.35]}>
      <mesh position={[0, 1.05, 0]} material={M.woodLight} castShadow><cylinderGeometry args={[0.04, 0.05, 2.1, 6]} /></mesh>
      <mesh position={[0, 2.02, 0]} material={M.white} castShadow><coneGeometry args={[0.95, 0.4, 10]} /></mesh>
      <mesh position={[0, 1.98, 0]} material={M.aegean}><torusGeometry args={[0.78, 0.03, 5, 14]} /></mesh>
      <mesh position={[0, 0.22, 0]} material={M.wood} castShadow><boxGeometry args={[0.7, 0.44, 0.5]} /></mesh>
      <mesh position={[0, 0.5, 0]} material={M.woodDark}><boxGeometry args={[0.62, 0.06, 0.44]} /></mesh>
    </group>
    {/* 點餐提示牌：靠近時由底部 HUD 顯示放大版按鈕 */}
    {hovered && <mesh position={[0, 2.45, 0]} material={M.glow}><boxGeometry args={[1.9, 0.06, 0.06]} /></mesh>}
  </group>;
}
