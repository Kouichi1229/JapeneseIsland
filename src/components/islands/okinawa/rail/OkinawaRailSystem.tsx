'use client';

import type { OkinawaRailStationId } from '../../../../data/okinawa/railStations';
import type { OkinawaHandPropId } from '../../../../data/okinawa';
import type { CharacterAppearance } from '../../../../types';
import { OkinawaRailGuideway } from './OkinawaRailGuideway';
import { OkinawaRailStation } from './OkinawaRailStation';
import type { OkinawaRailRideRequest } from '../../../../features/okinawa/hooks/useOkinawaYuiRail';
import { OkinawaRailRideTrain } from './OkinawaRailRideTrain';
import {
  sceneMapStation,
  type OkinawaSceneMapId,
} from '../../../../features/okinawa/engine/okinawaSceneMaps';

/**
 * ゆいレール 全線：高架導軌、三座可走上去的月台與紅白列車。
 * 場景只負責組裝，月台高度與列車位置全部來自 `features/okinawa/engine/`。
 */
export function OkinawaRailSystem({
  ride,
  parked,
  mapId,
  appearance,
  handProp,
  onSelectTrain,
}: {
  ride: OkinawaRailRideRequest | null;
  parked: OkinawaRailStationId;
  mapId: OkinawaSceneMapId;
  appearance: CharacterAppearance;
  handProp: OkinawaHandPropId | null;
  onSelectTrain?: () => void;
}) {
  const station = sceneMapStation(mapId);
  return <group>
    {(station || ride) && <OkinawaRailGuideway mapId={mapId} full={Boolean(ride)} />}
    {station && <OkinawaRailStation key={station.id} station={station} />}
    <OkinawaRailRideTrain
      ride={ride}
      parked={parked}
      showParked={Boolean(station && station.id === parked)}
      appearance={appearance}
      handProp={handProp}
      onSelectTrain={onSelectTrain}
    />
  </group>;
}
