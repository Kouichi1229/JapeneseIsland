'use client';

/**
 * 富山縣・立山黑部（極限與強調島）三個打卡點的實景街區。
 *
 * ① 雪之大谷：階梯式層理雪壁峽谷、瀝青步道白邊線、紅白高原觀光巴士與高度標尺牌。
 * ② 黑部水壩：弧形重力式拱壩、壩頂欄杆步道與白色展望台、雙洩洪門白練與彩虹。
 * ③ 室堂平：環湖立山連峰、御庫裏池漸層火口湖、木棧道平台、雷鳥與偃松。
 *
 * 幾何全部來自 `features/world/engine/tateyama*Parts`（純 TS），
 * 這裡只負責把片段交給 `DistrictSpot` 壓成 InstancedMesh。
 */
import type { ReactElement } from 'react';
import { DistrictSpot } from './DistrictSpot';
import { TateyamaHeightSign } from './tateyamaSign';
import { tateyamaSnowCorridorParts } from '../../../features/world/engine/tateyamaSnowParts';
import { kurobeDamParts } from '../../../features/world/engine/tateyamaDamParts';
import { mikurigaikeParts } from '../../../features/world/engine/tateyamaLakeParts';

export function renderTateyamaDistrict(id: string): ReactElement | null {
  switch (id) {
    case 'extent-spot-1':
      return <DistrictSpot parts={tateyamaSnowCorridorParts()}>
        <TateyamaHeightSign />
      </DistrictSpot>;
    case 'extent-spot-2':
      return <DistrictSpot parts={kurobeDamParts()} />;
    case 'extent-spot-3':
      return <DistrictSpot parts={mikurigaikeParts()} />;
    default:
      return null;
  }
}
