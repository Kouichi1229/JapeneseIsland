'use client';

/**
 * 同行朋友（女角）：直接複用玩家的 Q 版頭部模組（粉紅小鼻丘、對稱日系大眼、Q 彈呼吸），
 * 身體沿用同一套三頭身比例，換上奶白針織毛衣＋山吹黃內搭＋茜草紅絲巾＋橄欖綠百褶裙＋短靴，
 * 斜背焦糖色小相機包、頭頂淺米色貝雷帽。站在河岸佈告欄旁，面向玩家與街道。
 */
import { useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ChibiHead } from '../character/ChibiHead';
import { KEIGO_FRIEND_LOOK, KEIGO_FRIEND_PALETTE as P, KEIGO_FRIEND_RIG } from '../../../data/keigo/friendLook';
import { TEA_STREET_FRIEND } from '../../../features/world/engine/teaStreetBoardFocus';

/** 腮紅：#F29B9B 的半球貼片，外緣只探出臉殼一點點，看起來像自然暈開的紅暈。 */
function Blush({ side }: { side: 1 | -1 }) {
  return <mesh
    position={[side * 0.16, -0.05, 0.365]}
    scale={[1, 0.62, 0.45]}
    renderOrder={4}
  >
    <sphereGeometry args={[0.075, 14, 10]} />
    <meshBasicMaterial color={P.blush} transparent opacity={0.42} depthWrite={false} />
  </mesh>;
}

/** 貝雷帽：壓扁的淺米色帽體＋帽帶＋帽頂小梗，斜戴在頭上。 */
function Beret() {
  return <group position={[0.03, 0.3, -0.015]} rotation={[-0.16, 0.2, 0.22]}>
    <mesh castShadow scale={[1, 0.42, 1]}>
      <sphereGeometry args={[0.47, 20, 12]} />
      <meshStandardMaterial color={P.beret} roughness={0.94} flatShading />
    </mesh>
    <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.4, 0.045, 8, 22]} />
      <meshStandardMaterial color={P.beretBand} roughness={0.92} />
    </mesh>
    <mesh position={[0.02, 0.2, 0]}>
      <cylinderGeometry args={[0.03, 0.045, 0.07, 8]} />
      <meshStandardMaterial color={P.beretBand} roughness={0.9} />
    </mesh>
  </group>;
}

/** 開襟毛衣正面的 V 型開口角度（弧度）。 */
const CARDIGAN_GAP = 0.86;

/** 身體：奶白針織開襟毛衣、山吹黃內搭、茜草紅絲巾、橄欖綠百褶裙、深棕短靴與斜背小相機包。 */
function FriendBody({ rightArm }: { rightArm: MutableRefObject<THREE.Group | null> }) {
  return <group>
    {/* 深棕短靴：鞋身＋鞋頭，腳底正好落在 y=0。 */}
    {[-1, 1].map((side) => <group key={`boot-${side}`} position={[side * 0.085, 0, 0.01]}>
      <mesh position={[0, 0.075, 0]} castShadow>
        <cylinderGeometry args={[0.072, 0.078, 0.15, 10]} />
        <meshStandardMaterial color={P.boots} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.035, 0.06]} castShadow>
        <boxGeometry args={[0.13, 0.07, 0.13]} />
        <meshStandardMaterial color={P.boots} roughness={0.78} />
      </mesh>
    </group>)}
    {/* 小腿：裙擺以下露出，膚色。 */}
    {[-1, 1].map((side) => <mesh key={`leg-${side}`} position={[side * 0.085, 0.21, 0]} castShadow>
      <cylinderGeometry args={[0.052, 0.056, 0.18, 10]} />
      <meshStandardMaterial color={P.skin} roughness={0.8} />
    </mesh>)}
    {/* 深橄欖綠百褶及膝裙：圓錐＋平面著色形成褶襉。 */}
    <mesh position={[0, 0.4, 0]} castShadow>
      <cylinderGeometry args={[0.185, 0.3, 0.3, 16, 1]} />
      <meshStandardMaterial color={P.skirt} roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.183, 0.19, 0.05, 16]} />
      <meshStandardMaterial color={P.skirt} roughness={0.92} />
    </mesh>
    {/* 山吹黃內搭：比毛衣略小的內層圓筒，從開襟的縫隙露出來。 */}
    <mesh position={[0, 0.665, 0]}>
      <cylinderGeometry args={[0.186, 0.196, 0.29, 16]} />
      <meshStandardMaterial color={P.inner} roughness={0.9} />
    </mesh>
    {/* 奶白針織開襟毛衣：正面留一道 V 型開口，看得到裡面的山吹黃內搭。 */}
    <mesh position={[0, 0.665, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.212, 0.29, 20, 1, false, CARDIGAN_GAP / 2, Math.PI * 2 - CARDIGAN_GAP]} />
      <meshStandardMaterial color={P.cardigan} roughness={0.96} />
    </mesh>
    {[0.58, 0.66, 0.74].map((y) => <mesh key={`button-${y}`} position={[0.1, y, 0.172]}>
      <sphereGeometry args={[0.013, 6, 5]} />
      <meshStandardMaterial color={P.cardiganButton} roughness={0.6} metalness={0.25} />
    </mesh>)}
    {/* 茜草紅細絲巾：繞頸一圈＋前方小結。 */}
    <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.088, 0.034, 8, 18]} />
      <meshStandardMaterial color={P.scarf} roughness={0.86} />
    </mesh>
    <mesh position={[0.05, 0.76, 0.1]} rotation={[0.3, 0, 0.4]}>
      <boxGeometry args={[0.06, 0.1, 0.03]} />
      <meshStandardMaterial color={P.scarf} roughness={0.86} />
    </mesh>
    {/* 脖子與頭部接口。 */}
    <mesh position={[0, 0.85, 0]}>
      <cylinderGeometry args={[0.062, 0.07, 0.1, 10]} />
      <meshStandardMaterial color={P.skin} roughness={0.8} />
    </mesh>
    {/* 針織袖：左臂自然下垂，右臂獨立成組以便揮手。 */}
    <group position={[-0.19, 0.78, 0]} rotation={[0, 0, -0.2]}>
      <mesh position={[0, -0.14, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.052, 0.28, 10]} />
        <meshStandardMaterial color={P.cardigan} roughness={0.96} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <sphereGeometry args={[0.048, 10, 8]} />
        <meshStandardMaterial color={P.skin} roughness={0.8} />
      </mesh>
    </group>
    <group ref={rightArm} position={[0.19, 0.78, 0]} rotation={[0, 0, 0.2]}>
      <mesh position={[0, -0.14, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.052, 0.28, 10]} />
        <meshStandardMaterial color={P.cardigan} roughness={0.96} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <sphereGeometry args={[0.048, 10, 8]} />
        <meshStandardMaterial color={P.skin} roughness={0.8} />
      </mesh>
    </group>
    {/* 斜背焦糖色皮革小相機包：背帶繞過左肩、斜掛到右髖，貼著毛衣外緣。 */}
    <group position={[0, 0.66, 0]} rotation={[0, 0, -0.55]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.208, 0.017, 6, 26]} />
        <meshStandardMaterial color={P.bag} roughness={0.72} />
      </mesh>
    </group>
    <group position={[0.27, 0.45, 0.1]} rotation={[0, -0.35, 0.06]}>
      <mesh castShadow>
        <boxGeometry args={[0.17, 0.14, 0.085]} />
        <meshStandardMaterial color={P.bag} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.055, 0.05]}>
        <boxGeometry args={[0.18, 0.035, 0.06]} />
        <meshStandardMaterial color={P.bag} roughness={0.62} />
      </mesh>
      <mesh position={[0, -0.005, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.038, 0.038, 0.02, 12]} />
        <meshStandardMaterial color={P.bagLens} roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0.055, 0.02, 0.048]}>
        <boxGeometry args={[0.026, 0.026, 0.012]} />
        <meshStandardMaterial color={P.bagBuckle} roughness={0.4} metalness={0.55} />
      </mesh>
    </group>
  </group>;
}

export default function TeaStreetFriend({ onTalk }: { onTalk?: () => void }) {
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group | null>(null);
  const { x, z, facing, shadowRadius } = TEA_STREET_FRIEND;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.9) * 0.012;
    if (head.current) {
      head.current.rotation.z = Math.sin(t * 0.85) * 0.045;
      head.current.rotation.x = Math.sin(t * 1.25) * 0.02;
    }
    // 每 6.4 秒抬手揮一下，其餘時間手臂自然下垂。
    const cycle = t % 6.4;
    const raise = cycle < 1.9 ? Math.sin((cycle / 1.9) * Math.PI) : 0;
    if (rightArm.current) {
      rightArm.current.rotation.z = 0.2 + raise * 1.75;
      rightArm.current.rotation.x = -raise * 0.16;
    }
  });

  return <group
    position={[x, 0, z]}
    rotation={[0, facing, 0]}
    onClick={onTalk ? (event) => { event.stopPropagation(); onTalk(); } : undefined}
    onPointerOver={onTalk ? () => { document.body.style.cursor = 'pointer'; } : undefined}
    onPointerOut={onTalk ? () => { document.body.style.cursor = 'auto'; } : undefined}
  >
    {/* 腳底接觸陰影：貼地圓片，配合方向光的實體陰影不會浮空。 */}
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[shadowRadius, 24]} />
      <meshBasicMaterial color="#2b2118" transparent opacity={0.2} depthWrite={false} toneMapped={false} />
    </mesh>
    <group ref={body}>
      <FriendBody rightArm={rightArm} />
    </group>
    <group ref={head} position={[0, KEIGO_FRIEND_RIG.headCenterY, 0]} scale={KEIGO_FRIEND_RIG.headScale}>
      <ChibiHead appearance={KEIGO_FRIEND_LOOK} hairColor={P.hair} />
      <Beret />
      <Blush side={-1} />
      <Blush side={1} />
    </group>
  </group>;
}
