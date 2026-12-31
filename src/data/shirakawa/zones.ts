/**
 * 白川鄉・合掌村實境體驗的四大雪夜分區（純資料）。
 *
 * 每個分區都是獨立輕量地圖，一次只組裝當前分區的建築、植物與燈光，
 * 跨區一律搭乘白川鄉接駁巴士（見 `features/shirakawa/engine/shirakawaBusRide.ts`）。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */

export type ShirakawaZoneId = 'bus_observatory' | 'wada_village' | 'shrine_three_houses' | 'deai_bridge';

export interface ShirakawaCameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface ShirakawaZone {
  id: ShirakawaZoneId;
  order: number;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  /** 分區地面半徑（公尺），相機與積雪圓盤都以此為界。 */
  radius: number;
  /** 接駁巴士停靠點；抵達分區時相機以這裡為前景。 */
  arrival: { x: number; z: number; yaw: number };
  /** 預設環景機位。 */
  camera: ShirakawaCameraPreset;
  /** 分區內的次要機位（城跡展望台、三小屋拍照點）。 */
  altCamera?: ShirakawaCameraPreset;
  /** 次要機位的顯示名稱。 */
  altCameraZh?: string;
  altCameraEn?: string;
}

/** 荻町城跡展望台：山坡平台與俯瞰山谷的機位。 */
export const SHIRAKAWA_OBSERVATORY = {
  x: 0,
  z: -15,
  radius: 5.6,
  height: 2.4,
  /** 木棧雪階從這裡一路爬升到平台。 */
  stairFromZ: -5.8,
  stairToZ: -9.4,
  stairWidth: 2.4,
} as const;

export const SHIRAKAWA_ZONES: readonly ShirakawaZone[] = [
  {
    id: 'bus_observatory',
    order: 1,
    titleZh: '北端巴士總站 ＆ 荻町城跡展望台',
    titleEn: 'North Bus Terminal & Ogimachi Castle Ruins Observatory',
    subtitleZh: '雪夜巴士站、木造候車亭與俯瞰山谷的城跡平台',
    subtitleEn: 'Snowy bus stop, timber shelter and a hilltop view over the valley',
    radius: 30,
    arrival: { x: 0, z: 10.5, yaw: Math.PI },
    camera: { position: [0, 7.2, 22], target: [0, 1.6, 1.5], fov: 46 },
    altCamera: { position: [0, 5.6, -8.4], target: [0, 1.4, -21], fov: 44 },
    altCameraZh: '荻町城跡展望台',
    altCameraEn: 'Ogimachi Castle Ruins Observatory',
  },
  {
    id: 'wada_village',
    order: 2,
    titleZh: '和田家聚落 ＆ 室內圍爐裏',
    titleEn: 'Wada House Village & Indoor Irori',
    subtitleZh: '五棟合掌屋、雪道與可進屋的圍爐裏座敷',
    subtitleEn: 'Five gassho houses, a snow lane and an irori hearth you can step into',
    radius: 30,
    arrival: { x: 0, z: 12.4, yaw: Math.PI },
    camera: { position: [0, 7.6, 23], target: [0, 1.8, -1], fov: 46 },
  },
  {
    id: 'shrine_three_houses',
    order: 3,
    titleZh: '白川八幡神社 ＆ 忠兵衛三小屋',
    titleEn: 'Shirakawa Hachiman Shrine & Chubei Three Houses',
    subtitleZh: '覆雪鳥居、石燈籠參道與經典三小屋拍照構圖',
    subtitleEn: 'Snow-capped torii, lantern path and the classic three-house photo spot',
    radius: 34,
    arrival: { x: 0, z: 11.2, yaw: Math.PI },
    camera: { position: [1.5, 8.4, 23], target: [9, 1.8, -2], fov: 48 },
    altCamera: { position: [4.4, 3.4, 9.6], target: [14, 2.2, -3], fov: 42 },
    altCameraZh: '三小屋拍照點',
    altCameraEn: 'Three Houses Photo Spot',
  },
  {
    id: 'deai_bridge',
    order: 4,
    titleZh: '相逢橋河岸夜景',
    titleEn: 'Deai Bridge Riverside Night View',
    subtitleZh: '橫跨莊川的木造吊橋與對岸整片合掌村燈火',
    subtitleEn: 'A timber suspension bridge over the Shokawa and the whole village lit beyond',
    radius: 32,
    arrival: { x: 0, z: 12.6, yaw: Math.PI },
    camera: { position: [0, 6.4, 22], target: [0, 1.6, -4], fov: 47 },
  },
];

export const SHIRAKAWA_ZONE_BY_ID = new Map(SHIRAKAWA_ZONES.map((zone) => [zone.id, zone]));

export const SHIRAKAWA_INITIAL_ZONE: ShirakawaZoneId = 'bus_observatory';

export function isShirakawaZoneId(value: string): value is ShirakawaZoneId {
  return SHIRAKAWA_ZONE_BY_ID.has(value as ShirakawaZoneId);
}

export function shirakawaZone(zoneId: ShirakawaZoneId): ShirakawaZone {
  return SHIRAKAWA_ZONE_BY_ID.get(zoneId) ?? SHIRAKAWA_ZONES[0];
}
