'use client';

import { OKINAWA_RAIL_STATIONS, type OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import { OkinawaRailGuideway } from './OkinawaRailGuideway';
import { OkinawaRailStation } from './OkinawaRailStation';
import type { OkinawaRailRideRequest } from '../../../../features/okinawa/hooks/useOkinawaYuiRail';
import { OkinawaRailRideTrain } from './OkinawaRailRideTrain';

/**
 * ゆいレール 全線：高架導軌、三座可走上去的月台與紅白列車。
 * 場景只負責組裝，月台高度與列車位置全部來自 `features/okinawa/engine/`。
 */
export function OkinawaRailSystem({
  ride,
  parked,
}: {
  ride: OkinawaRailRideRequest | null;
  parked: OkinawaRailStationId;
}) {
  return <group>
    <OkinawaRailGuideway />
    {OKINAWA_RAIL_STATIONS.map((station) => <OkinawaRailStation key={station.id} station={station} />)}
    <OkinawaRailRideTrain ride={ride} parked={parked} />
  </group>;
}
