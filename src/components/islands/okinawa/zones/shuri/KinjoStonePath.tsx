'use client';

/**
 * 金城町石疊道的 3D 場景組裝。
 *
 * 鋪面（扁平不規則石灰岩板＋深苔綠斜坡底板＋收邊石＋圓形石台）、
 * 兩側夾道（紅瓦白漆石垣＋石敢當、垂藤石牆＋原木柵欄）、
 * 石燈籠與入口地標立牌分別由 `kinjo/` 子組件繪製；
 * 座標與排列全部來自 `features/okinawa/engine/kinjoStonePath*`。
 */
import { KinjoPaving } from './kinjo/kinjoPaving';
import { KinjoPathProps } from './kinjo/kinjoProps';
import { KinjoLane } from './kinjo/kinjoLane';
import { KinjoEntranceSign } from './kinjo/kinjoEntranceSign';

export function KinjoStonePath() {
  return <group>
    <KinjoPaving />
    <KinjoPathProps />
    <KinjoLane />
    <KinjoEntranceSign />
  </group>;
}

export default KinjoStonePath;
