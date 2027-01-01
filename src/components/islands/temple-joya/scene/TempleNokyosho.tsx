"use client";

/**
 * ⑤ 納經所：大本堂左側的和風木造櫃檯與「納経所」木牌，駐守一位寺廟僧侶。
 *
 * 小屋朝參道方向（+Z）敞開：背面與左右是牆，正面是櫃檯，僧侶站在櫃檯後方，
 * 玩家在參道上就能看見他合掌行禮。牌面貼圖由 `useTempleSignTexture` 以
 * CanvasTexture 繪製，尺寸全部讀資料層常數。
 */
import { Html } from "@react-three/drei";
import { TEMPLE_NOKYOSHO } from "@/data/culture/templeIsland";
import {
  TEMPLE_NOKYOSHO_SIGN_BOARD as SIGN,
  templeNokyoshoSignCenter,
} from "@/features/culture/temple/engine/templeNokyoshoSign";
import { templeLabel } from "@/data/culture/templeIslandCopy";
import { useI18nOrDefault } from "@/i18n";
import { WORLD_FLOAT_LABEL_CLASS } from "@/components/world/WorldFloatLabel";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";
import { useTempleSignTexture } from "./templeIslandTextures";
import TempleMonk from "./TempleMonk";

const N = TEMPLE_NOKYOSHO;
const WALL_HEIGHT = 2.36;
const WALL_THICKNESS = 0.28;
const LINTEL_Y = SIGN.lintelY;

function NokyoshoSign({ text }: { text: string }) {
  const center = templeNokyoshoSignCenter();
  const texture = useTempleSignTexture(text, SIGN.width);
  return <group position={[center.x, center.y, center.z]}>
    <mesh>
      <boxGeometry args={[SIGN.width, SIGN.height, SIGN.thickness]} />
      {[0, 1, 2, 3, 5].map((face) => <primitive key={`sign-face-${face}`} object={M.wood} attach={`material-${face}`} />)}
      <meshStandardMaterial
        attach="material-4"
        map={texture ?? undefined}
        color={texture ? "#ffffff" : M.wood.color}
        roughness={0.85}
      />
    </mesh>
    <mesh position={[0, SIGN.height / 2 + 0.03, 0]} material={M.darkWood}>
      <boxGeometry args={[SIGN.width + 0.12, 0.06, 0.1]} />
    </mesh>
  </group>;
}

export default function TempleNokyosho() {
  const { locale } = useI18nOrDefault();
  const width = N.body.x1 - N.body.x0;
  const depth = N.body.z1 - N.body.z0;
  const centerX = (N.body.x0 + N.body.x1) / 2;
  const centerZ = (N.body.z0 + N.body.z1) / 2;
  const counterZ = N.body.z1 - N.counterDepth / 2;

  return <group>
    {/* 地板 */}
    <mesh position={[centerX, 0.06, centerZ]} material={M.lightWood}>
      <boxGeometry args={[width - 0.2, 0.12, depth - 0.2]} />
    </mesh>
    {/* 背牆與左右側牆：正面敞開，僧侶不會被牆體埋住 */}
    <mesh position={[centerX, WALL_HEIGHT / 2, N.body.z0 + WALL_THICKNESS / 2]} material={M.plaster} castShadow>
      <boxGeometry args={[width, WALL_HEIGHT, WALL_THICKNESS]} />
    </mesh>
    {[N.body.x0 + WALL_THICKNESS / 2, N.body.x1 - WALL_THICKNESS / 2].map((wallX) => <mesh
      key={`nokyosho-wall-${wallX}`}
      position={[wallX, WALL_HEIGHT / 2, centerZ]}
      material={M.plaster}
    >
      <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, depth]} />
    </mesh>)}
    {/* 正面門楣：木牌掛在這根樑下，不會懸空 */}
    <mesh position={[centerX, LINTEL_Y, N.body.z1 - WALL_THICKNESS / 2]} material={M.darkWood}>
      <boxGeometry args={[width, 0.28, WALL_THICKNESS]} />
    </mesh>
    {/* 櫃檯：朝參道的木造櫃面與前板 */}
    <mesh position={[centerX, N.counterHeight, counterZ]} material={M.lightWood} castShadow>
      <boxGeometry args={[width - 0.6, 0.12, N.counterDepth]} />
    </mesh>
    <mesh position={[centerX, N.counterHeight / 2, N.body.z1 - 0.05]} material={M.wood}>
      <boxGeometry args={[width - 0.6, N.counterHeight - 0.12, 0.1]} />
    </mesh>
    {/* 屋頂：黑瓦寄棟，出簷由牆面收回 */}
    <mesh position={[centerX, N.roofY, centerZ]} material={M.tile} castShadow>
      <boxGeometry args={[width + 0.8, 0.16, depth + 0.7]} />
    </mesh>
    <mesh position={[centerX, N.roofY + 0.14, centerZ]} material={M.tile}>
      <boxGeometry args={[width + 0.1, 0.14, depth + 0.1]} />
    </mesh>
    <mesh position={[centerX, N.roofY + 0.26, centerZ]} material={M.tileRidge}>
      <boxGeometry args={[0.4, 0.16, depth + 0.2]} />
    </mesh>
    <NokyoshoSign text={templeLabel(locale, "nokyosho")} />
    <TempleMonk x={N.monk.x} z={N.monk.z} facing={0} />
    <Html
      position={[centerX, N.roofY + 0.85, N.body.z1 + 0.2]}
      center
      distanceFactor={18}
      style={{ pointerEvents: "none" }}
      zIndexRange={[1, 10]}
    >
      <span className={`shrine-landmark-label ${WORLD_FLOAT_LABEL_CLASS} is-temple`}>
        {templeLabel(locale, "nokyosho")}
      </span>
    </Html>
    <pointLight position={[centerX, 1.9, N.body.z1 + 0.6]} intensity={3.2} distance={6.5} decay={2} color="#ffd9a0" />
  </group>;
}
