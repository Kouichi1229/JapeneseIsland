'use client';

import type { ReactElement } from 'react';
import { DistrictGround } from '../../../districts/structures';
import { AirportLandmark } from './airport';
import { YuiRailLandmark } from './yuiRail';
import { MinshukuLandmark } from './minshuku';
import { ShuriSobaLandmark } from './sobaShop';
import { KokusaiStreetLandmark } from './kokusaiStreet';
import { TsuboyaWorkshopLandmark } from './tsuboya';
import { TaketomiBeachLandmark } from './taketomiBeach';
import { SenagaTerraceLandmark } from './senagaTerrace';

const OKINAWA_SPOT_LANDMARKS: Record<string, (props: { position?: [number, number, number] }) => ReactElement> = {
  'okinawa-spot-1': AirportLandmark,
  'okinawa-spot-2': YuiRailLandmark,
  'okinawa-spot-3': MinshukuLandmark,
  'okinawa-spot-4': ShuriSobaLandmark,
  'okinawa-spot-5': KokusaiStreetLandmark,
  'okinawa-spot-6': TsuboyaWorkshopLandmark,
  'okinawa-spot-7': TaketomiBeachLandmark,
  'okinawa-spot-8': SenagaTerraceLandmark,
};

export function OkinawaSpotLandmark({ id }: { id: string }) {
  const Landmark = OKINAWA_SPOT_LANDMARKS[id];
  return Landmark ? <Landmark /> : null;
}

/** 提供 spotDistricts 統一的渲染入口：石板地面＋對應實體地標。 */
export function renderOkinawaDistrict(id: string): ReactElement | null {
  if (!OKINAWA_SPOT_LANDMARKS[id]) return null;
  return <group>
    <DistrictGround radius={2.2} />
    <OkinawaSpotLandmark id={id} />
  </group>;
}
