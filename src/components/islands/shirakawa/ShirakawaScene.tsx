'use client';

import type { ShirakawaInteraction } from '../../../data/shirakawa/interactions';
import type { ShirakawaNpc } from '../../../data/shirakawa/npcs';
import type { ShirakawaZoneId } from '../../../data/shirakawa/zones';
import { shirakawaZoneCamera, type ShirakawaCameraView } from '../../../features/shirakawa/engine/shirakawaSceneMaps';
import IslandCanvas from '../../world/shared/IslandCanvas';
import ShirakawaCameraRig from './ShirakawaCameraRig';
import ShirakawaHotspots from './ShirakawaHotspots';
import ShirakawaInterior from './ShirakawaInterior';
import ShirakawaNpcField from './ShirakawaNpcField';
import BusObservatoryZone from './zones/BusObservatoryZone';
import DeaiBridgeZone from './zones/DeaiBridgeZone';
import ShrineThreeHousesZone from './zones/ShrineThreeHousesZone';
import WadaVillageZone from './zones/WadaVillageZone';

/** 白川鄉雪夜 3D 舞台：深藍夜空、柔和飄雪、暖黃窗光，一次只組裝一個分區。 */
export default function ShirakawaScene({
  zoneId,
  view,
  interior,
  illuminated,
  illuminationElapsed,
  paused = false,
  targetNpcId,
  onSelectBus,
  onInteract,
  onTalkNpc,
  onExitInterior,
}: {
  zoneId: ShirakawaZoneId;
  view: ShirakawaCameraView;
  interior: boolean;
  illuminated: boolean;
  illuminationElapsed: number;
  paused?: boolean;
  targetNpcId: string | null;
  onSelectBus: () => void;
  onInteract: (interaction: ShirakawaInteraction) => void;
  onTalkNpc: (npc: ShirakawaNpc) => void;
  onExitInterior: () => void;
}) {
  const preset = shirakawaZoneCamera(zoneId, view);
  return <IslandCanvas
    profile="standard"
    paused={paused}
    cleanup
    camera={{ position: preset.position, fov: preset.fov, near: 0.1, far: 220 }}
  >
    <color attach="background" args={['#0D1B2A']} />
    <fog attach="fog" args={['#0D1B2A', 36, 125]} />
    <ambientLight intensity={0.42} />
    <hemisphereLight args={['#2b4162', '#0D1B2A', 0.62]} />
    <directionalLight
      castShadow
      position={[14, 30, 18]}
      intensity={1.15}
      color="#cfe0ff"
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-32}
      shadow-camera-right={32}
      shadow-camera-top={32}
      shadow-camera-bottom={-32}
      shadow-camera-near={1}
      shadow-camera-far={90}
    />
    <directionalLight position={[-16, 9, -14]} intensity={0.3} color="#FFB84D" />
    <mesh position={[46, 52, -70]}>
      <sphereGeometry args={[4.2, 20, 16]} />
      <meshStandardMaterial color="#f4f7ff" emissive="#dbe7ff" emissiveIntensity={1.1} roughness={0.6} />
    </mesh>

    {interior ? <ShirakawaInterior onTalkNpc={onTalkNpc} onExitInterior={onExitInterior} /> : <group key={zoneId}>
      {zoneId === 'bus_observatory' && <BusObservatoryZone onSelectBus={onSelectBus} />}
      {zoneId === 'wada_village' && <WadaVillageZone onSelectBus={onSelectBus} />}
      {zoneId === 'shrine_three_houses' && <ShrineThreeHousesZone onSelectBus={onSelectBus} />}
      {zoneId === 'deai_bridge' && <DeaiBridgeZone
        illuminated={illuminated}
        illuminationElapsed={illuminationElapsed}
        onSelectBus={onSelectBus}
      />}
      <ShirakawaNpcField zoneId={zoneId} targetNpcId={targetNpcId} onTalk={onTalkNpc} />
      <ShirakawaHotspots zoneId={zoneId} onSelect={onInteract} />
      <ShirakawaCameraRig preset={preset} />
    </group>}
  </IslandCanvas>;
}
