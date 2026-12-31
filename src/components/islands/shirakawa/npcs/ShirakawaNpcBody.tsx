'use client';

/**
 * 白川鄉冬夜 NPC 的低多邊形身體與頭部（純幾何，不動 `public/`）。
 *
 * 成人與長者共用一套 1.65m 骨架，只換大衣／和服／法被的配色與帽型；
 * 相逢橋的朋友沿用玩家 Q 版三頭身比例與 `ChibiHead` 頭部模組。
 * 身體與頭部分開成兩個群組，微動作才能分別呼吸、鞠躬與歪頭。
 *
 * 紅線：頭部旋轉群組的原點一律落在頸部交接點（`SHIRAKAWA_NPC_NECK.pivotY`），
 * 頭部網格再往上偏移 `headOffsetY`，群組內另掛一截深嵌進頭殼的頸部連接圓柱，
 * 點頭、歪頭、鞠躬時頭與脖子永遠緊密相連，絕不分離。
 */
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { ShirakawaNpc } from '../../../../data/shirakawa/npcs';
import { KEIGO_FRIEND_LOOK, KEIGO_FRIEND_RIG } from '../../../../data/keigo/friendLook';
import {
  SHIRAKAWA_NPC_NECK,
  shirakawaNpcNeckConnector,
} from '../../../../features/shirakawa/engine/shirakawaNpcMotion';
import { ChibiHead } from '../../../world/character/ChibiHead';

/** 頸部連接圓柱：跟著頭一起轉，頂端嵌在頭殼內、底端插在衣領裡。 */
function NpcNeckJoint({ npc }: { npc: ShirakawaNpc }) {
  const connector = shirakawaNpcNeckConnector(npc.silhouette);
  return <mesh position={[0, connector.localY, 0]}>
    <cylinderGeometry args={[connector.radius, connector.radius * 1.08, connector.height, 12]} />
    <meshStandardMaterial color={npc.look.skin} roughness={0.78} />
  </mesh>;
}

function NpcHat({ npc }: { npc: ShirakawaNpc }) {
  const { hat, hatColor } = npc.look;
  if (hat === 'none') return null;
  if (hat === 'cap') {
    return <group position={[0, 0.12, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.17, 0.155, 0.12, 14]} /><meshStandardMaterial color={hatColor} roughness={0.82} /></mesh>
      <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.235, 0.235, 0.022, 16]} /><meshStandardMaterial color={hatColor} roughness={0.8} /></mesh>
      <mesh position={[0, 0.06, 0.155]} rotation={[0.16, 0, 0]}><boxGeometry args={[0.24, 0.03, 0.12]} /><meshStandardMaterial color="#0F1B2C" roughness={0.7} /></mesh>
      <mesh position={[0, 0.115, 0.1]}><boxGeometry args={[0.08, 0.045, 0.02]} /><meshStandardMaterial color={npc.look.trim} metalness={0.5} roughness={0.4} /></mesh>
    </group>;
  }
  return <group position={[0, 0.1, 0]}>
    <mesh scale={[1, 0.78, 1]} castShadow><sphereGeometry args={[0.168, 16, 12]} /><meshStandardMaterial color={hatColor} roughness={0.95} flatShading /></mesh>
    <mesh position={[0, -0.035, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.152, 0.035, 8, 20]} /><meshStandardMaterial color={hatColor} roughness={0.95} /></mesh>
  </group>;
}

function NpcHead({ npc }: { npc: ShirakawaNpc }) {
  const L = npc.look;
  return <>
    <mesh castShadow><sphereGeometry args={[0.155, 18, 14]} /><meshStandardMaterial color={L.skin} roughness={0.76} /></mesh>
    <mesh position={[0, 0.014, -0.006]} scale={[1.02, 0.94, 1.02]}>
      <sphereGeometry args={[0.16, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
      <meshStandardMaterial color={L.hair} roughness={0.92} />
    </mesh>
    {L.longHair && <>
      <mesh position={[0, -0.16, -0.08]} scale={[1, 1.5, 0.6]}><sphereGeometry args={[0.14, 14, 12]} /><meshStandardMaterial color={L.hair} roughness={0.94} /></mesh>
      <mesh position={[0, -0.28, -0.14]} rotation={[0.24, 0, 0]}><cylinderGeometry args={[0.045, 0.028, 0.34, 8]} /><meshStandardMaterial color={L.hair} roughness={0.94} /></mesh>
    </>}
    {[-1, 1].map((side) => <mesh key={`eye-${side}`} position={[side * 0.056, 0.012, 0.142]}>
      <sphereGeometry args={[0.019, 8, 6]} />
      <meshStandardMaterial color="#2B2420" roughness={0.4} />
    </mesh>)}
    <NpcHat npc={npc} />
  </>;
}

/** 成人／長者的身體：大衣或和服、腰帶、圍巾與雙臂。 */
function NpcTorso({ npc }: { npc: ShirakawaNpc }) {
  const L = npc.look;
  const kimono = Boolean(L.hakama || L.apron);
  return <group>
    {[-1, 1].map((side) => <group key={`leg-${side}`}>
      <mesh position={[side * 0.11, 0.06, 0.02]} castShadow>
        <boxGeometry args={[0.16, 0.12, 0.26]} />
        <meshStandardMaterial color={L.boots} roughness={0.86} />
      </mesh>
      <mesh position={[side * 0.11, 0.45, 0]}>
        <cylinderGeometry args={[0.072, 0.082, 0.66, 8]} />
        <meshStandardMaterial color={L.trousers} roughness={0.9} />
      </mesh>
    </group>)}
    {L.hakama && <mesh position={[0, 0.7, 0]} castShadow>
      <cylinderGeometry args={[0.225, 0.3, 0.56, 14]} />
      <meshStandardMaterial color={L.hakama} roughness={0.92} flatShading />
    </mesh>}
    <mesh position={[0, 1.02, 0]} castShadow>
      <cylinderGeometry args={[0.215, 0.245, 0.62, 14]} />
      <meshStandardMaterial color={L.coat} roughness={0.94} flatShading />
    </mesh>
    {/* 領口與前襟鑲邊 */}
    <mesh position={[0, 1.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.14, 0.032, 6, 18]} />
      <meshStandardMaterial color={L.trim} roughness={0.8} />
    </mesh>
    {kimono && <mesh position={[0, 1.02, 0.2]}>
      <boxGeometry args={[0.06, 0.6, 0.02]} />
      <meshStandardMaterial color={L.trim} roughness={0.85} />
    </mesh>}
    {L.apron && <mesh position={[0, 0.98, 0.185]}>
      <boxGeometry args={[0.34, 0.62, 0.05]} />
      <meshStandardMaterial color={L.apron} roughness={0.95} />
    </mesh>}
    {L.happiPattern && <>
      {[0.86, 1.12].map((y) => <mesh key={`happi-band-${y}`} position={[0, y, 0.196]}>
        <boxGeometry args={[0.3, 0.035, 0.012]} />
        <meshStandardMaterial color={L.happiPattern} roughness={0.9} />
      </mesh>)}
      <mesh position={[0, 0.72, 0.2]}><boxGeometry args={[0.42, 0.05, 0.012]} /><meshStandardMaterial color={L.happiPattern} roughness={0.9} /></mesh>
    </>}
    {L.scarf && <>
      <mesh position={[0, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.135, 0.05, 8, 18]} />
        <meshStandardMaterial color={L.scarf} roughness={0.9} />
      </mesh>
      <mesh position={[0.08, 1.2, 0.16]} rotation={[0.2, 0, 0.25]}>
        <boxGeometry args={[0.1, 0.22, 0.04]} />
        <meshStandardMaterial color={L.scarf} roughness={0.9} />
      </mesh>
    </>}
    {[-1, 1].map((side) => <group key={`arm-${side}`} position={[side * 0.25, 1.26, 0]} rotation={[0, 0, side * -0.14]}>
      <mesh position={[0, -0.24, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.05, 0.48, 8]} />
        <meshStandardMaterial color={L.coat} roughness={0.94} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshStandardMaterial color={L.skin} roughness={0.78} />
      </mesh>
    </group>)}
    <mesh position={[0, 1.4, 0]}>
      <cylinderGeometry args={[0.06, 0.07, 0.1, 10]} />
      <meshStandardMaterial color={L.skin} roughness={0.78} />
    </mesh>
  </group>;
}

/** Q 版朋友的身體：暖橘紅羽絨外套、白色毛線帽與針織圍巾，雙手捧兩杯熱飲。 */
function ChibiBody({ npc }: { npc: ShirakawaNpc }) {
  const L = npc.look;
  return <group>
    {[-1, 1].map((side) => <group key={`chibi-foot-${side}`} position={[side * 0.085, 0, 0.01]}>
      <mesh position={[0, 0.075, 0]} castShadow><cylinderGeometry args={[0.072, 0.078, 0.15, 10]} /><meshStandardMaterial color={L.boots} roughness={0.8} /></mesh>
      <mesh position={[0, 0.035, 0.06]} castShadow><boxGeometry args={[0.13, 0.07, 0.13]} /><meshStandardMaterial color={L.boots} roughness={0.8} /></mesh>
    </group>)}
    {[-1, 1].map((side) => <mesh key={`chibi-leg-${side}`} position={[side * 0.085, 0.22, 0]}>
      <cylinderGeometry args={[0.052, 0.056, 0.2, 10]} />
      <meshStandardMaterial color={L.trousers} roughness={0.9} />
    </mesh>)}
    <mesh position={[0, 0.47, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.255, 0.2, 16]} />
      <meshStandardMaterial color={L.coat} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0, 0.67, 0]} castShadow>
      <cylinderGeometry args={[0.215, 0.205, 0.26, 18]} />
      <meshStandardMaterial color={L.coat} roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.67, 0.203]}><boxGeometry args={[0.026, 0.25, 0.02]} /><meshStandardMaterial color={L.trim} roughness={0.8} /></mesh>
    <mesh position={[0, 0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.095, 0.045, 8, 18]} />
      <meshStandardMaterial color={L.scarf ?? L.trim} roughness={0.94} />
    </mesh>
    {[-1, 1].map((side) => <group key={`chibi-arm-${side}`} position={[side * 0.205, 0.74, 0]} rotation={[0.85, 0, side * -0.25]}>
      <mesh position={[0, -0.13, 0]} castShadow><cylinderGeometry args={[0.062, 0.055, 0.26, 10]} /><meshStandardMaterial color={L.coat} roughness={0.95} /></mesh>
      <mesh position={[0, -0.28, 0]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color={L.skin} roughness={0.78} /></mesh>
    </group>)}
    <mesh position={[0, 0.88, 0]}><cylinderGeometry args={[0.062, 0.07, 0.1, 10]} /><meshStandardMaterial color={L.skin} roughness={0.78} /></mesh>
    {/* 兩杯冒熱氣的紙杯，捧在胸前 */}
    {[-0.1, 0.1].map((dx) => <group key={`chibi-cup-${dx}`} position={[dx, 0.82, 0.24]}>
      <mesh castShadow><cylinderGeometry args={[0.055, 0.045, 0.11, 12]} /><meshStandardMaterial color="#F6EFE6" roughness={0.85} /></mesh>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.058, 0.058, 0.014, 12]} /><meshStandardMaterial color="#B6402C" roughness={0.7} /></mesh>
      <mesh position={[0, 0.13, 0]}><coneGeometry args={[0.045, 0.13, 6]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.26} depthWrite={false} /></mesh>
    </group>)}
    <group position={[0, 0.3, -0.02]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.235, 0.014, 6, 24]} /><meshStandardMaterial color={L.trim} roughness={0.8} /></mesh>
    </group>
  </group>;
}

/** 朋友的白色毛線帽：罩在 Q 版頭殼上緣。 */
function ChibiBeanie({ color }: { color: string }) {
  return <group position={[0, 0.2, 0]}>
    <mesh scale={[1, 0.72, 1]} castShadow><sphereGeometry args={[0.4, 18, 12]} /><meshStandardMaterial color={color} roughness={0.96} flatShading /></mesh>
    <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.075, 8, 22]} /><meshStandardMaterial color={color} roughness={0.96} /></mesh>
    <mesh position={[0, 0.28, 0]}><sphereGeometry args={[0.075, 10, 8]} /><meshStandardMaterial color={color} roughness={0.96} /></mesh>
  </group>;
}

export default function ShirakawaNpcBody({
  npc,
  bodyRef,
  headRef,
}: {
  npc: ShirakawaNpc;
  bodyRef: MutableRefObject<THREE.Group | null>;
  headRef: MutableRefObject<THREE.Group | null>;
}) {
  if (npc.silhouette === 'chibi') {
    return <>
      <group ref={bodyRef}><ChibiBody npc={npc} /></group>
      <group ref={headRef} position={[0, SHIRAKAWA_NPC_NECK.chibi.pivotY, 0]}>
        <NpcNeckJoint npc={npc} />
        <group
          position={[0, SHIRAKAWA_NPC_NECK.chibi.headOffsetY, 0]}
          scale={KEIGO_FRIEND_RIG.headScale}
        >
          <ChibiHead appearance={KEIGO_FRIEND_LOOK} hairColor={npc.look.hair} />
          <ChibiBeanie color={npc.look.hatColor} />
        </group>
      </group>
    </>;
  }
  return <>
    <group ref={bodyRef}><NpcTorso npc={npc} /></group>
    <group ref={headRef} position={[0, SHIRAKAWA_NPC_NECK.adult.pivotY, 0]}>
      <NpcNeckJoint npc={npc} />
      <group position={[0, SHIRAKAWA_NPC_NECK.adult.headOffsetY, 0]}>
        <NpcHead npc={npc} />
      </group>
    </group>
  </>;
}
