'use client';

/**
 * 冬季系 NPC 的 Q 版三頭身身體（純幾何，不動 `public/`）。
 *
 * 大衣、連帽外套、厚毛衣、法被、袴與圍巾都只是疊在同一副 1.45m 三頭身骨架上，
 * 肩線 0.76、上身 0.55～0.81、頸部樞紐 0.86 永遠留給 `ChibiNpcHead`。
 */
import * as THREE from 'three';
import type { ChibiNpcWardrobe } from '../../../data/character/chibiNpcRig';

/**
 * 捧物時手臂往前抬起的角度（弧度）。
 * 負值才會把肩膀往下垂的手臂往前轉到胸前；正值會把手甩到背後（舊版雙手背在身後的 bug）。
 */
const HOLD_ARM_ANGLE = -0.95;
const DOWN_ARM_ANGLE = 0.16;

export default function WinterNpcBody({ wardrobe: W }: { wardrobe: ChibiNpcWardrobe }) {
  const hold = W.arms === 'hold';
  const openFront = Boolean(W.sweater);
  const coatThetaStart = openFront ? 0.6 : 0;
  const coatThetaLength = openFront ? Math.PI * 2 - 1.2 : Math.PI * 2;
  return <group name="ChibiNpcWinter">
    {[-1, 1].map((side) => <group key={`foot-${side}`} position={[side * 0.085, 0, 0.012]}>
      <mesh position={[0, 0.075, 0]} castShadow>
        <cylinderGeometry args={[0.072, 0.078, 0.15, 10]} />
        <meshStandardMaterial color={W.boots} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.032, 0.06]} castShadow>
        <boxGeometry args={[0.13, 0.066, 0.13]} />
        <meshStandardMaterial color={W.boots} roughness={0.8} />
      </mesh>
    </group>)}
    {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[side * 0.085, 0.22, 0]}>
      <cylinderGeometry args={[0.052, 0.056, 0.2, 10]} />
      <meshStandardMaterial color={W.trousers} roughness={0.9} />
    </mesh>)}
    {/* 大衣下緣或袴：袴從腰際一路罩到小腿。 */}
    <mesh position={[0, W.skirt ? 0.41 : 0.46, 0]} castShadow>
      <cylinderGeometry args={[W.skirt ? 0.19 : 0.2, W.skirt ? 0.275 : 0.255, W.skirt ? 0.34 : 0.2, 16, 1]} />
      <meshStandardMaterial color={W.skirt ?? W.coat} roughness={0.94} flatShading />
    </mesh>
    {W.skirt && <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.19, 0.196, 0.08, 16]} />
      <meshStandardMaterial color={W.obi ?? W.trim} roughness={0.88} flatShading />
    </mesh>}
    {/* 厚毛衣：法被底下的內搭，只從敞開的前襟露出來。 */}
    {W.sweater && <mesh position={[0, 0.665, 0]}>
      <cylinderGeometry args={[0.181, 0.2, 0.23, 18]} />
      <meshStandardMaterial color={W.sweater} roughness={0.97} />
    </mesh>}
    <mesh position={[0, 0.665, 0]} castShadow>
      <cylinderGeometry args={[0.19, 0.21, 0.23, 18, 1, openFront, coatThetaStart, coatThetaLength]} />
      <meshStandardMaterial
        color={W.coat}
        roughness={0.95}
        side={openFront ? THREE.DoubleSide : THREE.FrontSide}
      />
    </mesh>
    {/* 法被花紋：前襟兩道橫紋＋下襬一道。 */}
    {W.happiPattern && <>
      {[0.7, 0.6].map((y) => <mesh key={`happi-${y}`} position={[0, y, 0.2]}>
        <boxGeometry args={[0.3, 0.032, 0.014]} />
        <meshStandardMaterial color={W.happiPattern} roughness={0.9} />
      </mesh>)}
      <mesh position={[0, 0.555, 0.207]}>
        <boxGeometry args={[0.4, 0.04, 0.014]} />
        <meshStandardMaterial color={W.happiPattern} roughness={0.9} />
      </mesh>
    </>}
    {/* 拉鍊大衣的前襟。 */}
    {W.zipper && <mesh position={[0, 0.665, 0.203]}>
      <boxGeometry args={[0.026, 0.22, 0.02]} />
      <meshStandardMaterial color={W.zipper} roughness={0.6} metalness={0.2} />
    </mesh>}
    {/* 制服的金色鈕扣。 */}
    {W.buttons && [0.6, 0.68, 0.76].map((y) => <mesh key={`button-${y}`} position={[0.085, y, 0.192]}>
      <sphereGeometry args={[0.018, 8, 6]} />
      <meshStandardMaterial color={W.buttons} roughness={0.35} metalness={0.6} />
    </mesh>)}
    {/* 領口滾邊：套在頸部樞紐下緣，剛好收住衣領與頭殼的接縫。 */}
    <mesh position={[0, 0.785, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.118, 0.045, 8, 20]} />
      <meshStandardMaterial color={W.trim} roughness={0.86} />
    </mesh>
    {/* 連帽外套：帽體掛在背後肩線，不跟著頭轉。 */}
    {W.hood && <mesh position={[0, 0.84, -0.15]} scale={[1.15, 0.72, 0.9]} castShadow>
      <sphereGeometry args={[0.17, 16, 12]} />
      <meshStandardMaterial color={W.hood} roughness={0.95} flatShading />
    </mesh>}
    {/* 圍巾：繞頸一圈＋前襟垂下的尾端，格紋用細線疊出來。 */}
    {W.scarf && <>
      <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.118, 0.05, 8, 20]} />
        <meshStandardMaterial color={W.scarf} roughness={0.95} />
      </mesh>
      <mesh position={[0.07, 0.68, 0.2]} rotation={[0.18, 0, 0.16]}>
        <boxGeometry args={[0.1, 0.22, 0.045]} />
        <meshStandardMaterial color={W.scarf} roughness={0.95} />
      </mesh>
      {W.scarfPlaid && [0.63, 0.7, 0.76].map((y) => <mesh key={`plaid-${y}`} position={[0.07, y, 0.225]} rotation={[0.18, 0, 0.16]}>
        <boxGeometry args={[0.104, 0.012, 0.012]} />
        <meshStandardMaterial color={W.scarfPlaid} roughness={0.95} />
      </mesh>)}
    </>}
    {/* 袖子與雙手：捧物時往前抬到胸前。 */}
    {[-1, 1].map((side) => <group
      key={`arm-${side}`}
      position={[side * 0.195, 0.73, hold ? 0.02 : 0]}
      rotation={[hold ? HOLD_ARM_ANGLE : 0, 0, side * -DOWN_ARM_ANGLE]}
    >
      <mesh position={[0, -0.14, 0]} castShadow>
        <cylinderGeometry args={[0.064, 0.058, 0.28, 10]} />
        <meshStandardMaterial color={W.coat} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.3, 0.01]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color={W.skin} roughness={0.8} />
      </mesh>
    </group>)}
  </group>;
}
