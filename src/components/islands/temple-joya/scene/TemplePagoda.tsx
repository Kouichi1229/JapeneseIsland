"use client";

/**
 * ⑤ 朱紅五重塔：大本堂左後方的細緻五重塔。
 *
 * 塔基貼地（Y = 0），五層塔身與黑瓦塔簷逐層內縮，最上層收成金色相輪塔剎；
 * 每一層的塔簷都完整蓋在塔身之上，塔身之間沒有懸空縫隙。
 * 尺寸全部讀 `SENSOJI_PAGODA`，塔基碰撞盒與 `TEMPLE_BLOCKS` 共用同一組座標。
 */
import { SENSOJI_PAGODA as G } from "@/data/culture/templeSensojiPlan";
import { TEMPLE_MATERIALS as M } from "./templeMaterials";

interface Tier {
  y: number;
  width: number;
}

/** 由塔基往上排出每一層的塔身底部高度與寬度（逐層內縮）。 */
function pagodaTiers(): Tier[] {
  const tiers: Tier[] = [];
  let y = G.plinthHeight;
  for (let index = 0; index < G.tierCount; index += 1) {
    tiers.push({ y, width: G.baseWidth - index * G.tierInset });
    y += G.bodyHeight + G.eaveHeight;
  }
  return tiers;
}

export default function TemplePagoda() {
  const tiers = pagodaTiers();
  const topY = tiers[tiers.length - 1].y + G.bodyHeight + G.eaveHeight;
  return <group position={[G.x, 0, G.z]} name="temple-pagoda">
    {/* 塔基：深嵌島面 */}
    <mesh position={[0, G.plinthHeight / 2, 0]} material={M.rim} castShadow receiveShadow>
      <boxGeometry args={[G.plinthHalf * 2, G.plinthHeight, G.plinthHalf * 2]} />
    </mesh>
    <mesh position={[0, G.plinthHeight + 0.02, 0]} material={M.rim}>
      <boxGeometry args={[G.plinthHalf * 2 - 0.3, 0.04, G.plinthHalf * 2 - 0.3]} />
    </mesh>
    {tiers.map((tier, index) => <group key={`pagoda-tier-${index}`}>
      {/* 塔身：朱紅柱身貼在塔簷正下方 */}
      <mesh position={[0, tier.y + G.bodyHeight / 2, 0]} material={M.vermilionDark} castShadow>
        <boxGeometry args={[tier.width, G.bodyHeight, tier.width]} />
      </mesh>
      {/* 白壁與朱紅欄杆，讓塔身有層次 */}
      <mesh position={[0, tier.y + G.bodyHeight * 0.55, tier.width / 2 + 0.01]} material={M.plaster}>
        <boxGeometry args={[tier.width * 0.62, G.bodyHeight * 0.5, 0.04]} />
      </mesh>
      {/* 黑瓦塔簷：出挑蓋住塔身，底面不留縫 */}
      <mesh position={[0, tier.y + G.bodyHeight + G.eaveHeight / 2, 0]} material={M.tile} castShadow>
        <boxGeometry args={[tier.width + G.eaveOverhang * 2, G.eaveHeight, tier.width + G.eaveOverhang * 2]} />
      </mesh>
      <mesh position={[0, tier.y + G.bodyHeight + G.eaveHeight + 0.04, 0]} material={M.tileRidge}>
        <boxGeometry args={[tier.width + G.eaveOverhang, 0.08, tier.width + G.eaveOverhang]} />
      </mesh>
      {[-1, 1].map((side) => <mesh
        key={`pagoda-corner-${index}-${side}`}
        position={[side * (tier.width / 2 + G.eaveOverhang * 0.7), tier.y + G.bodyHeight + G.eaveHeight - 0.02, 0]}
        material={M.tileRidge}
      >
        <boxGeometry args={[0.1, 0.1, tier.width + G.eaveOverhang * 1.6]} />
      </mesh>)}
    </group>)}
    {/* 相輪（塔剎）：細長金屬柱＋四顆寶珠，底部坐在最上層塔簷上 */}
    <mesh position={[0, topY + G.sorinHeight / 2, 0]} material={M.gold}>
      <cylinderGeometry args={[0.045, 0.06, G.sorinHeight, 8]} />
    </mesh>
    <mesh position={[0, topY + 0.06, 0]} material={M.gold}>
      <cylinderGeometry args={[0.16, 0.2, 0.12, 8]} />
    </mesh>
    {Array.from({ length: G.sorinJewels }, (_, index) => {
      const y = topY + G.sorinHeight * (0.3 + index * 0.17);
      return <mesh key={`pagoda-jewel-${index}`} position={[0, y, 0]} material={M.gold}>
        <sphereGeometry args={[0.11 - index * 0.012, 10, 8]} />
      </mesh>;
    })}
  </group>;
}
