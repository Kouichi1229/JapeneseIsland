'use client';

import type { ShirakawaProp } from '../../../data/shirakawa/worldProps';
import { shirakawaPropsForZone } from '../../../data/shirakawa/worldProps';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { shirakawaHouseGlow } from '../../../features/shirakawa/engine/shirakawaIllumination';
import { shirakawaHeightAt } from '../../../features/shirakawa/engine/shirakawaSceneMaps';
import { GasshoHouse, BusShelter, ShrineHall, ShuttleBus, SuspensionBridge, TimberPavilion } from './shirakawaBuildings';
import { Binoculars, CedarTree, EmaWall, SnowFence, SnowLamp, StoneLantern, Torii, WoodSign } from './shirakawaNature';

function signColors(prop: ShirakawaProp): { background: string; foreground: string } {
  if (prop.id.includes('illumination')) return { background: '#182635', foreground: '#ffcf7a' };
  if (prop.id.includes('photo')) return { background: '#c9a06a', foreground: '#2b2118' };
  if (prop.id.includes('observatory')) return { background: '#e9e2d2', foreground: '#3a3026' };
  return { background: '#f6f2e6', foreground: '#1f5c3a' };
}

function PropMesh({
  prop,
  glow,
  onSelectBus,
  onSelectBinoculars,
}: {
  prop: ShirakawaProp;
  glow: number;
  onSelectBus?: () => void;
  /** 點望遠鏡本體：先走到目鏡前，再切進望遠鏡賞景。 */
  onSelectBinoculars?: () => void;
}) {
  // 城跡展望台上的柵欄、望遠鏡與木牌要跟著平台抬高，其餘分區一律貼地。
  const baseY = prop.baseY ?? shirakawaHeightAt(prop.zoneId, prop.x, prop.z);
  const position: [number, number, number] = [prop.x, baseY, prop.z];
  const rotation = prop.rotation ?? 0;
  switch (prop.kind) {
    case 'gassho':
    case 'miniature':
      return <GasshoHouse position={position} rotation={rotation} scale={prop.width / 6} glow={glow} />;
    case 'shelter':
      return <BusShelter position={position} />;
    case 'pavilion':
      return <TimberPavilion position={position} />;
    case 'shrine-hall':
      return <ShrineHall position={position} />;
    case 'ema-wall':
      return <EmaWall position={position} />;
    case 'torii':
      return <Torii position={position} rotation={rotation} />;
    case 'bridge':
      return <SuspensionBridge position={position} />;
    case 'bus':
      return <group onClick={(event) => { event.stopPropagation(); onSelectBus?.(); }}>
        <ShuttleBus position={position} />
      </group>;
    case 'fence':
      return <SnowFence position={position} rotation={rotation} />;
    case 'binoculars':
      return <group
        onClick={(event) => { event.stopPropagation(); onSelectBinoculars?.(); }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <Binoculars position={position} />
      </group>;
    case 'tree':
      // 雪松高度直接吃資料層的 7.5m～9.5m，不再被碰撞盒寬度縮小成矮樹。
      return <CedarTree position={position} height={prop.height} />;
    case 'stone-lantern':
      return <StoneLantern position={position} />;
    case 'lamp':
      return <SnowLamp position={position} />;
    case 'sign': {
      const colors = signColors(prop);
      return <WoodSign
        position={position}
        rotation={rotation}
        label={prop.labelJa ?? ''}
        width={prop.width}
        height={prop.height}
        background={colors.background}
        foreground={colors.foreground}
      />;
    }
    default:
      return null;
  }
}

/** 依分區資料組裝建築、植物、燈具與招牌；相逢橋分區另外吃全村點燈亮度。 */
export default function ShirakawaPropField({
  zoneId,
  illuminated = false,
  illuminationElapsed = 0,
  onSelectBus,
  onSelectBinoculars,
}: {
  zoneId: ShirakawaZoneId;
  illuminated?: boolean;
  illuminationElapsed?: number;
  onSelectBus?: () => void;
  onSelectBinoculars?: () => void;
}) {
  const props = shirakawaPropsForZone(zoneId);
  return <>
    {props.map((prop) => (
      <PropMesh
        key={prop.id}
        prop={prop}
        glow={zoneId === 'deai_bridge' && prop.kind === 'gassho'
          ? shirakawaHouseGlow(prop.id, illuminationElapsed, illuminated)
          : 1}
        onSelectBus={onSelectBus}
        onSelectBinoculars={onSelectBinoculars}
      />
    ))}
  </>;
}
