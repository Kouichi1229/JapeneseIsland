'use client';

import type { ReactNode } from 'react';
import { shirakawaZone } from '../../../../data/shirakawa/zones';
import type { ShirakawaZoneId } from '../../../../data/shirakawa/zones';
import { shirakawaZoneRoads } from '../../../../features/shirakawa/engine/shirakawaSceneMaps';
import ShirakawaPropField from '../ShirakawaPropField';
import { Snowfall, SnowGround, SnowLane } from '../shirakawaNature';

/** 四個雪夜分區共用的地表、雪道、道具與飄雪；各分區只補自己的地形。 */
export default function ShirakawaZoneShell({
  zoneId,
  illuminated = false,
  illuminationElapsed = 0,
  onSelectBus,
  onSelectBinoculars,
  children,
}: {
  zoneId: ShirakawaZoneId;
  illuminated?: boolean;
  illuminationElapsed?: number;
  onSelectBus?: () => void;
  onSelectBinoculars?: () => void;
  children?: ReactNode;
}) {
  const zone = shirakawaZone(zoneId);
  return <group>
    <SnowGround radius={zone.radius + 6} />
    <SnowLane roads={shirakawaZoneRoads(zoneId)} />
    <ShirakawaPropField
      zoneId={zoneId}
      illuminated={illuminated}
      illuminationElapsed={illuminationElapsed}
      onSelectBus={onSelectBus}
      onSelectBinoculars={onSelectBinoculars}
    />
    {children}
    <Snowfall />
  </group>;
}
