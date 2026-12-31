'use client';

import { useMemo } from 'react';
import type { ShopCounter, ShopInteriorSpec, ShopShelf } from '../../../../features/world/engine/teaStreetShopInteriors';

const WOOD = '#6b4a33';
const WOOD_DARK = '#4a3122';
const PAPER = '#f4ecd8';

/** 櫃檯三種型態：和菓子的玻璃展示櫃、旅館的帳場、集會的座卓。 */
function Counter({ counter, palette }: { counter: ShopCounter; palette: ShopInteriorSpec['palette'] }) {
  const { x, z, length, depth, height, kind } = counter;
  const bodyHeight = kind === 'table' ? height : height - 0.08;
  return <group>
    <mesh position={[x, bodyHeight / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[depth, bodyHeight, length]} />
      <meshStandardMaterial color={kind === 'table' ? WOOD : WOOD_DARK} roughness={0.9} />
    </mesh>
    <mesh position={[x, bodyHeight + 0.04, z]} castShadow>
      <boxGeometry args={[depth + 0.1, 0.08, length + 0.12]} />
      <meshStandardMaterial color={WOOD} roughness={0.88} />
    </mesh>
    {kind === 'display' && <group>
      <mesh position={[x, height + 0.28, z]}>
        <boxGeometry args={[depth - 0.12, 0.5, length - 0.2]} />
        <meshStandardMaterial color="#dff0f2" transparent opacity={0.24} roughness={0.08} metalness={0.05} />
      </mesh>
      {[-1.1, -0.55, 0, 0.55, 1.1].map((offset, index) => <mesh key={`sweet-${offset}`} position={[x, height + 0.16, z + offset]}>
        <sphereGeometry args={[0.07, 9, 7]} />
        <meshStandardMaterial color={['#e7a3b3', '#d8c47a', '#a8c28e', '#f0e3c8', '#c98a5a'][index % 5]} roughness={0.7} />
      </mesh>)}
    </group>}
    {kind === 'desk' && <group>
      <mesh position={[x, height + 0.045, z + length * 0.22]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[depth - 0.2, 0.02, 0.34]} />
        <meshStandardMaterial color={PAPER} roughness={0.92} />
      </mesh>
      <mesh position={[x, height + 0.07, z - length * 0.26]}>
        <cylinderGeometry args={[0.09, 0.1, 0.05, 12]} />
        <meshStandardMaterial color={palette.accent} roughness={0.6} />
      </mesh>
      <mesh position={[x, height + 0.12, z - length * 0.26]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>}
    {kind === 'table' && <group>
      <mesh position={[x, height + 0.02, z]} rotation={[0, 0.12, 0]}>
        <boxGeometry args={[depth - 0.24, 0.02, length * 0.42]} />
        <meshStandardMaterial color={PAPER} roughness={0.92} />
      </mesh>
    </group>}
  </group>;
}

/** 貨架：兩根立柱＋數層板，每層擺一排商品。 */
function Shelf({ shelf }: { shelf: ShopShelf }) {
  const rows = Math.max(1, shelf.rows);
  const along: [number, number, number] = shelf.axis === 'x'
    ? [shelf.depth, shelf.height, shelf.length]
    : [shelf.length, shelf.height, shelf.depth];
  const goods = useMemo(() => {
    const items: { position: [number, number, number]; color: string }[] = [];
    for (let row = 0; row < rows; row += 1) {
      const y = 0.24 + row * ((shelf.height - 0.3) / rows);
      const count = 4;
      for (let index = 0; index < count; index += 1) {
        const offset = (index - (count - 1) / 2) * (shelf.length / (count + 0.4));
        items.push({
          position: shelf.axis === 'x'
            ? [shelf.x, y, shelf.z + offset]
            : [shelf.x + offset, y, shelf.z],
          color: shelf.goods[(row * count + index) % shelf.goods.length],
        });
      }
    }
    return items;
  }, [rows, shelf.axis, shelf.goods, shelf.height, shelf.length, shelf.x, shelf.z]);

  return <group>
    <mesh position={[shelf.x, shelf.height / 2, shelf.z]} castShadow receiveShadow>
      <boxGeometry args={[along[0], along[1], along[2]]} />
      <meshStandardMaterial color={WOOD_DARK} roughness={0.92} />
    </mesh>
    {Array.from({ length: rows }, (_, row) => {
      const y = 0.18 + row * ((shelf.height - 0.3) / rows);
      return <mesh key={`board-${row}`} position={[shelf.x, y, shelf.z]}>
        <boxGeometry args={shelf.axis === 'x' ? [shelf.depth + 0.06, 0.04, shelf.length - 0.06] : [shelf.length - 0.06, 0.04, shelf.depth + 0.06]} />
        <meshStandardMaterial color={WOOD} roughness={0.9} />
      </mesh>;
    })}
    {goods.map((item, index) => <mesh key={`goods-${index}`} position={item.position} castShadow>
      <boxGeometry args={[0.15, 0.15, 0.15]} />
      <meshStandardMaterial color={item.color} roughness={0.82} />
    </mesh>)}
  </group>;
}

/** 座位：長凳或單張坐墊，沿側牆排開，玩家繞得過去。 */
function Seats({ spec }: { spec: ShopInteriorSpec }) {
  return <group>
    {spec.seats.map((seat, index) => <group key={`seat-${index}`} position={[seat.x, 0, seat.z]} rotation={[0, seat.rotY, 0]}>
      {seat.bench && <group>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.08, 1.5]} />
          <meshStandardMaterial color={WOOD} roughness={0.9} />
        </mesh>
        {[-0.6, 0.6].map((offset) => <mesh key={`bench-leg-${offset}`} position={[0, 0.1, offset]}>
          <boxGeometry args={[0.36, 0.2, 0.08]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
        </mesh>)}
        {[-0.42, 0.42].map((offset) => <mesh key={`bench-cushion-${offset}`} position={[0, 0.29, offset]}>
          <boxGeometry args={[0.4, 0.06, 0.42]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#7b3a34' : '#3d4a63'} roughness={0.94} />
        </mesh>)}
      </group>}
      {!seat.bench && <group>
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.12, 0.56]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#7b3a34' : '#3d4a63'} roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.46, 0.04, 0.46]} />
          <meshStandardMaterial color="#efe2c4" roughness={0.9} />
        </mesh>
      </group>}
    </group>)}
  </group>;
}

/** 各店招牌道具：茶具、鑰匙架、禮盒、佈告板、卷軸。 */
function Features({ spec }: { spec: ShopInteriorSpec }) {
  const { features, counter, palette, minZ, maxX } = spec;
  return <group>
    {features.teaSet && <group>
      <mesh position={[counter.x - 0.05, counter.height + 0.13, counter.z + 0.5]} castShadow>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshStandardMaterial color="#4f5a44" roughness={0.55} />
      </mesh>
      <mesh position={[counter.x + 0.06, counter.height + 0.24, counter.z + 0.5]}>
        <cylinderGeometry args={[0.03, 0.04, 0.05, 10]} />
        <meshStandardMaterial color="#6b7558" roughness={0.6} />
      </mesh>
      {[-0.35, 0, 0.35].map((offset) => <mesh key={`cup-${offset}`} position={[counter.x, counter.height + 0.07, counter.z - 0.2 + offset]}>
        <cylinderGeometry args={[0.055, 0.042, 0.09, 12]} />
        <meshStandardMaterial color="#e8dcc0" roughness={0.72} />
      </mesh>)}
    </group>}
    {features.keyRack && <group position={[maxX - 0.06, 1.62, spec.npc.z + 1.2]}>
      <mesh>
        <boxGeometry args={[0.06, 0.98, 1.3]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
      </mesh>
      {[-0.45, -0.15, 0.15, 0.45].map((offset, index) => <group key={`key-${offset}`} position={[-0.05, 0.16 - (index % 2) * 0.34, offset]}>
        <mesh><boxGeometry args={[0.03, 0.16, 0.05]} /><meshStandardMaterial color="#c9a24a" metalness={0.45} roughness={0.42} /></mesh>
        <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.02, 0.05, 0.14]} /><meshStandardMaterial color={PAPER} roughness={0.9} /></mesh>
      </group>)}
    </group>}
    {features.gifts && <group>
      {[-0.7, 0, 0.7].map((offset, index) => <group key={`gift-${offset}`} position={[counter.x, counter.height + 0.13, counter.z + offset]}>
        <mesh castShadow><boxGeometry args={[0.24, 0.18, 0.24]} /><meshStandardMaterial color={['#f2ead8', '#b53a34', '#e4d7bd'][index % 3]} roughness={0.85} /></mesh>
        <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.26, 0.02, 0.07]} /><meshStandardMaterial color={palette.accent} roughness={0.8} /></mesh>
      </group>)}
    </group>}
    {features.noticeBoard && <group position={[5.35, 1.52, minZ + 0.07]}>
      <mesh castShadow>
        <boxGeometry args={[2.1, 1.24, 0.06]} />
        <meshStandardMaterial color="#6b4a2f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[1.94, 1.08, 0.02]} />
        <meshStandardMaterial color="#8d6644" roughness={0.88} />
      </mesh>
      {[[-0.55, 0.28], [0.1, 0.3], [0.62, 0.1], [-0.28, -0.24], [0.44, -0.28]].map(([dx, dy], index) => <mesh key={`paper-${index}`} position={[dx, dy, 0.06]} rotation={[0, 0, (index - 2) * 0.04]}>
        <boxGeometry args={[0.34, 0.26, 0.008]} />
        <meshStandardMaterial color={PAPER} roughness={0.94} />
      </mesh>)}
      <mesh position={[0.62, 0.1, 0.07]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.1, 0.1, 0.01]} />
        <meshStandardMaterial color="#c0392b" emissive="#8f1f16" emissiveIntensity={0.3} roughness={0.6} />
      </mesh>
    </group>}
    {features.scrolls && <group position={[counter.x + 0.2, counter.height + 0.1, counter.z + 0.9]}>
      {[0, 0.16].map((offset) => <mesh key={`scroll-${offset}`} position={[offset, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.4, 10]} />
        <meshStandardMaterial color={PAPER} roughness={0.92} />
      </mesh>)}
    </group>}
  </group>;
}

/** 一間店面的家具：櫃檯、貨架、坐墊與招牌道具。 */
export default function ShopInteriorFurniture({ spec }: { spec: ShopInteriorSpec }) {
  return <group>
    <Counter counter={spec.counter} palette={spec.palette} />
    {spec.shelves.map((shelf, index) => <Shelf key={`shelf-${index}`} shelf={shelf} />)}
    <Seats spec={spec} />
    <Features spec={spec} />
  </group>;
}
