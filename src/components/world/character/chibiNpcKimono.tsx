'use client';

/**
 * 和服系 NPC 的 Q 版三頭身身體（純幾何，不動 `public/`）。
 *
 * 比例與玩家一致：木屐 0～0.12、小腿 0.12～0.26、下擺 0.24～0.58、
 * 腰帶 0.55～0.64、上身 0.55～0.81、肩線 0.76。領口留給 `ChibiNpcHead`
 * 的頸部樞紐與連接圓柱，頭永遠坐在衣領上。
 */
import * as THREE from 'three';
import type { ChibiNpcWardrobe } from '../../../data/character/chibiNpcRig';

/**
 * 捧物時手臂往前抬起的角度（弧度）。
 * 負值才會把肩膀往下垂的手臂往前轉到胸前；正值會把手甩到背後（舊版雙手背在身後的 bug）。
 */
const HOLD_ARM_ANGLE = -1;
const DOWN_ARM_ANGLE = 0.12;

export default function KimonoNpcBody({ wardrobe: W }: { wardrobe: ChibiNpcWardrobe }) {
  const hold = W.arms === 'hold';
  const obi = W.obi ?? W.trim;
  const collar = W.collar ?? '#F7F1E2';
  const outer = W.haori ?? W.coat;
  return <group name="ChibiNpcKimono">
    {[-1, 1].map((side) => <group key={`foot-${side}`} position={[side * 0.085, 0, 0.012]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.074, 0.12, 10]} />
        <meshStandardMaterial color={W.boots} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.022, 0.05]}>
        <boxGeometry args={[0.125, 0.044, 0.14]} />
        <meshStandardMaterial color={W.boots} roughness={0.86} />
      </mesh>
    </group>)}
    {[-1, 1].map((side) => <mesh key={`shin-${side}`} position={[side * 0.083, 0.2, 0]}>
      <cylinderGeometry args={[0.048, 0.052, 0.16, 10]} />
      <meshStandardMaterial color={W.skin} roughness={0.8} />
    </mesh>)}
    {/* 和服下擺：圓錐＋平面著色，下緣蓋住小腿上段。 */}
    <mesh position={[0, 0.41, 0]} castShadow>
      <cylinderGeometry args={[0.185, 0.285, 0.34, 18, 1]} />
      <meshStandardMaterial color={W.skirt ?? W.trousers} roughness={0.92} flatShading />
    </mesh>
    {/* 腰帶與背後的太鼓結：半徑比上身再放大 0.01，不會被和服吃掉。 */}
    <mesh position={[0, 0.595, 0]}>
      <cylinderGeometry args={[0.213, 0.218, 0.09, 18]} />
      <meshStandardMaterial color={obi} roughness={0.88} flatShading />
    </mesh>
    <mesh position={[0, 0.595, -0.205]} castShadow>
      <boxGeometry args={[0.2, 0.14, 0.09]} />
      <meshStandardMaterial color={obi} roughness={0.88} flatShading />
    </mesh>
    {/* 上身和服：肩線收到 0.78，留給頸部樞紐與衣領。 */}
    <mesh position={[0, 0.665, 0]} castShadow>
      <cylinderGeometry args={[0.19, 0.208, 0.23, 20, 1]} />
      <meshStandardMaterial color={W.coat} roughness={0.94} />
    </mesh>
    {/* 交疊的左右內領：貼在和服表面外側 0.01m。 */}
    {[-1, 1].map((side) => <mesh key={`lapel-${side}`} position={[side * 0.055, 0.69, 0.202]} rotation={[0, 0, side * 0.42]}>
      <boxGeometry args={[0.062, 0.2, 0.03]} />
      <meshStandardMaterial color={collar} roughness={0.9} />
    </mesh>)}
    {/* 白色割烹著圍裙：順著下擺的弧面，不與和服共面。 */}
    {W.apron && <>
      <mesh position={[0, 0.41, 0]} castShadow>
        <cylinderGeometry args={[0.198, 0.296, 0.34, 18, 1, true, Math.PI * 2 - 1.1, 2.2]} />
        <meshStandardMaterial color={W.apron} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.66, 0.2]}>
        <boxGeometry args={[0.24, 0.24, 0.03]} />
        <meshStandardMaterial color={W.apron} roughness={0.95} />
      </mesh>
    </>}
    {/* 黑羽織：正面開口的短外搭，兩側前襟貼在腰帶上。 */}
    {W.haori && <>
      <mesh position={[0, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.208, 0.222, 0.3, 20, 1, true, 0.52, Math.PI * 2 - 1.04]} />
        <meshStandardMaterial color={W.haori} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={`haori-${side}`} position={[side * 0.11, 0.64, 0.15]} rotation={[0, 0, side * 0.1]}>
        <boxGeometry args={[0.1, 0.32, 0.03]} />
        <meshStandardMaterial color={W.haori} roughness={0.92} />
      </mesh>)}
    </>}
    {/* 寬袖與雙手：捧物時往前抬到胸前。 */}
    {[-1, 1].map((side) => <group
      key={`arm-${side}`}
      position={[side * 0.195, 0.74, hold ? 0.02 : 0]}
      rotation={[hold ? HOLD_ARM_ANGLE : 0, 0, side * -DOWN_ARM_ANGLE]}
    >
      <mesh position={[0, -0.13, 0]} castShadow>
        <boxGeometry args={[0.145, 0.3, 0.26]} />
        <meshStandardMaterial color={outer} roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0, -0.29, 0.01]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color={W.skin} roughness={0.8} />
      </mesh>
    </group>)}
  </group>;
}
