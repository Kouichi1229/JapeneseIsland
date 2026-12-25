import type { OkinawaLevelId } from './okinawa';
import { OKINAWA_NPC_POSITIONS } from './okinawaRoute';

export type ScenePoint = [number, number, number];

function npc(id: OkinawaLevelId): [number, number] {
  return OKINAWA_NPC_POSITIONS[id];
}

/** 由村民座標往島外推，讓建築物與道具退到步道外側。 */
export function outwardOf(id: OkinawaLevelId, distance: number): ScenePoint {
  const [x, z] = npc(id);
  const length = Math.hypot(x, z) || 1;
  return [x + (x / length) * distance, 0, z + (z / length) * distance];
}

const customs = outwardOf('customs', 1.6);
const rail = outwardOf('yui-rail', 1.9);
const minshuku = outwardOf('minshuku', 2.0);
const soba = outwardOf('restaurant', 1.7);
const shopping = outwardOf('shopping', 1.7);
const workshop = outwardOf('directions', 2.4);
const beach = outwardOf('sightseeing', 1.7);

/** 學習沙盒的固定道具座標；集中在資料層，方便測試 NPC 互動半徑。 */
export const OKINAWA_SCENE_LAYOUT = {
  customsBooth: customs,
  yuiRailStation: rail,
  minshukuHouse: minshuku,
  minshukuAwning: [minshuku[0], 0, minshuku[2] + 0.7] as ScenePoint,
  minshukuNoren: [minshuku[0], 1.2, minshuku[2] + 0.62] as ScenePoint,
  sobaStand: soba,
  souvenirStall: shopping,
  shisaWorkbench: workshop,
  starSandSpot: beach,
  postbox: [beach[0] + 1.05, 0, beach[2] + 2.25] as ScenePoint,
  rightUtilityPole: [7.3, 0, -1.9] as ScenePoint,
  shoppingSign: [npc('shopping')[0] - 1.3, 0, npc('shopping')[1] + 0.9] as ScenePoint,
  railSign: [-5.4, 0, 5.5] as ScenePoint,
  restaurantSign: [npc('restaurant')[0] + 1.2, 0, npc('restaurant')[1] + 0.9] as ScenePoint,
  workshopSign: [workshop[0] + 1.35, 0, workshop[2] + 1.35] as ScenePoint,
  farewellSign: [7.5, 0, -0.2] as ScenePoint,
  beachPalm: [3.4, 0, -7.2] as ScenePoint,
} as const;

/** 需要與 NPC 保持 1.0 以上中心距離的裝飾物。 */
export const OKINAWA_NPC_OBSTACLES: { id: string; position: [number, number] }[] = [
  { id: 'customs-booth', position: [customs[0], customs[2]] },
  { id: 'yui-rail-station', position: [rail[0], rail[2]] },
  { id: 'minshuku-house', position: [minshuku[0], minshuku[2]] },
  { id: 'soba-stand', position: [soba[0], soba[2]] },
  { id: 'souvenir-stall', position: [shopping[0], shopping[2]] },
  { id: 'shisa-workbench', position: [workshop[0], workshop[2]] },
  { id: 'taketomi-beach', position: [beach[0], beach[2]] },
  { id: 'taketomi-coral-wall-west', position: [4.48, -5.31] },
  { id: 'taketomi-coral-wall-east', position: [5.89, -3.69] },
  { id: 'taketomi-buffalo-cart', position: [7.93, -4.46] },
  { id: 'postbox', position: [beach[0] + 1.05, beach[2] + 2.25] },
  { id: 'right-utility-pole', position: [7.3, -1.9] },
  { id: 'shopping-sign', position: [npc('shopping')[0] - 1.3, npc('shopping')[1] + 0.9] },
  { id: 'rail-sign', position: [-5.4, 5.5] },
  { id: 'restaurant-sign', position: [npc('restaurant')[0] + 1.2, npc('restaurant')[1] + 0.9] },
  { id: 'workshop-sign', position: [workshop[0] + 1.35, workshop[2] + 1.35] },
  { id: 'farewell-sign', position: [7.5, -0.2] },
  { id: 'beach-palm', position: [3.4, -7.2] },
  { id: 'left-utility-pole', position: [-6.4, -1.0] },
  { id: 'palm-north-west', position: [-6.0, 3.0] },
  { id: 'palm-north-east', position: [6.4, 1.2] },
  { id: 'palm-south-west', position: [-4.9, -7.4] },
  { id: 'hibiscus-north-west', position: [-4.4, 5.6] },
  { id: 'hibiscus-north-east', position: [5.0, 5.0] },
  { id: 'hibiscus-south-west', position: [-6.4, -2.6] },
  { id: 'hibiscus-south', position: [2.2, 6.2] },
  { id: 'hibiscus-center', position: [0.4, -1.6] },
  { id: 'laundry-line', position: [-4.6, -4.9] },
  { id: 'entrance-shisa-gate', position: [0, 7.0] },
  { id: 'entrance-shisa-west', position: [-1.43, 7.0] },
  { id: 'entrance-shisa-east', position: [1.43, 7.0] },
  { id: 'senaga-terrace', position: [-1.2, -7.7] },
];
