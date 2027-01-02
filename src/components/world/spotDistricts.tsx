'use client';

import type { ReactElement } from 'react';
import { DistrictGround } from './districts/structures';
import { useNightMode } from './nightLighting';
import { renderFoundationDistrict } from './districts/foundationDistricts';
import { renderModifierDistrict } from './districts/modifierDistricts';
import { renderTenseDistrict } from './districts/tenseDistricts';
import { renderExpressionDistrict } from './districts/expressionDistricts';
import { renderMasteryDistrict } from './districts/masteryDistricts';
import { renderOkinawaDistrict } from './scenes/okinawa/landmarks';
import { renderTateyamaDistrict } from './districts/tateyamaDistricts';

export { WindingStreet, IslandPathwork } from './districts/paths';

const DISTRICT_RENDERERS: Array<(id: string, night: boolean) => ReactElement | null> = [
  renderOkinawaDistrict,
  // 立山黑部三景點（雪之大谷／黑部水壩／室堂平）整組重製，排在共用街區之前。
  (id) => renderTateyamaDistrict(id),
  renderFoundationDistrict,
  renderModifierDistrict,
  renderTenseDistrict,
  renderExpressionDistrict,
  renderMasteryDistrict,
];

/** `radius` 只影響預設的圓形石板地面，讓狹窄地形的打卡點不會鋪出過大的浮空石板。 */
export function SpotDistrict({ id, radius }: { id: string; radius?: number }) {
  const night = useNightMode();
  for (const renderDistrict of DISTRICT_RENDERERS) {
    const district = renderDistrict(id, night);
    if (district) return district;
  }
  return <DistrictGround radius={radius ?? 2.4} />;
}
